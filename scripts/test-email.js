require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function test() {
  await transporter.verify();
  console.log('SMTP connection: OK');

  const info = await transporter.sendMail({
    from: `"Claude Masterclass" <${process.env.EMAIL_FROM}>`,
    to: process.env.EMAIL_FROM,
    subject: 'Brevo SMTP test — Claude Masterclass',
    text: 'If you received this, Brevo SMTP is working correctly.',
    html: '<p>If you received this, <b>Brevo SMTP is working</b> correctly.</p>',
  });

  console.log('Test email sent:', info.messageId);
}

test().catch((err) => {
  console.error('FAILED:', err.message);
  process.exit(1);
});
