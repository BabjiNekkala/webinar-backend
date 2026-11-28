const express = require('express');
const transactionController = require('../controllers/transaction.controller');
const validate = require('../middleware/validate');
const { listTransactionsValidation } = require('../validations/transaction.validation');

const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();
router.use(requireAdmin);

router.get('/', listTransactionsValidation, validate, transactionController.getTransactions);

module.exports = router;
