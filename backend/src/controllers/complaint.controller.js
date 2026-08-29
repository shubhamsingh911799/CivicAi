const Complaint = require('../models/Complaint');
const { validateCoordinates, assignDepartment, detectHotspots } = require('../utils/gis.utils');

const generateComplaintId = () => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `CIV${randomNum}`;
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

    // GIS Coordinate Validation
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

    let complaintId = generateComplaintId();
    let existing = await Complaint.findOne({ complaintId });
    while (existing) {
      complaintId = generateComplaintId();
      existing = await Complaint.findOne({ complaintId });
    }

    // Automated Department Routing
    const assignedDept = assignDepartment(category);

    const complaint = await Complaint.create({
      complaintId,
      citizen: req.user._id,
      category,
      description,
      image: image || { url: '', filename: '' },
      location: locData,
      status: 'submitted',
      priority: category === 'Pothole' ? 'high' : 'medium',
      assignedDepartment: assignedDept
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
    let query = {};

    // Citizens can ONLY view their own complaints
    if (req.user.role === 'citizen') {
      query.citizen = req.user._id;
    }

    const complaints = await Complaint.find(query)
      .populate('citizen', 'name email')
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
    const { id } = req.params;

    let complaint;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      complaint = await Complaint.findById(id).populate('citizen', 'name email');
    } else {
      complaint = await Complaint.findOne({ complaintId: id }).populate('citizen', 'name email');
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

/**
 * Basic Hotspot Detection API (GIS Aggregation)
 * Returns geographic complaint clusters without exposing citizen PII.
 */
const getHotspots = async (req, res, next) => {
  try {
    const radius = Number(req.query.radius) || 300;
    const complaints = await Complaint.find({}).select('category location complaintId createdAt');
    const hotspots = detectHotspots(complaints, radius);

    res.status(200).json({
      success: true,
      data: {
        totalComplaintsAnalyzed: complaints.length,
        radiusMeters: radius,
        hotspots
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  getHotspots
};
