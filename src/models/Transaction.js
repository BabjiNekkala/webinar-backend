const mongoose = require('mongoose');
const { PAYMENT_STATUS } = require('../config/constants');

const transactionSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    webinarId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Webinar',
      required: [true, 'Webinar ID is required'],
    },
    razorpayOrderId: {
      type: String,
      required: [true, 'Razorpay order ID is required'],
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: null,
    },
    razorpaySignature: {
      type: String,
      trim: true,
      default: null,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'INR',
      uppercase: true,
      trim: true,
    },
    paymentStatus: {
      type: String,
      enum: {
        values: Object.values(PAYMENT_STATUS),
        message: '{VALUE} is not a valid payment status',
      },
      default: PAYMENT_STATUS.CREATED,
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: null,
    },
    paymentDate: {
      type: Date,
      default: null,
    },
    customerEmail: {
      type: String,
      lowercase: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ webinarId: 1 });
transactionSchema.index({ customerId: 1 });
transactionSchema.index({ razorpayOrderId: 1 }, { unique: true });
transactionSchema.index({ razorpayPaymentId: 1 }, { sparse: true });
transactionSchema.index({ paymentStatus: 1 });
transactionSchema.index({ paymentDate: 1 });
transactionSchema.index({ createdAt: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
