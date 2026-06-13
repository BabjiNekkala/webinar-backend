const express = require('express');
const webinarRoutes = require('./webinar.routes');
const customerRoutes = require('./customer.routes');
const transactionRoutes = require('./transaction.routes');
const enrollmentRoutes = require('./enrollment.routes');
const paymentRoutes = require('./payment.routes');

const router = express.Router();

router.use('/webinars', webinarRoutes);
router.use('/customers', customerRoutes);
router.use('/transactions', transactionRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/payments', paymentRoutes);

module.exports = router;
