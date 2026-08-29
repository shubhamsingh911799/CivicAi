const express = require('express');
const { getAdminDashboard, getAdminComplaints, getAdminComplaintById } = require('../controllers/admin.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/complaints', getAdminComplaints);
router.get('/complaints/:id', getAdminComplaintById);

module.exports = router;
