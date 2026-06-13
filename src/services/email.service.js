const nodemailer = require('nodemailer');

let transporter = null;

const PLACEHOLDER_VALUES = [
  'your_email@gmail.com',
  'your_app_password',
  'your_smtp_host',
  'your_brevo_smtp_key',
  'your_login@smtp-brevo.com',
  'your_verified_sender@yourdomain.com',
];

const isEmailConfigured = () => {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  const values = [SMTP_HOST, SMTP_USER, SMTP_PASS].map((v) => v?.trim()).filter(Boolean);

  if (values.length < 3) return false;

  return !values.some((v) => PLACEHOLDER_VALUES.includes(v));
};

const getTransporter = () => {
  if (transporter) return transporter;

  if (!isEmailConfigured()) {
    return null;
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return transporter;
};

const formatDate = (date) => {
  if (!date) return 'TBA';
  return new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const buildConfirmationHtml = ({ customer, webinar, transaction }) => {
  const amount = `${transaction.currency} ${transaction.amount}`;
  const date = formatDate(webinar.webinarDate);

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#080B14;font-family:Inter,system-ui,sans-serif;color:#CBD5E1">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#080B14;padding:32px 16px">
    <tr><td align="center">
      <table width="100%" style="max-width:560px;background:#111726;border:1px solid #1E2738;border-radius:16px;overflow:hidden">
        <tr><td style="padding:32px 28px;text-align:center;background:linear-gradient(135deg,rgba(217,119,87,0.15),rgba(124,92,255,0.15))">
          <div style="font-size:36px;margin-bottom:8px">🤖</div>
          <h1 style="margin:0;color:#fff;font-size:22px;font-weight:800">You're in! Seat confirmed.</h1>
          <p style="margin:8px 0 0;color:#94a3b8;font-size:14px">Payment received · ${amount}</p>
        </td></tr>
        <tr><td style="padding:28px">
          <p style="margin:0 0 16px;color:#fff;font-size:16px">Hi <strong>${customer.fullName}</strong>,</p>
          <p style="margin:0 0 20px;color:#94a3b8;font-size:14px;line-height:1.6">
            Your seat for <strong style="color:#E89070">${webinar.title}</strong> is confirmed.
            We're excited to have you join us live.
          </p>
          <table width="100%" style="background:#0A0E1A;border:1px solid #1E2738;border-radius:12px;margin-bottom:20px">
            <tr><td style="padding:16px 18px">
              <p style="margin:0 0 10px;color:#64748B;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">Workshop details</p>
              <p style="margin:0 0 6px;color:#fff;font-size:14px"><strong>Date:</strong> ${date}</p>
              <p style="margin:0 0 6px;color:#fff;font-size:14px"><strong>Time:</strong> ${webinar.webinarTime || 'TBA'}</p>
              <p style="margin:0;color:#fff;font-size:14px"><strong>Duration:</strong> ${webinar.duration} minutes</p>
            </td></tr>
          </table>
          ${webinar.meetingLink ? `<p style="margin:0 0 8px;color:#64748B;font-size:12px">Join link (save this):</p>
          <p style="margin:0 0 20px"><a href="${webinar.meetingLink}" style="color:#22D3EE;font-size:14px;word-break:break-all">${webinar.meetingLink}</a></p>` : ''}
          <p style="margin:0;color:#64748B;font-size:13px;line-height:1.55">
            A calendar invite and reminder will be sent closer to the date.
            Questions? Reply to this email.
          </p>
        </td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #1E2738;text-align:center">
          <p style="margin:0;color:#64748B;font-size:12px">Claude Masterclass · Secure checkout via Razorpay</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
};

const sendEnrollmentConfirmation = async ({ customer, webinar, transaction }) => {
  try {
    const mailer = getTransporter();

    if (!mailer) {
      console.warn('Email not configured — skipping confirmation email');
      return { sent: false, reason: 'not_configured' };
    }

    const from = process.env.EMAIL_FROM || process.env.SMTP_USER;

    await mailer.sendMail({
      from: `"Claude Masterclass" <${from}>`,
      to: customer.email,
      subject: `Seat confirmed — ${webinar.title}`,
      html: buildConfirmationHtml({ customer, webinar, transaction }),
      text: [
        `Hi ${customer.fullName},`,
        '',
        `Your seat for ${webinar.title} is confirmed.`,
        `Date: ${formatDate(webinar.webinarDate)}`,
        `Time: ${webinar.webinarTime || 'TBA'}`,
        webinar.meetingLink ? `Join link: ${webinar.meetingLink}` : '',
        '',
        `Amount paid: ${transaction.currency} ${transaction.amount}`,
      ]
        .filter(Boolean)
        .join('\n'),
    });

    console.log(`Confirmation email sent to ${customer.email}`);
    return { sent: true };
  } catch (error) {
    console.error(`Confirmation email failed for ${customer.email}:`, error.message);
    return { sent: false, reason: 'send_failed' };
  }
};

module.exports = {
  sendEnrollmentConfirmation,
};
