const { body } = require('express-validator');

const customerDetailsValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(/^(\+91[\s-]?)?[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit Indian mobile number'),
  body('city').optional().trim(),
  body('state').optional().trim(),
  body('country').optional().trim(),
];

const createOrderValidation = [
  body('webinarId')
    .notEmpty()
    .withMessage('Webinar ID is required')
    .isMongoId()
    .withMessage('Invalid webinar ID'),
  ...customerDetailsValidation,
];

const verifyPaymentValidation = [
  body('webinarId')
    .notEmpty()
    .withMessage('Webinar ID is required')
    .isMongoId()
    .withMessage('Invalid webinar ID'),
  ...customerDetailsValidation,
  body('razorpay_order_id')
    .trim()
    .notEmpty()
    .withMessage('Razorpay order ID is required'),
  body('razorpay_payment_id')
    .trim()
    .notEmpty()
    .withMessage('Razorpay payment ID is required'),
  body('razorpay_signature')
    .trim()
    .notEmpty()
    .withMessage('Razorpay signature is required'),
];

module.exports = {
  createOrderValidation,
  verifyPaymentValidation,
};
