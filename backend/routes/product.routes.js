const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const auth = require('../middleware/auth');
const { productUpload } = require('../middleware/upload');

// All routes in this file are protected and require authentication and 
router.use(auth); // Apply auth to all routes

// Create a new product
router.post('/', productUpload.any(), productController.createProduct);

// Get product statistics
router.get('/stats', productController.getProductStats);
// Get all products
router.get('/', productController.getAllProducts);

// Get a single product by ID
router.get('/:id', productController.getProductById);

// Update a product by ID
router.put('/:id', productUpload.any(), productController.updateProduct);

// Delete a product by ID (soft delete)
router.delete('/:id', productController.deleteProduct);

module.exports = router;
