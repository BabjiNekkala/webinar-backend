const express = require('express');
const customerController = require('../controllers/customer.controller');
const validate = require('../middleware/validate');
const { listCustomersValidation } = require('../validations/customer.validation');

const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();
router.use(requireAdmin);

router.get('/', listCustomersValidation, validate, customerController.getCustomers);

module.exports = router;
