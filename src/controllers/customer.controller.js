const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const customerService = require('../services/customer.service');

const getCustomers = asyncHandler(async (req, res) => {
  const { customers, pagination } = await customerService.getCustomers(req.query);
  sendSuccess(res, 200, 'Customers fetched successfully', { customers, pagination });
});

module.exports = {
  getCustomers,
};
