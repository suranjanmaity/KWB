// Authentication, Registration & Employee Account Controller
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const {
  normalizePhone,
  validatePasswordStrength,
  hashPassword,
  verifyPassword,
  needsRehash,
  generateNumericOtp,
  hashOtp,
  verifyOtpHash,
  maskEmail
} = require('../utils/authCrypto');
const mailer = require('../utils/mailer');
const {
  createSession,
  setSessionCookie,
  clearSessionCookie,
  destroySessionByRequest
} = require('../middleware/auth');
const { clearRateLimit } = require('../middleware/rateLimit');

async function findUserByIdentifier(rawIdentifier) {
  const trimmed = String(rawIdentifier || '').trim();
  if (!trimmed) return null;
  if (trimmed.includes('@')) {
    return db.queryOne('SELECT * FROM public.users WHERE LOWER(email) = LOWER(?)', [trimmed]);
  }
  const cleanPhone = normalizePhone(trimmed);
  if (cleanPhone.length !== 10) return null;
  return db.queryOne('SELECT * FROM public.users WHERE phone = ?', [cleanPhone]);
}

function publicUserShape(user) {
  if (!user) return null;
  return {
    id: user.id,
    full_name: user.full_name,
    phone: user.phone,
    email: user.email || null,
    role: user.role,
    is_active: Boolean(user.is_active)
  };
}

const getMe = async (req, res) => {
  res.json({
    success: true,
    authenticated: Boolean(req.user),
    user: req.user || null
  });
};

const register = async (req, res) => {
  try {
    const { full_name, phone, email, password } = req.body;

    if (!full_name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, 10-digit mobile number, and password are required.'
      });
    }

    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number.'
      });
    }

    const strengthErr = validatePasswordStrength(password);
    if (strengthErr) {
      return res.status(400).json({
        success: false,
        message: strengthErr
      });
    }

    const cleanEmail = email && String(email).trim() ? String(email).trim().toLowerCase() : null;
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const existingPhone = await db.queryOne('SELECT id FROM public.users WHERE phone = ?', [cleanPhone]);
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: 'An account with this mobile number already exists. Please sign in instead.'
      });
    }

    if (cleanEmail) {
      const existingEmail = await db.queryOne('SELECT id FROM public.users WHERE email = ?', [cleanEmail]);
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists. Please sign in instead.'
        });
      }
    }

    const userId = `usr-${uuidv4().substring(0, 8)}`;
    const passwordHash = hashPassword(password);

    await db.execute(`
      INSERT INTO public.users (id, full_name, phone, email, role, password_hash, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'customer', ?, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `, [userId, String(full_name).trim(), cleanPhone, cleanEmail, passwordHash]);

    const { rawToken } = await createSession(userId);
    setSessionCookie(req, res, rawToken);

    const created = await db.queryOne('SELECT id, full_name, phone, email, role, is_active FROM public.users WHERE id = ?', [userId]);

    res.status(201).json({
      success: true,
      message: `Welcome, ${created.full_name}! Account created and signed in.`,
      user: publicUserShape(created)
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ success: false, message: 'Server error creating account' });
  }
};

const login = async (req, res) => {
  try {
    const { identifier, phone, email, password, portal } = req.body;
    const rawIdentifier = identifier || phone || email;

    if (!rawIdentifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your phone/email and password.'
      });
    }

    const user = await findUserByIdentifier(rawIdentifier);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone/email or password.'
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Contact Odisha operations admin.'
      });
    }

    if (portal === 'employee' && !['employee', 'admin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'This account is a Customer account. Please sign in with an Employee or Admin account.'
      });
    }

    // Transparently upgrade legacy or old-pepper hashes to current scrypt-v2 + current pepper
    if (needsRehash(user.password_hash) || process.env.PASSWORD_PEPPER_PREVIOUS) {
      await db.execute(
        'UPDATE public.users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [hashPassword(password), user.id]
      );
    }

    clearRateLimit(req);
    const { rawToken } = await createSession(user.id);
    setSessionCookie(req, res, rawToken);

    res.json({
      success: true,
      message: `Signed in as ${user.full_name} (${user.role}).`,
      user: publicUserShape(user)
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ success: false, message: 'Server error during sign in' });
  }
};

const logout = async (req, res) => {
  try {
    await destroySessionByRequest(req);
    clearSessionCookie(req, res);
    res.json({ success: true, message: 'Signed out successfully.' });
  } catch (error) {
    console.error('Error logging out:', error);
    res.status(500).json({ success: false, message: 'Server error signing out' });
  }
};

const listEmployees = async (req, res) => {
  try {
    const rows = await db.queryAll(`
      SELECT id, full_name, phone, email, role, is_active, created_at
      FROM public.users
      WHERE role IN ('employee', 'admin')
      ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, created_at DESC
    `);

    res.json({
      success: true,
      count: rows.length,
      data: rows.map(publicUserShape)
    });
  } catch (error) {
    console.error('Error listing employees:', error);
    res.status(500).json({ success: false, message: 'Server error fetching employees' });
  }
};

const createEmployee = async (req, res) => {
  try {
    const { full_name, phone, email, password, role } = req.body;
    const assignedRole = role === 'admin' ? 'admin' : 'employee';

    if (!full_name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, 10-digit phone, and password are required.'
      });
    }

    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length !== 10) {
      return res.status(400).json({ success: false, message: 'Phone must be 10 digits.' });
    }
    const strengthErr = validatePasswordStrength(password);
    if (strengthErr) {
      return res.status(400).json({ success: false, message: strengthErr });
    }

    const cleanEmail = email && String(email).trim() ? String(email).trim().toLowerCase() : null;
    const existingPhone = await db.queryOne('SELECT id FROM public.users WHERE phone = ?', [cleanPhone]);
    if (existingPhone) {
      return res.status(409).json({ success: false, message: 'Phone number already registered.' });
    }
    if (cleanEmail) {
      const existingEmail = await db.queryOne('SELECT id FROM public.users WHERE email = ?', [cleanEmail]);
      if (existingEmail) {
        return res.status(409).json({ success: false, message: 'Email already registered.' });
      }
    }

    const userId = `emp-${uuidv4().substring(0, 8)}`;
    await db.execute(`
      INSERT INTO public.users (id, full_name, phone, email, role, password_hash, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `, [userId, String(full_name).trim(), cleanPhone, cleanEmail, assignedRole, hashPassword(password)]);

    const created = await db.queryOne('SELECT id, full_name, phone, email, role, is_active FROM public.users WHERE id = ?', [userId]);

    res.status(201).json({
      success: true,
      message: `${assignedRole === 'admin' ? 'Admin' : 'Employee'} account created for ${created.full_name}.`,
      data: publicUserShape(created)
    });
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ success: false, message: 'Server error creating employee account' });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active, role, password } = req.body;

    const target = await db.queryOne('SELECT * FROM public.users WHERE id = ? AND role IN (\'employee\', \'admin\')', [id]);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Employee account not found.' });
    }

    if (req.user && req.user.id === id && is_active === false) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own active session.' });
    }

    const updates = ['updated_at = CURRENT_TIMESTAMP'];
    const params = [];

    if (typeof is_active === 'boolean') {
      updates.push('is_active = ?');
      params.push(is_active);
    }
    if (role && ['employee', 'admin'].includes(role)) {
      updates.push('role = ?');
      params.push(role);
    }
    if (password) {
      const strengthErr = validatePasswordStrength(password);
      if (strengthErr) {
        return res.status(400).json({ success: false, message: strengthErr });
      }
      updates.push('password_hash = ?');
      params.push(hashPassword(password));
    }

    params.push(id);
    await db.execute(`UPDATE public.users SET ${updates.join(', ')} WHERE id = ?`, params);

    if (is_active === false) {
      await db.execute('DELETE FROM public.user_sessions WHERE user_id = ?', [id]);
    }

    const updated = await db.queryOne('SELECT id, full_name, phone, email, role, is_active FROM public.users WHERE id = ?', [id]);
    res.json({
      success: true,
      message: `Updated ${updated.full_name}.`,
      data: publicUserShape(updated)
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ success: false, message: 'Server error updating employee' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.'
      });
    }

    const strengthErr = validatePasswordStrength(new_password);
    if (strengthErr) {
      return res.status(400).json({ success: false, message: strengthErr });
    }

    const user = await db.queryOne('SELECT * FROM public.users WHERE id = ?', [req.user.id]);
    if (!user || !verifyPassword(current_password, user.password_hash)) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    await db.execute(
      'UPDATE public.users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashPassword(new_password), user.id]
    );

    // Revoke all old sessions and issue a fresh session for this device
    await db.execute('DELETE FROM public.user_sessions WHERE user_id = ?', [user.id]);
    const { rawToken } = await createSession(user.id);
    setSessionCookie(req, res, rawToken);

    res.json({
      success: true,
      message: 'Password updated and all other sessions signed out.'
    });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ success: false, message: 'Server error changing password' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { identifier, portal } = req.body || {};
    if (!identifier || !String(identifier).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered mobile number or email address.'
      });
    }

    const user = await findUserByIdentifier(identifier);
    if (!user || !user.is_active) {
      return res.json({
        success: true,
        delivery: 'email',
        maskedEmail: null,
        message: 'If an active account matches those details and has a linked email, a 6-digit OTP has been sent.'
      });
    }

    if (portal === 'employee' && !['employee', 'admin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'This account is a Customer account. Please use Customer Forgot Password.'
      });
    }

    if (!user.email) {
      return res.json({
        success: true,
        delivery: 'support_fallback',
        phone: user.phone,
        message: 'No email address is linked to this phone account. Submit a reset verification request below so our team can verify you via phone/WhatsApp.'
      });
    }

    if (!mailer.isSmtpConfigured()) {
      console.error('⚠️ Forgot password OTP requested, but SMTP_USER / SMTP_APP_PASSWORD is missing.');
      return res.status(503).json({
        success: false,
        code: 'SMTP_NOT_CONFIGURED',
        message: 'Email OTP delivery is not configured yet on this server. Please contact support or configure Gmail SMTP.'
      });
    }

    const otp = generateNumericOtp();
    const otpId = `otp-${uuidv4().substring(0, 8)}`;
    const otpHash = hashOtp(user.id, otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await db.execute(
      'UPDATE public.password_reset_otps SET used_at = CURRENT_TIMESTAMP WHERE user_id = ? AND used_at IS NULL',
      [user.id]
    );

    await db.execute(`
      INSERT INTO public.password_reset_otps (id, user_id, target_email, otp_hash, attempts, expires_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `, [otpId, user.id, user.email, otpHash, expiresAt.toISOString()]);

    try {
      await mailer.sendPasswordResetOtpEmail({
        toEmail: user.email,
        fullName: user.full_name,
        otp,
        role: user.role
      });
    } catch (mailErr) {
      await db.execute(
        'UPDATE public.password_reset_otps SET used_at = CURRENT_TIMESTAMP WHERE id = ?',
        [otpId]
      );
      console.error('Failed sending password reset OTP email:', mailErr);
      return res.status(500).json({
        success: false,
        message: 'Could not send reset OTP email right now. Please try again shortly.'
      });
    }

    const maskedEmail = maskEmail(user.email);
    res.json({
      success: true,
      delivery: 'email',
      maskedEmail,
      message: `A 6-digit OTP has been sent to ${maskedEmail}. It is valid for 10 minutes.`
    });
  } catch (error) {
    console.error('Error in forgotPassword:', error);
    res.status(500).json({ success: false, message: 'Server error processing password reset request' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { identifier, portal, otp, new_password } = req.body || {};
    if (!identifier || !otp || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Account phone/email, 6-digit OTP, and new password are required.'
      });
    }

    const cleanOtp = String(otp).replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      return res.status(400).json({
        success: false,
        message: 'Please enter the valid 6-digit OTP from your email.'
      });
    }

    const strengthErr = validatePasswordStrength(new_password);
    if (strengthErr) {
      return res.status(400).json({ success: false, message: strengthErr });
    }

    const user = await findUserByIdentifier(identifier);
    if (!user || !user.is_active) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset OTP.'
      });
    }

    if (portal === 'employee' && !['employee', 'admin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'This account is a Customer account. Please reset from the Customer portal.'
      });
    }

    const otpRow = await db.queryOne(`
      SELECT * FROM public.password_reset_otps
      WHERE user_id = ? AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP
      ORDER BY created_at DESC
      LIMIT 1
    `, [user.id]);

    if (!otpRow) {
      return res.status(400).json({
        success: false,
        message: 'Reset OTP has expired or was not requested. Please request a new OTP.'
      });
    }

    if (Number(otpRow.attempts) >= 5) {
      await db.execute(
        'UPDATE public.password_reset_otps SET used_at = CURRENT_TIMESTAMP WHERE id = ?',
        [otpRow.id]
      );
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect OTP attempts. Please request a new OTP.'
      });
    }

    if (!verifyOtpHash(user.id, cleanOtp, otpRow.otp_hash)) {
      await db.execute(
        'UPDATE public.password_reset_otps SET attempts = attempts + 1 WHERE id = ?',
        [otpRow.id]
      );
      return res.status(400).json({
        success: false,
        message: 'Incorrect 6-digit OTP. Please check your email and try again.'
      });
    }

    await db.execute(
      'UPDATE public.password_reset_otps SET used_at = CURRENT_TIMESTAMP WHERE user_id = ? AND used_at IS NULL',
      [user.id]
    );
    await db.execute(
      'UPDATE public.users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashPassword(new_password), user.id]
    );
    await db.execute('DELETE FROM public.user_sessions WHERE user_id = ?', [user.id]);

    clearRateLimit(req);

    res.json({
      success: true,
      message: 'Password reset successful! You can now sign in with your new password.'
    });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ success: false, message: 'Server error resetting password' });
  }
};

const requestPhoneOnlyResetSupport = async (req, res) => {
  try {
    const { phone, full_name, city, note } = req.body || {};
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length !== 10 || !full_name || !String(full_name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your full name and 10-digit registered mobile number.'
      });
    }

    const queryId = `qry-${uuidv4().substring(0, 8)}`;
    const chosenCity = (city && String(city).trim()) || 'Odisha';
    const detail = (note && String(note).trim()) ? ` Note: ${String(note).trim()}` : '';
    const msg = `Customer password reset request (phone-only account ${cleanPhone}). Verify identity on call/WhatsApp before resetting.${detail}`;

    await db.execute(`
      INSERT INTO public.queries (id, name, phone, city, service_needed, query_type, message, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'Account Password Reset', 'password_reset', ?, 'open', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `, [queryId, String(full_name).trim(), cleanPhone, chosenCity, msg]);

    res.status(201).json({
      success: true,
      request_id: queryId,
      message: 'Reset request submitted! Our Odisha support team will verify your mobile number via call/WhatsApp and reset your password.'
    });
  } catch (error) {
    console.error('Error creating phone-only reset request:', error);
    res.status(500).json({ success: false, message: 'Server error submitting reset request' });
  }
};

const adminResetUserPassword = async (req, res) => {
  try {
    const { phone, new_password } = req.body || {};
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length !== 10 || !new_password) {
      return res.status(400).json({
        success: false,
        message: '10-digit mobile number and new password are required.'
      });
    }

    const strengthErr = validatePasswordStrength(new_password);
    if (strengthErr) {
      return res.status(400).json({ success: false, message: strengthErr });
    }

    const target = await db.queryOne('SELECT id, full_name, role FROM public.users WHERE phone = ?', [cleanPhone]);
    if (!target) {
      return res.status(404).json({ success: false, message: 'No registered user found for that mobile number.' });
    }

    await db.execute(
      'UPDATE public.users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashPassword(new_password), target.id]
    );
    await db.execute('DELETE FROM public.user_sessions WHERE user_id = ?', [target.id]);

    res.json({
      success: true,
      message: `Password reset for ${target.full_name} (${target.role}) and existing sessions signed out.`
    });
  } catch (error) {
    console.error('Error in adminResetUserPassword:', error);
    res.status(500).json({ success: false, message: 'Server error resetting user password' });
  }
};

module.exports = {
  getMe,
  register,
  login,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
  requestPhoneOnlyResetSupport,
  adminResetUserPassword,
  listEmployees,
  createEmployee,
  updateEmployee
};
