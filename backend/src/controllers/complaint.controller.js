const Complaint = require('../models/Complaint');
const { validateCoordinates, assignDepartment, detectHotspots, detectDuplicateComplaint } = require('../utils/gis.utils');
const { calculateSlaDeadline, evaluateSlaBreaches } = require('../utils/sla.utils');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const generateComplaintId = () => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `CIV${randomNum}`;
};

/**
 * Scans database complaints and links spatial & semantic duplicates.
 */
const evaluateDuplicates = async () => {
  try {
    const allComplaints = await Complaint.find({}).sort({ createdAt: 1 });
    if (allComplaints.length <= 1) return;

    for (let i = 0; i < allComplaints.length; i++) {
      const primary = allComplaints[i];
      if (primary.status === 'duplicate') continue;

      let dupsCount = 0;
      for (let j = i + 1; j < allComplaints.length; j++) {
        const secondary = allComplaints[j];
        if (secondary.status === 'duplicate') continue;

        const check = detectDuplicateComplaint(
          secondary.location?.latitude || 0,
          secondary.location?.longitude || 0,
          secondary.category,
          secondary.description,
          [primary]
        );

        if (check.isDuplicate) {
          secondary.status = 'duplicate';
          secondary.parentComplaintId = primary.complaintId;
          secondary.aiAnalysis.duplicate = {
            isDuplicate: true,
            confidence: check.confidence,
            matchedComplaintId: primary.complaintId
          };
          await secondary.save();
          dupsCount++;
        }
      }

      if (dupsCount > 0) {
        primary.duplicateCount = (primary.duplicateCount || 0) + dupsCount;
        await primary.save();
      }
    }
  } catch (err) {
    console.warn('[Duplicate Evaluation Warning]', err.message);
  }
};

/**
 * Invokes Python FastAPI AI Microservice with a 5-second timeout and safe fallback.
 */
const invokeAiAnalysis = async (description, categoryHint, location, candidates) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${AI_SERVICE_URL}/api/v1/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        description,
        category_hint: categoryHint,
        location,
        candidates
      })
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const body = await response.json();
      if (body.success && body.data) {
        return {
          category: body.data.classification?.category || categoryHint || 'Other',
          confidence: body.data.classification?.confidence || 0.85,
          priority: body.data.priority?.priority || (categoryHint === 'Pothole' ? 'high' : 'medium'),
          priorityReason: body.data.priority?.reason || 'Calculated via AI engine',
          duplicate: {
            isDuplicate: body.data.duplicateCheck?.isDuplicate || false,
            confidence: body.data.duplicateCheck?.confidence || 0.0,
            matchedComplaintId: body.data.duplicateCheck?.matchedComplaintId || null
          },
          method: 'fastapi_microservice'
        };
      }
    }
    throw new Error(`AI service returned HTTP ${response.status}`);
  } catch (error) {
    clearTimeout(timeoutId);
    return {
      category: categoryHint || 'Other',
      confidence: 0.85,
      priority: categoryHint === 'Pothole' ? 'high' : 'medium',
      priorityReason: 'Fallback rule-based calculation',
      duplicate: { isDuplicate: false, confidence: 0.0, matchedComplaintId: null },
      method: 'deterministic_fallback'
    };
  }
};

const createComplaint = async (req, res, next) => {
  try {
    const { category, description, image, location } = req.body;

    if (!category || !description) {
      return res.status(400).json({
        success: false,
        error: { message: 'Category and description are required.' }
      });
    }

    // 1. GIS Coordinate Validation
    let locData = { latitude: 0, longitude: 0, address: '' };
    if (location) {
      if (location.latitude !== undefined && location.longitude !== undefined) {
        const coordCheck = validateCoordinates(location.latitude, location.longitude);
        if (!coordCheck.isValid) {
          return res.status(400).json({
            success: false,
            error: { message: coordCheck.message }
          });
        }
        locData.latitude = coordCheck.latitude;
        locData.longitude = coordCheck.longitude;
      }
      if (location.address) {
        locData.address = location.address.trim();
      }
    }

    // 2. Spatial & Semantic Duplicate Detection
    const existingComplaints = await Complaint.find({}).sort({ createdAt: 1 });
    const dupCheck = detectDuplicateComplaint(
      locData.latitude,
      locData.longitude,
      category,
      description,
      existingComplaints
    );

    // 3. Invoke AI Microservice Analysis Pipeline
    const aiResult = await invokeAiAnalysis(description, category, locData, existingComplaints);

    // Combine GIS spatial duplicate check with AI microservice result
    if (dupCheck.isDuplicate) {
      aiResult.duplicate = {
        isDuplicate: true,
        confidence: dupCheck.confidence || 0.95,
        matchedComplaintId: dupCheck.matchedComplaintId
      };
    }

    // 4. Generate Unique Complaint Ticket ID
    let complaintId = generateComplaintId();
    let existing = await Complaint.findOne({ complaintId });
    while (existing) {
      complaintId = generateComplaintId();
      existing = await Complaint.findOne({ complaintId });
    }

    // 5. Automated Department Routing & Priority
    const finalCategory = aiResult.category;
    const finalPriority = aiResult.priority;
    const assignedDept = assignDepartment(finalCategory);
    const initialStatus = aiResult.duplicate.isDuplicate ? 'duplicate' : 'submitted';
    const parentComplaintId = aiResult.duplicate.matchedComplaintId || null;

    if (parentComplaintId) {
      await Complaint.updateOne(
        { complaintId: parentComplaintId },
        { $inc: { duplicateCount: 1 } }
      );
    }

    // 6. Calculate SLA Deadline
    const dueAt = calculateSlaDeadline(finalPriority);

    // 7. Persist Complaint Record to MongoDB
    const complaint = await Complaint.create({
      complaintId,
      citizen: req.user._id,
      category: finalCategory,
      description,
      image: image || { url: '', filename: '' },
      location: locData,
      status: initialStatus,
      parentComplaintId,
      priority: finalPriority,
      assignedDepartment: assignedDept,
      aiAnalysis: {
        category: aiResult.category,
        confidence: aiResult.confidence,
        priorityReason: aiResult.priorityReason,
        duplicate: aiResult.duplicate,
        analyzedAt: new Date()
      },
      sla: {
        dueAt,
        breached: false,
        breachedAt: null
      }
    });

    res.status(201).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

const getComplaints = async (req, res, next) => {
  try {
    await evaluateDuplicates();
    await evaluateSlaBreaches();

    let query = {};
    if (req.user.role === 'citizen') {
      query.citizen = req.user._id;
    }

    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email')
      .populate('resolution.resolvedBy', 'name email department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    await evaluateDuplicates();
    await evaluateSlaBreaches();

    const { id } = req.params;

    let complaint;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      complaint = await Complaint.findById(id)
        .populate('citizen', 'name email')
        .populate('resolution.resolvedBy', 'name email department');
    } else {
      complaint = await Complaint.findOne({ complaintId: id })
        .populate('citizen', 'name email')
        .populate('resolution.resolvedBy', 'name email department');
    }

    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: { message: 'Complaint not found.' }
      });
    }

    if (req.user.role === 'citizen' && complaint.citizen._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You can only view your own complaints.' }
      });
    }

    res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

const getAssignedComplaints = async (req, res, next) => {
  try {
    await evaluateDuplicates();
    await evaluateSlaBreaches();

    let query = {};
    if (req.user.role === 'authority') {
      if (!req.user.department) {
        return res.status(400).json({
          success: false,
          error: { message: 'Authority user is not assigned to any municipal department.' }
        });
      }
      query.assignedDepartment = req.user.department;
    }

    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email')
      .populate('resolution.resolvedBy', 'name email department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, resolutionDescription } = req.body;

    const allowedStatuses = ['in_progress', 'resolved', 'escalated'];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid status update provided.' }
      });
    }

    let complaint;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      complaint = await Complaint.findById(id);
    } else {
      complaint = await Complaint.findOne({ complaintId: id });
    }

    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: { message: 'Complaint not found.' }
      });
    }

    if (req.user.role === 'authority' && complaint.assignedDepartment !== req.user.department) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You can only update complaints assigned to your department.' }
      });
    }

    complaint.status = status;

    if (status === 'resolved') {
      complaint.resolution = {
        description: resolutionDescription || 'Resolved by municipal authority unit',
        resolvedAt: new Date(),
        resolvedBy: req.user._id
      };
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

const getGisHotspots = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({});
    const hotspots = detectHotspots(complaints, 300);

    res.status(200).json({
      success: true,
      data: {
        totalComplaints: complaints.length,
        hotspotsCount: hotspots.filter(h => h.isHotspot).length,
        hotspots
      }
    });
  } catch (error) {
    next(error);
  }
};

const acceptComplaint = async (req, res, next) => {
  req.body.status = 'in_progress';
  return updateComplaintStatus(req, res, next);
};

const resolveComplaint = async (req, res, next) => {
  req.body.status = 'resolved';
  return updateComplaintStatus(req, res, next);
};

const getHotspots = getGisHotspots;

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  getAssignedComplaints,
  updateComplaintStatus,
  acceptComplaint,
  resolveComplaint,
  getGisHotspots,
  getHotspots
};

