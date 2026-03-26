const express = require('express');
const customerController = require('../controllers/customer.controller');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/',  customerController.getAllCustomers);

router.get('/:id',  customerController.getCustomerById);

router.post('/',  customerController.createCustomer);

router.put('/:id',  customerController.updateCustomer);

router.delete('/:id',  customerController.deleteCustomer);

module.exports = router;
