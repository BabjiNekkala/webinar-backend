const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const enrollmentService = require('../services/enrollment.service');

const getEnrollments = asyncHandler(async (req, res) => {
  const { enrollments, pagination } = await enrollmentService.getEnrollments(req.query);
  sendSuccess(res, 200, 'Enrollments fetched successfully', { enrollments, pagination });
});

module.exports = {
  getEnrollments,
};
