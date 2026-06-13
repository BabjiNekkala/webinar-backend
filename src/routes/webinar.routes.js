const express = require('express');
const webinarController = require('../controllers/webinar.controller');
const validate = require('../middleware/validate');
const { accessLimiter } = require('../middleware/rateLimiter');
const {
  createWebinarValidation,
  updateWebinarValidation,
  webinarIdParam,
  webinarAccessValidation,
} = require('../validations/webinar.validation');

const router = express.Router();

router.post('/', createWebinarValidation, validate, webinarController.createWebinar);
router.get('/', webinarController.getWebinars);
router.post(
  '/access',
  accessLimiter,
  webinarAccessValidation,
  validate,
  webinarController.getWebinarAccess
);
router.get('/:id', webinarIdParam, validate, webinarController.getWebinarById);
router.put('/:id', updateWebinarValidation, validate, webinarController.updateWebinar);
router.delete('/:id', webinarIdParam, validate, webinarController.deleteWebinar);

module.exports = router;
