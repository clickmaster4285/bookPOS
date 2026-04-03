const express = require('express');
const router = express.Router();
const saleController = require('../controllers/sale.controller');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', saleController.createSale);
router.get('/history', saleController.getAllSales);
router.get('/reports/daily-items', saleController.getDailyItemSummary);
router.get('/:id', saleController.getSaleDetail);
router.put('/cancel/:id', saleController.cancelSale);

module.exports = router;
