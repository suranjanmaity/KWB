// In-memory sliding-window rate limiter to protect auth endpoints from automated/AI brute-force attacks
const buckets = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function createRateLimiter({ windowMs = 15 * 60 * 1000, maxAttempts = 10, keyPrefix = 'auth' } = {}) {
  return (req, res, next) => {
    const now = Date.now();
    const ip = getClientIp(req);
    const identifier = req.body && (req.body.identifier || req.body.phone || req.body.email)
      ? String(req.body.identifier || req.body.phone || req.body.email).trim().toLowerCase()
      : '';
    const key = `${keyPrefix}:${ip}:${identifier}`;

    const entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      req._rateLimitKey = key;
      return next();
    }

    if (entry.count >= maxAttempts) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message: `Too many attempts. Please wait ${Math.ceil(retryAfterSec / 60)} minute(s) and try again.`
      });
    }

    entry.count += 1;
    req._rateLimitKey = key;

    // Periodic cleanup to keep memory bounded
    if (buckets.size > 5000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }

    next();
  };
}

function clearRateLimit(req) {
  if (req && req._rateLimitKey) {
    buckets.delete(req._rateLimitKey);
  }
}

module.exports = {
  createRateLimiter,
  clearRateLimit
};
