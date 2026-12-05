// Session Cookie Authentication & Role-Based Access Control Middleware
const db = require('../db/database');
const {
  generateSessionToken,
  signSessionToken,
  verifySignedSessionCookie,
  hashSessionToken
} = require('../utils/authCrypto');

const SESSION_COOKIE_NAME = 'kwb_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        map[key] = decodeURIComponent(val);
      } catch (e) {
        map[key] = val;
      }
    }
  }
  return map;
}

function isSecureRequest(req) {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  return typeof proto === 'string' && proto.split(',')[0].trim() === 'https';
}

function setSessionCookie(req, res, rawToken) {
  const signedCookieValue = signSessionToken(rawToken);
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signedCookieValue)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req, res) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

async function createSession(userId) {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

  await db.execute('DELETE FROM public.user_sessions WHERE expires_at <= NOW()');
  await db.execute(`
    INSERT INTO public.user_sessions (token_hash, user_id, expires_at)
    VALUES (?, ?, ?)
  `, [tokenHash, userId, expiresAt]);

  return { rawToken, expiresAt };
}

async function destroySessionByRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = verifySignedSessionCookie(cookies[SESSION_COOKIE_NAME]);
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  await db.execute('DELETE FROM public.user_sessions WHERE token_hash = ?', [tokenHash]);
}

async function resolveSessionUser(req) {
  if (req._authResolved) return req.user || null;
  req._authResolved = true;

  const cookies = parseCookies(req.headers.cookie);
  const rawToken = verifySignedSessionCookie(cookies[SESSION_COOKIE_NAME]);
  if (!rawToken) {
    req.user = null;
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const row = await db.queryOne(`
    SELECT u.id, u.full_name, u.phone, u.email, u.role, u.is_active
    FROM public.user_sessions s
    JOIN public.users u ON s.user_id = u.id
    WHERE s.token_hash = ? AND s.expires_at > NOW() AND u.is_active = true
  `, [tokenHash]);

  req.user = row ? {
    id: row.id,
    full_name: row.full_name,
    phone: row.phone,
    email: row.email,
    role: row.role
  } : null;

  return req.user;
}

const attachAuth = async (req, res, next) => {
  try {
    await db.initDb();
    await resolveSessionUser(req);
    next();
  } catch (err) {
    next(err);
  }
};

function requireAuthApi(allowedRoles = ['customer', 'employee', 'admin']) {
  return async (req, res, next) => {
    try {
      await db.initDb();
      const user = await resolveSessionUser(req);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required. Please log in to continue.'
        });
      }
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You do not have permission for this action.'
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

function requireAuthPage(allowedRoles = ['customer', 'employee', 'admin']) {
  const employeeOnly = !allowedRoles.includes('customer');

  return async (req, res, next) => {
    try {
      await db.initDb();
      const user = await resolveSessionUser(req);
      const nextUrl = encodeURIComponent(req.originalUrl || '/');

      if (!user) {
        const roleParam = employeeOnly ? '&role=employee' : '';
        return res.redirect(`/login?next=${nextUrl}${roleParam}`);
      }
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        return res.redirect(`/login?next=${nextUrl}&role=employee&denied=1`);
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  SESSION_COOKIE_NAME,
  parseCookies,
  setSessionCookie,
  clearSessionCookie,
  createSession,
  destroySessionByRequest,
  attachAuth,
  requireAuthApi,
  requireAuthPage
};
