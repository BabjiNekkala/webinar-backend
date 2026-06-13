const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const transactionService = require('../services/transaction.service');

const getTransactions = asyncHandler(async (req, res) => {
  const { transactions, pagination } = await transactionService.getTransactions(req.query);
  sendSuccess(res, 200, 'Transactions fetched successfully', { transactions, pagination });
});

module.exports = {
  getTransactions,
};
