const Complaint = require('../models/Complaint');
const User = require('../models/User');

/**
 * Admin API: Server-side operational analytics aggregation
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const total = await Complaint.countDocuments();
    const submitted = await Complaint.countDocuments({ status: 'submitted' });
    const inProgress = await Complaint.countDocuments({ status: 'in_progress' });
    const resolved = await Complaint.countDocuments({ status: 'resolved' });
    const escalated = await Complaint.countDocuments({ status: 'escalated' });
    const highPriority = await Complaint.countDocuments({ priority: 'high' });
    const criticalPriority = await Complaint.countDocuments({ priority: 'critical' });
    const duplicateCount = await Complaint.countDocuments({ status: 'duplicate' });

    // User aggregation
    const totalCitizens = await User.countDocuments({ role: 'citizen' });
    const totalAuthorities = await User.countDocuments({ role: 'authority' });

    // Category aggregation
    const categoryAgg = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const byCategory = categoryAgg.map(item => ({ category: item._id, count: item.count }));

    // Department aggregation
    const deptAgg = await Complaint.aggregate([
      { $group: { _id: '$assignedDepartment', count: { $sum: 1 } } }
    ]);
    const byDepartment = deptAgg.map(item => ({ department: item._id, count: item.count }));

    // Priority aggregation
    const priorityAgg = await Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    const byPriority = priorityAgg.map(item => ({ priority: item._id, count: item.count }));

    // Recent 10 complaints
    const recentComplaints = await Complaint.find({})
      .populate('citizen', 'name email')
      .populate('resolution.resolvedBy', 'name email department')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        totals: {
          total,
          submitted,
          inProgress,
          resolved,
          escalated,
          highPriority,
          criticalPriority,
          duplicateCount,
          totalCitizens,
          totalAuthorities
        },
        byCategory,
        byDepartment,
        byPriority,
        recentComplaints
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin API: System-wide complaints list with optional filtering
 */
const getAdminComplaints = async (req, res, next) => {
  try {
    const { status, category, department, priority } = req.query;
    let query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (department) query.assignedDepartment = department;
    if (priority) query.priority = priority;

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

/**
 * Admin API: Full complaint inspection detail
 */
const getAdminComplaintById = async (req, res, next) => {
  try {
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

    res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getAdminComplaints,
  getAdminComplaintById
};
