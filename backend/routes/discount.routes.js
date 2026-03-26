const express = require('express');
const {
  createDiscount,
  getAllDiscounts,
  getDiscountById,
  updateDiscount,
  deleteDiscount,
  validateCoupon
} = require('../controllers/discount.controller');
const auth = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

router.get('/', getAllDiscounts);
router.get('/:id', getDiscountById);

router.post('/', createDiscount);
router.put('/:id', updateDiscount);
router.delete('/:id', deleteDiscount);

router.post('/validate', validateCoupon); // General validation, might be used by cashiers/POS

module.exports = router;
