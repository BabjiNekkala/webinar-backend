const { query } = require('express-validator');
const { paginationQuery } = require('./common.validation');

const listCustomersValidation = [
  ...paginationQuery,
  query('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email must be valid'),
  query('phone')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Phone cannot be empty'),
];

module.exports = {
  listCustomersValidation,
};
