const express = require('express');
const { createComplaint, getComplaints, getComplaintById, getHotspots } = require('../controllers/complaint.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/hotspots', requireAuth, getHotspots);
router.post('/', requireAuth, createComplaint);
router.get('/', requireAuth, getComplaints);
router.get('/:id', requireAuth, getComplaintById);

module.exports = router;
