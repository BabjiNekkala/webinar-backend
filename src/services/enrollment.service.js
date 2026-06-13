const Enrollment = require('../models/Enrollment');
const { buildPaginationMeta, parsePagination } = require('../utils/helpers');
const ApiError = require('../utils/ApiError');

const createEnrollment = async ({ customerId, webinarId, transactionId }) => {
  const existingEnrollment = await Enrollment.findOne({ customerId, webinarId });

  if (existingEnrollment) {
    throw ApiError.conflict('Customer is already enrolled in this webinar');
  }

  return Enrollment.create({
    customerId,
    webinarId,
    transactionId,
    enrollmentDate: new Date(),
    accessGranted: true,
  });
};

const findEnrollmentByCustomerAndWebinar = async (customerId, webinarId) => {
  return Enrollment.findOne({ customerId, webinarId, accessGranted: true })
    .populate('webinarId')
    .populate('customerId', 'fullName email phone');
};

const findEnrollmentByEmailAndWebinar = async (email, webinarId) => {
  const Customer = require('../models/Customer');
  const customer = await Customer.findOne({ email: email.toLowerCase() });

  if (!customer) {
    return null;
  }

  return findEnrollmentByCustomerAndWebinar(customer._id, webinarId);
};

const getEnrollments = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (query.webinarId) {
    filter.webinarId = query.webinarId;
  }

  if (query.customerId) {
    filter.customerId = query.customerId;
  }

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate('customerId', 'fullName email phone')
      .populate('webinarId', 'title webinarDate webinarTime')
      .populate('transactionId', 'amount currency paymentStatus razorpayOrderId')
      .sort({ enrollmentDate: -1 })
      .skip(skip)
      .limit(limit),
    Enrollment.countDocuments(filter),
  ]);

  return {
    enrollments,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

module.exports = {
  createEnrollment,
  findEnrollmentByCustomerAndWebinar,
  findEnrollmentByEmailAndWebinar,
  getEnrollments,
};
