const express = require('express');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  getAssignedComplaints,
  acceptComplaint,
  resolveComplaint,
  getHotspots
} = require('../controllers/complaint.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/hotspots', requireAuth, getHotspots);
router.get('/assigned', requireAuth, requireRole('authority', 'admin'), getAssignedComplaints);
router.patch('/:id/accept', requireAuth, requireRole('authority', 'admin'), acceptComplaint);
router.patch('/:id/resolve', requireAuth, requireRole('authority', 'admin'), resolveComplaint);

router.post('/', requireAuth, createComplaint);
router.get('/', requireAuth, getComplaints);
router.get('/:id', requireAuth, getComplaintById);

module.exports = router;
