const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const auth = require('../middleware/auth');

// All dashboard routes require authentication
router.use(auth);

// Get comprehensive dashboard stats with date range
router.get('/stats', dashboardController.getDashboardStats);

// Get quick stats for today (lightweight)
router.get('/quick-stats', dashboardController.getQuickStats);

module.exports = router;
