require('dotenv').config();
const mongoose = require('mongoose');
const emailService = require('../src/services/email.service');
const Customer = require('../src/models/Customer');
const Webinar = require('../src/models/Webinar');
const Transaction = require('../src/models/Transaction');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  const customer = await Customer.findOne().sort({ createdAt: -1 });
  const webinar = await Webinar.findOne({ title: 'Claude Masterclass' });
  const transaction = await Transaction.findOne({ paymentStatus: 'paid' }).sort({ createdAt: -1 });

  if (!customer || !webinar || !transaction) {
    console.error('Missing data:', { customer: !!customer, webinar: !!webinar, transaction: !!transaction });
    process.exit(1);
  }

  console.log('Sending to:', customer.email);
  const result = await emailService.sendEnrollmentConfirmation({ customer, webinar, transaction });
  console.log('Result:', result);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('FAILED:', err.message);
  process.exit(1);
});
