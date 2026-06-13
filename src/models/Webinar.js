const mongoose = require('mongoose');

const webinarSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: '',
    },
    speakerName: {
      type: String,
      required: [true, 'Speaker name is required'],
      trim: true,
    },
    webinarDate: {
      type: Date,
      required: [true, 'Webinar date is required'],
    },
    webinarTime: {
      type: String,
      required: [true, 'Webinar time is required'],
      trim: true,
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'INR',
      uppercase: true,
      trim: true,
    },
    meetingLink: {
      type: String,
      required: [true, 'Meeting link is required'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

webinarSchema.index({ isActive: 1 });
webinarSchema.index({ webinarDate: 1 });

module.exports = mongoose.model('Webinar', webinarSchema);
