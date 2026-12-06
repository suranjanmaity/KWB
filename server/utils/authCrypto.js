// Hardened Cryptographic Utilities:
// - Memory-hard scrypt (N=32768, r=8, p=1 -> 32 MB RAM per hash) to resist GPU/AI cracking
// - Server-side secret PEPPER (from env) so DB dumps alone cannot crack passwords
// - Key-rotation support (PASSWORD_PEPPER_PREVIOUS) + transparent legacy hash upgrade
// - HMAC-SHA256 signed & hashed session tokens with constant-time comparison
const crypto = require('crypto');

const SCRYPT_VERSION = 'scrypt-v2';
const LEGACY_PREFIX = 'scrypt';
const SCRYPT_PARAMS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

let warnedMissingSecrets = false;

function getSecretKey(envName, derivationLabel) {
  const configured = process.env[envName];
  if (configured && configured.trim().length >= 16) {
    return configured.trim();
  }
  if (!warnedMissingSecrets && process.env.NODE_ENV === 'production') {
    warnedMissingSecrets = true;
    console.warn(`⚠️ Security notice: Set strong ${envName} (and PASSWORD_PEPPER / SESSION_SECRET) in production environment variables.`);
  }
  // Deterministic fallback when env var is not yet configured (prevents crashes while encouraging explicit secrets)
  const seed = process.env.DATABASE_URL || process.env.SUPABASE_DB_PASSWORD || 'kwb-local-dev-secret-seed';
  return crypto.createHmac('sha256', derivationLabel).update(seed).digest('hex');
}

function getCurrentPepper() {
  return getSecretKey('PASSWORD_PEPPER', 'kwb-pepper-key-v2');
}

function getPreviousPeppers() {
  const prev = process.env.PASSWORD_PEPPER_PREVIOUS;
  if (!prev || !prev.trim()) return [];
  return prev.split(',').map(s => s.trim()).filter(Boolean);
}

function getSessionSecret() {
  return getSecretKey('SESSION_SECRET', 'kwb-session-key-v2');
}

function normalizePhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/[^0-9]/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

function validatePasswordStrength(password) {
  const str = String(password || '');
  if (str.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[a-zA-Z]/.test(str) || !/[0-9]/.test(str)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

function applyPepper(password, pepper) {
  return crypto.createHmac('sha256', pepper).update(String(password)).digest();
}

function hashPassword(password) {
  const salt = crypto.randomBytes(32).toString('hex');
  const peppered = applyPepper(password, getCurrentPepper());
  const derived = crypto.scryptSync(peppered, salt, 64, SCRYPT_PARAMS).toString('hex');
  return `${SCRYPT_VERSION}$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;

  // Current hardened format: scrypt-v2$N$r$p$salt$hash
  if (storedHash.startsWith(`${SCRYPT_VERSION}$`)) {
    const parts = storedHash.split('$');
    if (parts.length !== 6) return false;
    const [, nStr, rStr, pStr, salt, hexDigest] = parts;
    const N = parseInt(nStr, 10);
    const r = parseInt(rStr, 10);
    const p = parseInt(pStr, 10);
    if (!N || !r || !p || !salt || !hexDigest) return false;

    const expected = Buffer.from(hexDigest, 'hex');
    const peppersToTry = [getCurrentPepper(), ...getPreviousPeppers()];
    const maxmem = Math.max(64 * 1024 * 1024, 256 * N * r);

    for (const pepper of peppersToTry) {
      const peppered = applyPepper(password, pepper);
      const derived = crypto.scryptSync(peppered, salt, expected.length, { N, r, p, maxmem });
      if (derived.length === expected.length && crypto.timingSafeEqual(derived, expected)) {
        return true;
      }
    }
    return false;
  }

  // Legacy format compatibility: scrypt:salt:hash (auto-upgraded on login)
  const legacyParts = storedHash.split(':');
  if (legacyParts.length === 3 && legacyParts[0] === LEGACY_PREFIX) {
    const [, salt, hexDigest] = legacyParts;
    const expected = Buffer.from(hexDigest, 'hex');
    const derived = crypto.scryptSync(String(password), salt, expected.length);
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }

  return false;
}

function needsRehash(storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return true;
  if (!storedHash.startsWith(`${SCRYPT_VERSION}$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$`)) {
    return true;
  }
  return false;
}

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

function signSessionToken(rawToken) {
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(String(rawToken)).digest('base64url');
  return `${rawToken}.${sig}`;
}

function verifySignedSessionCookie(cookieValue) {
  if (!cookieValue || typeof cookieValue !== 'string') return null;
  const dotIdx = cookieValue.indexOf('.');
  if (dotIdx <= 0) return null;

  const rawToken = cookieValue.slice(0, dotIdx);
  const providedSig = cookieValue.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/i.test(rawToken) || !providedSig) return null;

  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(rawToken).digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return rawToken;
}

function hashSessionToken(rawToken) {
  return crypto.createHmac('sha256', getSessionSecret()).update(String(rawToken || '')).digest('hex');
}

function generateNumericOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(userId, otp) {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(`otp:${String(userId || '')}:${String(otp || '').trim()}`)
    .digest('hex');
}

function verifyOtpHash(userId, otp, expectedHex) {
  const cleanOtp = String(otp || '').trim();
  if (!/^\d{6}$/.test(cleanOtp) || !expectedHex || typeof expectedHex !== 'string') {
    return false;
  }
  const actualHex = hashOtp(userId, cleanOtp);
  const a = Buffer.from(actualHex, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

function maskEmail(email) {
  const trimmed = String(email || '').trim();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 0) return '';
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  const visible = local.length <= 2 ? local[0] : local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

module.exports = {
  normalizePhone,
  validatePasswordStrength,
  hashPassword,
  verifyPassword,
  needsRehash,
  generateSessionToken,
  signSessionToken,
  verifySignedSessionCookie,
  hashSessionToken,
  generateNumericOtp,
  hashOtp,
  verifyOtpHash,
  maskEmail
};
