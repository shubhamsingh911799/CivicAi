const Complaint = require('../models/Complaint');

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

    let complaintId = generateComplaintId();
    // Ensure uniqueness
    let existing = await Complaint.findOne({ complaintId });
    while (existing) {
      complaintId = generateComplaintId();
      existing = await Complaint.findOne({ complaintId });
    }

    const complaint = await Complaint.create({
      complaintId,
      citizen: req.user._id,
      category,
      description,
      image: image || { url: '', filename: '' },
      location: location || { latitude: 0, longitude: 0, address: '' },
      status: 'submitted',
      priority: category === 'Pothole' ? 'high' : 'medium'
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

    // Search by ObjectId or complaintId string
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

    // Access control check: Citizen can only view their own complaint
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

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById
};
