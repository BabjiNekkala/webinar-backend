const express = require('express');
const transactionController = require('../controllers/transaction.controller');
const validate = require('../middleware/validate');
const { listTransactionsValidation } = require('../validations/transaction.validation');

const router = express.Router();

router.get('/', listTransactionsValidation, validate, transactionController.getTransactions);

module.exports = router;
