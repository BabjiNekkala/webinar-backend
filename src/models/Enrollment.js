const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
    },
    webinarId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Webinar',
      required: [true, 'Webinar ID is required'],
    },
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      required: [true, 'Transaction ID is required'],
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    accessGranted: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

enrollmentSchema.index({ customerId: 1, webinarId: 1 }, { unique: true });
enrollmentSchema.index({ webinarId: 1 });
enrollmentSchema.index({ customerId: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
