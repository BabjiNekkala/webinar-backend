const { query } = require('express-validator');
const { PAYMENT_STATUS } = require('../config/constants');
const { paginationQuery } = require('./common.validation');

const listTransactionsValidation = [
  ...paginationQuery,
  query('webinarId')
    .optional()
    .isMongoId()
    .withMessage('Invalid webinar ID'),
  query('paymentStatus')
    .optional()
    .isIn(Object.values(PAYMENT_STATUS))
    .withMessage('Invalid payment status'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO date'),
];

const listEnrollmentsValidation = [
  ...paginationQuery,
  query('webinarId')
    .optional()
    .isMongoId()
    .withMessage('Invalid webinar ID'),
  query('customerId')
    .optional()
    .isMongoId()
    .withMessage('Invalid customer ID'),
];

module.exports = {
  listTransactionsValidation,
  listEnrollmentsValidation,
};
