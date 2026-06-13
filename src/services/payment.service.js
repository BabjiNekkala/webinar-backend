const { getRazorpayInstance } = require('../config/razorpay');
const { PAYMENT_STATUS } = require('../config/constants');
const ApiError = require('../utils/ApiError');
const { verifyRazorpaySignature, normalizeIndianPhone } = require('../utils/helpers');
const webinarService = require('./webinar.service');
const customerService = require('./customer.service');
const transactionService = require('./transaction.service');
const enrollmentService = require('./enrollment.service');
const emailService = require('./email.service');
const googleSheetsService = require('./googleSheets.service');

const createOrder = async ({ webinarId, fullName, email, phone }) => {
  const normalizedPhone = normalizeIndianPhone(phone);
  const webinar = await webinarService.getActiveWebinarById(webinarId);

  const amountInPaise = Math.round(webinar.price * 100);

  if (amountInPaise <= 0) {
    throw ApiError.badRequest('Webinar price must be greater than zero');
  }

  const razorpay = getRazorpayInstance();

  let order;
  try {
    order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: webinar.currency,
      receipt: `wm_${String(webinarId).slice(-8)}_${Date.now().toString().slice(-10)}`,
      notes: {
        webinarId: webinarId.toString(),
        email: email.toLowerCase(),
        phone: normalizedPhone,
        fullName,
      },
    });
  } catch (error) {
    if (error.statusCode === 401) {
      throw ApiError.badRequest(
        'Razorpay authentication failed — check that RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are a matching pair from your Razorpay dashboard'
      );
    }
    throw error;
  }

  await transactionService.createTransaction({
    webinarId,
    razorpayOrderId: order.id,
    amount: webinar.price,
    currency: webinar.currency,
    paymentStatus: PAYMENT_STATUS.CREATED,
    customerEmail: email.toLowerCase(),
    customerPhone: normalizedPhone,
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    webinar: {
      id: webinar._id,
      title: webinar.title,
      price: webinar.price,
      currency: webinar.currency,
    },
  };
};

const verifyPayment = async ({
  webinarId,
  fullName,
  email,
  phone,
  city,
  state,
  country,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) => {
  const normalizedPhone = normalizeIndianPhone(phone);
  const isValidSignature = verifyRazorpaySignature(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  );

  if (!isValidSignature) {
    await transactionService.markTransactionFailed(razorpay_order_id);
    throw ApiError.badRequest('Payment verification failed');
  }

  const transaction = await transactionService.getTransactionByOrderId(razorpay_order_id);

  if (!transaction) {
    throw ApiError.notFound('Transaction not found for this order');
  }

  if (transaction.webinarId.toString() !== webinarId) {
    throw ApiError.badRequest('Webinar ID does not match the transaction');
  }

  if (transaction.paymentStatus === PAYMENT_STATUS.PAID) {
    const customer = await customerService.findCustomerByEmailOrPhone(email, normalizedPhone);

    if (!customer) {
      throw ApiError.notFound('Customer not found for completed transaction');
    }

    const enrollment = await enrollmentService.findEnrollmentByCustomerAndWebinar(
      customer._id,
      webinarId
    );

    const webinar = await webinarService.getWebinarById(webinarId);

    return {
      customer,
      transaction,
      enrollment,
      webinar,
      alreadyProcessed: true,
    };
  }

  const webinar = await webinarService.getWebinarById(webinarId);

  let paymentDetails = null;

  try {
    const razorpay = getRazorpayInstance();
    paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
  } catch (error) {
    throw ApiError.badRequest('Unable to fetch payment details from Razorpay');
  }

  if (paymentDetails.status !== 'captured' && paymentDetails.status !== 'authorized') {
    transaction.paymentStatus = PAYMENT_STATUS.FAILED;
    transaction.razorpayPaymentId = razorpay_payment_id;
    transaction.razorpaySignature = razorpay_signature;
    await transaction.save();
    throw ApiError.badRequest('Payment was not successful');
  }

  const customer = await customerService.upsertCustomer({
    fullName,
    email,
    phone: normalizedPhone,
    city,
    state,
    country,
  });

  transaction.customerId = customer._id;
  transaction.razorpayPaymentId = razorpay_payment_id;
  transaction.razorpaySignature = razorpay_signature;
  transaction.paymentStatus = PAYMENT_STATUS.PAID;
  transaction.paymentMethod = paymentDetails.method || null;
  transaction.paymentDate = new Date(paymentDetails.created_at * 1000);
  await transaction.save();

  let enrollment = await enrollmentService.findEnrollmentByCustomerAndWebinar(
    customer._id,
    webinarId
  );

  if (!enrollment) {
    try {
      enrollment = await enrollmentService.createEnrollment({
        customerId: customer._id,
        webinarId,
        transactionId: transaction._id,
      });
    } catch (error) {
      if (error.code === 11000 || error.statusCode === 409) {
        enrollment = await enrollmentService.findEnrollmentByCustomerAndWebinar(
          customer._id,
          webinarId
        );
      } else {
        throw error;
      }
    }
  }

  // Run after response — don't block the success screen on SMTP or Sheets.
  emailService
    .sendEnrollmentConfirmation({ customer, webinar, transaction })
    .then((emailResult) => {
      if (!emailResult.sent) {
        console.warn(`Email not delivered to ${customer.email} — reason: ${emailResult.reason}`);
      }
    })
    .catch((err) => {
      console.error('Confirmation email failed:', err.message);
    });

  googleSheetsService
    .appendRegistration({ customer, webinar, transaction, enrollment })
    .then((sheetsResult) => {
      if (!sheetsResult.logged) {
        console.warn(
          `Google Sheets not updated for ${customer.email} — reason: ${sheetsResult.reason}`
        );
      }
    })
    .catch((err) => {
      console.error('Google Sheets log failed:', err.message);
    });

  return {
    customer,
    transaction,
    enrollment,
    webinar,
    alreadyProcessed: false,
  };
};

module.exports = {
  createOrder,
  verifyPayment,
};
