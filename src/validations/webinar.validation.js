const { body, param } = require('express-validator');

const createWebinarValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('thumbnailUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Thumbnail URL must be valid'),
  body('speakerName').trim().notEmpty().withMessage('Speaker name is required'),
  body('webinarDate')
    .notEmpty()
    .withMessage('Webinar date is required')
    .isISO8601()
    .withMessage('Webinar date must be a valid date'),
  body('webinarTime').trim().notEmpty().withMessage('Webinar time is required'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be at least 1 minute'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('currency')
    .optional()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be a 3-letter code'),
  body('meetingLink')
    .trim()
    .notEmpty()
    .withMessage('Meeting link is required')
    .isURL()
    .withMessage('Meeting link must be a valid URL'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const updateWebinarValidation = [
  param('id').isMongoId().withMessage('Invalid webinar ID'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty'),
  body('thumbnailUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Thumbnail URL must be valid'),
  body('speakerName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Speaker name cannot be empty'),
  body('webinarDate')
    .optional()
    .isISO8601()
    .withMessage('Webinar date must be a valid date'),
  body('webinarTime')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Webinar time cannot be empty'),
  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be at least 1 minute'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('currency')
    .optional()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be a 3-letter code'),
  body('meetingLink')
    .optional()
    .trim()
    .isURL()
    .withMessage('Meeting link must be a valid URL'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const webinarIdParam = [
  param('id').isMongoId().withMessage('Invalid webinar ID'),
];

const webinarAccessValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('webinarId')
    .notEmpty()
    .withMessage('Webinar ID is required')
    .isMongoId()
    .withMessage('Invalid webinar ID'),
];

module.exports = {
  createWebinarValidation,
  updateWebinarValidation,
  webinarIdParam,
  webinarAccessValidation,
};
