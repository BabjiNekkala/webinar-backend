const express = require('express');
const paymentController = require('../controllers/payment.controller');
const validate = require('../middleware/validate');
const { paymentLimiter } = require('../middleware/rateLimiter');
const {
  createOrderValidation,
  verifyPaymentValidation,
} = require('../validations/payment.validation');

const router = express.Router();

router.post(
  '/create-order',
  paymentLimiter,
  createOrderValidation,
  validate,
  paymentController.createOrder
);

router.post(
  '/verify',
  paymentLimiter,
  verifyPaymentValidation,
  validate,
  paymentController.verifyPayment
);

module.exports = router;
