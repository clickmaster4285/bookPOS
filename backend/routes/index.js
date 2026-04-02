const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const productRoutes = require('./product.routes');
const categoryRoutes = require('./category.routes');
const brandRoutes = require('./brand.routes');
const supplierRoutes = require('./supplier.routes');
const bundleRoutes = require('./bundle.routes');
const saleRoutes = require('./sale.routes');
const saleReturnRoutes = require('./saleReturn.routes');
const discountRoutes = require('./discount.routes');
const customerRoutes = require('./customer.routes');
const settingsRoutes = require('./settings.routes');
const dashboardRoutes = require('./dashboard.routes');

const router = express.Router();

// API routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/brands', brandRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/bundles', bundleRoutes);
router.use('/sales', saleRoutes);
router.use('/sale-returns', saleReturnRoutes);
router.use('/discounts', discountRoutes);
router.use('/customers', customerRoutes);
router.use('/settings', settingsRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;