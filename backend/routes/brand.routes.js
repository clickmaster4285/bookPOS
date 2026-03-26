const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brand.controller');
const auth = require('../middleware/auth');
const { brandUpload } = require('../middleware/upload');

// All routes in this file require authentication
router.use(auth);

// Create a new brand
router.post(
  '/',
  brandUpload.single('logo'),
  brandController.createBrand
);

// Get all brands
router.get(
  '/',
  brandController.getAllBrands
);

// Get a single brand by ID
router.get(
  '/:id',
  brandController.getBrandById
);

// Update a brand by ID
router.put(
  '/:id',
  brandUpload.single('logo'),
  brandController.updateBrand
);

// Soft delete a brand by ID
router.delete(
  '/:id',
  brandController.deleteBrand
);

module.exports = router;
