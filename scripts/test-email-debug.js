require('dotenv').config();
const nodemailer = require('nodemailer');

const to = process.argv[2] || 'saiprasadsingampalliwork@gmail.com';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  logger: true,
  debug: true,
});

async function run() {
  console.log('FROM:', process.env.EMAIL_FROM);
  console.log('TO:', to);
  console.log('SMTP_USER:', process.env.SMTP_USER);

  await transporter.verify();
  console.log('--- SMTP verify OK ---');

  const info = await transporter.sendMail({
    from: `"Claude Masterclass" <${process.env.EMAIL_FROM}>`,
    to,
    replyTo: process.env.EMAIL_FROM,
    subject: 'Claude Masterclass — delivery test',
    text: `Test email sent at ${new Date().toISOString()}. If you see this, delivery works.`,
    html: `<p>Test email sent at <b>${new Date().toISOString()}</b>.</p><p>If you see this, delivery works.</p>`,
  });

  console.log('--- SEND RESULT ---');
  console.log('messageId:', info.messageId);
  console.log('response:', info.response);
  console.log('accepted:', info.accepted);
  console.log('rejected:', info.rejected);
}

run().catch((err) => {
  console.error('ERROR:', err.message);
  if (err.response) console.error('SMTP response:', err.response);
  process.exit(1);
});
