const { param, query } = require('express-validator');

const mongoIdParam = (name = 'id') =>
  param(name)
    .isMongoId()
    .withMessage(`${name} must be a valid MongoDB ID`);

const paginationQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

module.exports = {
  mongoIdParam,
  paginationQuery,
};
