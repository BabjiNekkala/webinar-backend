const express = require('express');
const enrollmentController = require('../controllers/enrollment.controller');
const validate = require('../middleware/validate');
const { listEnrollmentsValidation } = require('../validations/transaction.validation');

const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();
router.use(requireAdmin);

router.get('/', listEnrollmentsValidation, validate, enrollmentController.getEnrollments);

module.exports = router;
