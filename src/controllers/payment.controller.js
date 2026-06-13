const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const paymentService = require('../services/payment.service');

const createOrder = asyncHandler(async (req, res) => {
  const orderDetails = await paymentService.createOrder(req.body);
  sendSuccess(res, 201, 'Order created successfully', orderDetails);
});

const verifyPayment = asyncHandler(async (req, res) => {
  const result = await paymentService.verifyPayment(req.body);

  const message = result.alreadyProcessed
    ? 'Payment was already verified'
    : 'Payment verified successfully';

  sendSuccess(res, 200, message, {
    customer: {
      id: result.customer._id,
      fullName: result.customer.fullName,
      email: result.customer.email,
      phone: result.customer.phone,
    },
    enrollment: {
      id: result.enrollment._id,
      enrollmentDate: result.enrollment.enrollmentDate,
      accessGranted: result.enrollment.accessGranted,
    },
    webinar: {
      id: result.webinar._id,
      title: result.webinar.title,
      webinarDate: result.webinar.webinarDate,
      webinarTime: result.webinar.webinarTime,
      meetingLink: result.webinar.meetingLink,
    },
    transaction: {
      id: result.transaction._id,
      paymentStatus: result.transaction.paymentStatus,
      amount: result.transaction.amount,
      currency: result.transaction.currency,
    },
  });
});

module.exports = {
  createOrder,
  verifyPayment,
};
