const PLACEHOLDER_VALUES = [
  'your_google_apps_script_webhook_url',
  'https://script.google.com/macros/s/your-script-id/exec',
];

const isSheetsConfigured = () => {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!url) return false;
  return !PLACEHOLDER_VALUES.includes(url);
};

const appendRegistration = async ({ customer, webinar, transaction, enrollment }) => {
  try {
    if (!isSheetsConfigured()) {
      console.warn('Google Sheets not configured — skipping spreadsheet log');
      return { logged: false, reason: 'not_configured' };
    }

    const payload = {
      timestamp: new Date().toISOString(),
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      city: customer.city || '',
      state: customer.state || '',
      country: customer.country || 'India',
      webinarTitle: webinar.title,
      webinarDate: webinar.webinarDate
        ? new Date(webinar.webinarDate).toISOString()
        : '',
      webinarTime: webinar.webinarTime || '',
      amount: transaction.amount,
      currency: transaction.currency,
      paymentStatus: transaction.paymentStatus,
      paymentMethod: transaction.paymentMethod || '',
      razorpayOrderId: transaction.razorpayOrderId,
      razorpayPaymentId: transaction.razorpayPaymentId || '',
      enrollmentDate: enrollment.enrollmentDate
        ? new Date(enrollment.enrollmentDate).toISOString()
        : new Date().toISOString(),
    };

    const response = await fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Sheets webhook returned ${response.status}: ${text.slice(0, 200)}`);
    }

    console.log(`Registration logged to Google Sheets for ${customer.email}`);
    return { logged: true };
  } catch (error) {
    console.error(`Google Sheets log failed for ${customer?.email}:`, error.message);
    return { logged: false, reason: 'log_failed' };
  }
};

module.exports = {
  appendRegistration,
};
