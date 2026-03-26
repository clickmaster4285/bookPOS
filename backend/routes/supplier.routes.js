const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplier.controller');
const auth = require('../middleware/auth');


// All routes in this file require authentication
router.use(auth);

// Create a new supplier
router.post('/', supplierController.createSupplier);

// Get all suppliers
router.get('/', supplierController.getAllSuppliers);

// Get a single supplier by ID
router.get('/:id', supplierController.getSupplierById);

// Update a supplier by ID
router.put('/:id', supplierController.updateSupplier);

// Soft delete a supplier by ID
router.delete('/:id', supplierController.deleteSupplier);

module.exports = router;