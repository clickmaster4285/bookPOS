const express = require('express');
const router = express.Router();
const bundleController = require('../controllers/bundle.controller');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Create a new bundle
router.post('/', bundleController.createBundle);

// Get all bundles
router.get('/', bundleController.getAllBundles);

// Get a single bundle by ID
router.get('/:id', bundleController.getBundleById);

// Update a bundle by ID
router.put('/:id', bundleController.updateBundle);

// Soft delete a bundle by ID
router.delete('/:id', bundleController.deleteBundle);

module.exports = router;
