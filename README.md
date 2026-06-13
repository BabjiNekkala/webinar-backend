# Webinar Enrollment Backend

Production-ready Node.js backend for a webinar enrollment platform with Razorpay payment integration.

## Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose
- Razorpay Payment Gateway
- Helmet, CORS, Rate Limiting, Morgan

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Razorpay account with API keys

### Installation

```bash
cd backend
npm install
cp .env.example .env
```

Update `.env` with your credentials:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/webinar-enrollment
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Run

```bash
# Development
npm run dev

# Production
npm start
```

Server runs at `http://localhost:5000`

## Project Structure

```
src/
├── config/          # Database, Razorpay, constants
├── controllers/     # Request handlers
├── middleware/      # Error handling, validation, rate limiting
├── models/          # Mongoose schemas
├── routes/          # API route definitions
├── services/        # Business logic layer
├── utils/           # Helpers, ApiError, ApiResponse
├── validations/     # express-validator rules
├── app.js           # Express app setup
└── server.js        # Entry point
```

## API Documentation

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Payment verified successfully",
  "data": {}
}
```

**Failure:**
```json
{
  "success": false,
  "message": "Payment verification failed",
  "errors": []
}
```

---

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health status |

---

### Webinars

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webinars` | Create a webinar |
| GET | `/api/webinars` | List all webinars (`?activeOnly=true`) |
| GET | `/api/webinars/:id` | Get webinar by ID |
| PUT | `/api/webinars/:id` | Update webinar |
| DELETE | `/api/webinars/:id` | Delete webinar |
| POST | `/api/webinars/access` | Get meeting link if enrolled |

**Create Webinar Body:**
```json
{
  "title": "Masterclass on Node.js",
  "description": "Learn production-ready backend development",
  "thumbnailUrl": "https://example.com/thumb.jpg",
  "speakerName": "John Doe",
  "webinarDate": "2026-07-15T00:00:00.000Z",
  "webinarTime": "18:00 IST",
  "duration": 90,
  "price": 999,
  "currency": "INR",
  "meetingLink": "https://zoom.us/j/123456789",
  "isActive": true
}
```

**Webinar Access Body:**
```json
{
  "email": "customer@example.com",
  "webinarId": "664abc123def456789012345"
}
```

---

### Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment & enroll |

**Create Order Body:**
```json
{
  "webinarId": "664abc123def456789012345",
  "fullName": "Jane Smith",
  "email": "jane@example.com",
  "phone": "9876543210"
}
```

**Create Order Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "orderId": "order_XXXXXXXXXX",
    "amount": 99900,
    "currency": "INR",
    "keyId": "rzp_test_XXXXX",
    "webinar": {
      "id": "...",
      "title": "...",
      "price": 999,
      "currency": "INR"
    }
  }
}
```

**Verify Payment Body:**
```json
{
  "webinarId": "664abc123def456789012345",
  "fullName": "Jane Smith",
  "email": "jane@example.com",
  "phone": "9876543210",
  "razorpay_order_id": "order_XXXXXXXXXX",
  "razorpay_payment_id": "pay_XXXXXXXXXX",
  "razorpay_signature": "signature_from_razorpay"
}
```

---

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | List customers with pagination |

**Query Parameters:** `page`, `limit`, `email`, `phone`

---

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List all payment attempts |

**Query Parameters:** `page`, `limit`, `webinarId`, `paymentStatus`, `startDate`, `endDate`

**Payment Statuses:** `created`, `paid`, `failed`, `refunded`

---

### Enrollments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/enrollments` | List enrollments |

**Query Parameters:** `page`, `limit`, `webinarId`, `customerId`

---

## Payment Flow

```
Visitor → Landing Page → Enter Details → Create Order (API)
    → Razorpay Checkout → Payment Success → Verify Payment (API)
    → Customer Created/Updated → Transaction Updated → Enrollment Created
    → Access Info Returned
```

1. Frontend calls `POST /api/payments/create-order` with customer details
2. Backend creates Razorpay order and stores transaction with status `created`
3. Frontend opens Razorpay checkout with returned `orderId` and `keyId`
4. After payment, frontend calls `POST /api/payments/verify` with Razorpay response
5. Backend verifies HMAC signature, updates transaction to `paid`, creates enrollment
6. Customer can later retrieve access via `POST /api/webinars/access`

## Security

- **Helmet** — HTTP security headers
- **CORS** — Restricted to `CLIENT_URL`
- **Rate Limiting** — General (100/15min), Payment (20/15min), Access (30/15min)
- **Signature Verification** — All payments verified server-side via HMAC-SHA256
- **Input Validation** — express-validator on all endpoints
- **Secrets** — Razorpay keys never exposed to frontend (only `keyId` returned)

## Database Indexes

| Collection | Indexed Fields |
|------------|---------------|
| Customer | email, phone |
| Transaction | webinarId, customerId, razorpayOrderId (unique), razorpayPaymentId, paymentStatus, createdAt |
| Enrollment | customerId + webinarId (unique compound), webinarId, customerId |
| Webinar | isActive, webinarDate |

## Postman Collection

Import `postman/Webinar-Enrollment-API.postman_collection.json` into Postman.

Set collection variables:
- `baseUrl` — `http://localhost:5000`
- `webinarId` — ID from created webinar

## Future Scalability

The codebase is designed to support:

- Coupon codes & discounts (extend Transaction/Webinar models)
- Referral system (add Referral model linked to Customer)
- Refunds (update Transaction status, add refund service)
- Recorded webinars (extend Webinar model with recordingUrl)
- Certificates (add Certificate model linked to Enrollment)
- Email/WhatsApp notifications (notification service layer)
- Analytics dashboard (aggregate queries on existing models)
- Multiple webinar purchases (already supported via Enrollment unique index per customer+webinar)

## License

ISC
