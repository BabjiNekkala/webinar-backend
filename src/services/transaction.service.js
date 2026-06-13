const Transaction = require('../models/Transaction');
const { PAYMENT_STATUS } = require('../config/constants');
const { buildPaginationMeta, parsePagination } = require('../utils/helpers');
const ApiError = require('../utils/ApiError');

const createTransaction = async (data) => {
  return Transaction.create(data);
};

const getTransactionByOrderId = async (orderId) => {
  return Transaction.findOne({ razorpayOrderId: orderId });
};

const updateTransaction = async (transactionId, data) => {
  const transaction = await Transaction.findByIdAndUpdate(transactionId, data, {
    new: true,
    runValidators: true,
  });

  if (!transaction) {
    throw ApiError.notFound('Transaction not found');
  }

  return transaction;
};

const markTransactionFailed = async (orderId) => {
  const transaction = await getTransactionByOrderId(orderId);

  if (transaction && transaction.paymentStatus === PAYMENT_STATUS.CREATED) {
    transaction.paymentStatus = PAYMENT_STATUS.FAILED;
    await transaction.save();
  }

  return transaction;
};

const getTransactions = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (query.webinarId) {
    filter.webinarId = query.webinarId;
  }

  if (query.paymentStatus) {
    filter.paymentStatus = query.paymentStatus;
  }

  if (query.startDate || query.endDate) {
    filter.createdAt = {};

    if (query.startDate) {
      filter.createdAt.$gte = new Date(query.startDate);
    }

    if (query.endDate) {
      filter.createdAt.$lte = new Date(query.endDate);
    }
  }

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate('customerId', 'fullName email phone')
      .populate('webinarId', 'title price currency')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

module.exports = {
  createTransaction,
  getTransactionByOrderId,
  updateTransaction,
  markTransactionFailed,
  getTransactions,
};
