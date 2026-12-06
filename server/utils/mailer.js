// Free Gmail SMTP Mailer Utility for Password Reset OTPs
const nodemailer = require('nodemailer');

let customSenderForTests = null;
let cachedTransport = null;
let cachedAuthKey = '';

function setTestSender(fn) {
  customSenderForTests = typeof fn === 'function' ? fn : null;
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_APP_PASSWORD || '').replace(/\s+/g, '').trim();
  const from = (process.env.SMTP_FROM || '').trim() || (user ? `Kaam Wale Bhaiya <${user}>` : '');
  return { user, pass, from };
}

function isSmtpConfigured() {
  if (customSenderForTests) return true;
  const { user, pass } = getSmtpConfig();
  return Boolean(user && pass);
}

function getTransporter() {
  const { user, pass } = getSmtpConfig();
  const key = `${user}:${pass}`;
  if (!cachedTransport || cachedAuthKey !== key) {
    cachedTransport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });
    cachedAuthKey = key;
  }
  return cachedTransport;
}

/**
 * Send a 6-digit password reset OTP email via Gmail SMTP.
 */
async function sendPasswordResetOtpEmail({ toEmail, fullName, otp, role }) {
  if (customSenderForTests) {
    return customSenderForTests({ toEmail, fullName, otp, role });
  }

  const { user, pass, from } = getSmtpConfig();
  if (!user || !pass) {
    const err = new Error('Gmail SMTP is not configured (missing SMTP_USER or SMTP_APP_PASSWORD).');
    err.code = 'SMTP_NOT_CONFIGURED';
    throw err;
  }

  const roleLabel = role === 'admin' ? 'Admin' : role === 'employee' ? 'Staff / Dispatcher' : 'Customer';
  const safeName = String(fullName || 'User').replace(/[<>&"]/g, '');

  const info = await getTransporter().sendMail({
    from,
    to: toEmail,
    subject: `${otp} is your Kaam Wale Bhaiya password reset OTP`,
    text: [
      `Hello ${safeName},`,
      '',
      `We received a password reset request for your Kaam Wale Bhaiya ${roleLabel} account.`,
      `Your 6-digit verification OTP is: ${otp}`,
      '',
      'This OTP expires in 10 minutes. Do not share it with anyone.',
      'If you did not request a password reset, you can safely ignore this email.'
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #E2E8F0;border-radius:12px;background:#FFFFFF;">
        <h2 style="margin:0 0 8px;color:#0D2B5B;">Kaam Wale Bhaiya</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:14px;">Password Reset Verification (${roleLabel})</p>
        <p style="margin:0 0 12px;color:#0F172A;font-size:15px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 16px;color:#334155;font-size:14px;">Use the 6-digit OTP below to reset your password:</p>
        <div style="background:#EFF6FF;border:1.5px solid #BFDBFE;border-radius:10px;padding:14px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#0D2B5B;margin-bottom:16px;">
          ${otp}
        </div>
        <p style="margin:0;color:#64748B;font-size:12px;">Valid for 10 minutes. Never share this OTP with anyone. If you did not request this reset, ignore this email.</p>
      </div>
    `
  });

  return info;
}

module.exports = {
  isSmtpConfigured,
  sendPasswordResetOtpEmail,
  setTestSender
};
