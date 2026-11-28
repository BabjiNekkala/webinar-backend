const express = require('express');
const webinarController = require('../controllers/webinar.controller');
const validate = require('../middleware/validate');
const { accessLimiter } = require('../middleware/rateLimiter');
const { requireAdmin } = require('../middleware/requireAdmin');
const {
  createWebinarValidation,
  updateWebinarValidation,
  webinarIdParam,
  webinarAccessValidation,
} = require('../validations/webinar.validation');

const router = express.Router();

router.post('/', requireAdmin, createWebinarValidation, validate, webinarController.createWebinar);
router.get('/', webinarController.getWebinars);
router.post(
  '/access',
  accessLimiter,
  webinarAccessValidation,
  validate,
  webinarController.getWebinarAccess
);
router.get('/:id', webinarIdParam, validate, webinarController.getWebinarById);
router.put('/:id', requireAdmin, updateWebinarValidation, validate, webinarController.updateWebinar);
router.delete('/:id', requireAdmin, webinarIdParam, validate, webinarController.deleteWebinar);

module.exports = router;
