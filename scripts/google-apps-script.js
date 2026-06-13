/**
 * Google Apps Script — paste this into your Google Sheet
 *
 * Setup:
 * 1. Open your Google Spreadsheet
 * 2. Extensions → Apps Script
 * 3. Replace all code with this file's contents
 * 4. Run setupHeaders() once from the editor (creates column headers)
 * 5. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL into backend .env as GOOGLE_SHEETS_WEBHOOK_URL
 */

function setupHeaders() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp',
      'Full Name',
      'Email',
      'Phone',
      'City',
      'State',
      'Country',
      'Webinar Title',
      'Webinar Date',
      'Webinar Time',
      'Amount',
      'Currency',
      'Payment Status',
      'Payment Method',
      'Razorpay Order ID',
      'Razorpay Payment ID',
      'Enrollment Date',
    ]);
    sheet.getRange(1, 1, 1, 17).setFontWeight('bold');
  }
}

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
      setupHeaders();
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.fullName || '',
      data.email || '',
      data.phone || '',
      data.city || '',
      data.state || '',
      data.country || '',
      data.webinarTitle || '',
      data.webinarDate || '',
      data.webinarTime || '',
      data.amount || '',
      data.currency || '',
      data.paymentStatus || '',
      data.paymentMethod || '',
      data.razorpayOrderId || '',
      data.razorpayPaymentId || '',
      data.enrollmentDate || '',
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
