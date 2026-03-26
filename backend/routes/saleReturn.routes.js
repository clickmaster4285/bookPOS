const express = require('express');
const router = express.Router();
const saleReturnController = require('../controllers/saleReturn.controller');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/process', saleReturnController.processReturn);
router.get('/all', saleReturnController.getAllReturns);
router.get('/history/:saleId', saleReturnController.getSaleHistory);

module.exports = router;
