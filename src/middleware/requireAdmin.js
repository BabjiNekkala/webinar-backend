const crypto = require('crypto');
const ApiError = require('../utils/ApiError');

/**
 * Admin protection.
 * Send the key as header:  x-admin-key: <ADMIN_API_KEY>
 * (or Authorization: Bearer <ADMIN_API_KEY>)
 * If ADMIN_API_KEY is not set on the server, admin routes stay locked.
 */
const getProvidedKey = (req) => {
  const header = req.get('x-admin-key');
  if (header) return header.trim();
  const auth = req.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
  return '';
};

const isAdmin = (req) => {
  const expected = process.env.ADMIN_API_KEY || '';
  const provided = getProvidedKey(req);
  if (expected.length < 20 || !provided) return false;
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
};

const requireAdmin = (req, res, next) => {
  if (!process.env.ADMIN_API_KEY || process.env.ADMIN_API_KEY.length < 20) {
    return next(new ApiError(503, 'Admin API is disabled (ADMIN_API_KEY not configured)'));
  }
  if (!isAdmin(req)) {
    return next(ApiError.unauthorized('Admin key required'));
  }
  return next();
};

module.exports = { requireAdmin, isAdmin };
