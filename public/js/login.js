// Dedicated Login & Registration Page Controller (/login)
window.kwbLogin = {
  nextUrl: '/',
  portal: 'customer',
  forgotPortal: 'customer',
  forgotIdentifier: '',

  safeNextUrl(rawNext) {
    if (typeof rawNext !== 'string' || !rawNext.startsWith('/') || rawNext.startsWith('//')) {
      return '/';
    }
    return rawNext;
  },

  async init() {
    const params = new URLSearchParams(window.location.search);
    this.nextUrl = this.safeNextUrl(params.get('next') || '/');
    const roleParam = params.get('role');
    const deniedParam = params.get('denied');

    if (roleParam === 'employee' || this.nextUrl.startsWith('/admin')) {
      this.switchPortal('employee');
    } else {
      this.switchPortal('customer');
    }

    const banner = document.getElementById('login-notice-banner');
    if (banner) {
      if (deniedParam === '1') {
        banner.style.background = '#FEE2E2';
        banner.style.color = '#991B1B';
        banner.style.border = '1px solid #FCA5A5';
        banner.textContent = '🔒 Employee or Admin access is required to open Operations Console (/admin).';
        banner.classList.remove('hidden');
      } else if (params.get('next')) {
        banner.style.background = '#EFF6FF';
        banner.style.color = '#1E40AF';
        banner.style.border = '1px solid #BFDBFE';
        banner.textContent = roleParam === 'employee'
          ? '👷 Please sign in with your Employee or Admin account to continue.'
          : '🔐 Please sign in (or create a quick account) to access this page.';
        banner.classList.remove('hidden');
      }
    }

    try {
      const me = await window.kwbApi.getMe();
      if (me.success && me.authenticated && me.user) {
        const card = document.getElementById('already-signed-in-card');
        const summary = document.getElementById('signed-in-summary');
        const sub = document.getElementById('signed-in-sub');
        const adminLink = document.getElementById('signed-in-admin-link');

        if (summary) summary.textContent = `Signed in as ${me.user.full_name} (${me.user.role.toUpperCase()})`;
        if (sub) sub.textContent = `Mobile: ${me.user.phone}${me.user.email ? ` • ${me.user.email}` : ''}`;
        if (adminLink && ['employee', 'admin'].includes(me.user.role)) {
          adminLink.classList.remove('hidden');
        }
        if (card) card.classList.remove('hidden');
      }
    } catch (e) {}
  },

  switchPortal(portal) {
    this.portal = portal === 'employee' ? 'employee' : 'customer';
    const custTab = document.getElementById('portal-tab-customer');
    const empTab = document.getElementById('portal-tab-employee');
    const custPanel = document.getElementById('customer-auth-panel');
    const empPanel = document.getElementById('employee-auth-panel');
    const forgotPanel = document.getElementById('forgot-password-panel');

    if (custTab) custTab.classList.toggle('active', this.portal === 'customer');
    if (empTab) empTab.classList.toggle('active', this.portal === 'employee');
    if (custPanel) custPanel.classList.toggle('hidden', this.portal !== 'customer');
    if (empPanel) empPanel.classList.toggle('hidden', this.portal !== 'employee');
    if (forgotPanel) forgotPanel.classList.add('hidden');
  },

  openForgotPassword(portal) {
    this.forgotPortal = portal === 'employee' ? 'employee' : 'customer';
    const custPanel = document.getElementById('customer-auth-panel');
    const empPanel = document.getElementById('employee-auth-panel');
    const forgotPanel = document.getElementById('forgot-password-panel');
    const stepIdentify = document.getElementById('forgot-step-identify');
    const stepOtp = document.getElementById('forgot-step-otp');
    const stepSupport = document.getElementById('forgot-step-support');
    const badge = document.getElementById('forgot-portal-badge');
    const help = document.getElementById('forgot-identify-help');
    const identifierInput = document.getElementById('forgot-identifier');

    if (custPanel) custPanel.classList.add('hidden');
    if (empPanel) empPanel.classList.add('hidden');
    if (forgotPanel) forgotPanel.classList.remove('hidden');
    if (stepIdentify) stepIdentify.classList.remove('hidden');
    if (stepOtp) stepOtp.classList.add('hidden');
    if (stepSupport) stepSupport.classList.add('hidden');

    if (badge) {
      badge.className = `badge ${this.forgotPortal === 'employee' ? 'badge-amber' : 'badge-blue'}`;
      badge.textContent = this.forgotPortal === 'employee'
        ? 'Employee / Admin Password Reset'
        : 'Customer Password Reset';
    }
    if (help) {
      help.textContent = this.forgotPortal === 'employee'
        ? 'Enter your staff email (e.g. admin@kaamwalebhaiya.in) or registered mobile number to receive a 6-digit OTP.'
        : 'Enter your registered mobile number or email address to receive a free 6-digit OTP on your email.';
    }

    const sourceId = this.forgotPortal === 'employee' ? 'emp-login-identifier' : 'cust-login-identifier';
    const sourceVal = (document.getElementById(sourceId) || {}).value || '';
    if (identifierInput) identifierInput.value = sourceVal.trim();
  },

  closeForgotPassword() {
    this.switchPortal(this.forgotPortal || this.portal);
  },

  async sendForgotOtp(identifier, btnEl) {
    try {
      if (btnEl) btnEl.disabled = true;
      const res = await window.kwbApi.forgotPassword({
        identifier,
        portal: this.forgotPortal
      });
      if (!res.success) {
        window.kwbComponents.showToast(res.message || 'Could not process reset request', 'error');
        return;
      }

      this.forgotIdentifier = identifier;
      const stepIdentify = document.getElementById('forgot-step-identify');
      const stepOtp = document.getElementById('forgot-step-otp');
      const stepSupport = document.getElementById('forgot-step-support');

      if (res.delivery === 'support_fallback') {
        if (stepIdentify) stepIdentify.classList.add('hidden');
        if (stepOtp) stepOtp.classList.add('hidden');
        if (stepSupport) stepSupport.classList.remove('hidden');
        const phoneField = document.getElementById('forgot-support-phone');
        if (phoneField && res.phone) phoneField.value = res.phone;
        window.kwbComponents.showToast(res.message, 'info');
        return;
      }

      if (stepIdentify) stepIdentify.classList.add('hidden');
      if (stepSupport) stepSupport.classList.add('hidden');
      if (stepOtp) stepOtp.classList.remove('hidden');
      const banner = document.getElementById('forgot-otp-banner');
      if (banner) banner.textContent = `✉️ ${res.message}`;
      window.kwbComponents.showToast(res.message || 'OTP sent to your email!', 'success');
    } catch (err) {
      window.kwbComponents.showToast('Network error requesting OTP', 'error');
    } finally {
      if (btnEl) btnEl.disabled = false;
    }
  },

  async submitForgotIdentify(e) {
    e.preventDefault();
    const identifier = (document.getElementById('forgot-identifier') || {}).value.trim();
    if (!identifier) return;
    await this.sendForgotOtp(identifier, document.getElementById('forgot-send-otp-btn'));
  },

  async resendForgotOtp() {
    if (!this.forgotIdentifier) return;
    await this.sendForgotOtp(this.forgotIdentifier, null);
  },

  async submitForgotReset(e) {
    e.preventDefault();
    const otp = ((document.getElementById('forgot-otp') || {}).value || '').trim();
    const new_password = (document.getElementById('forgot-new-password') || {}).value || '';
    const confirm = (document.getElementById('forgot-confirm-password') || {}).value || '';
    const btn = document.getElementById('forgot-reset-submit-btn');

    if (new_password !== confirm) {
      window.kwbComponents.showToast('New password and confirmation do not match.', 'error');
      return;
    }

    try {
      if (btn) btn.disabled = true;
      const res = await window.kwbApi.resetPassword({
        identifier: this.forgotIdentifier,
        portal: this.forgotPortal,
        otp,
        new_password
      });
      if (res.success) {
        window.kwbComponents.showToast(res.message || 'Password reset! Sign in now.', 'success');
        const resetForm = document.getElementById('forgot-step-otp');
        if (resetForm) resetForm.reset();
        const targetId = this.forgotPortal === 'employee' ? 'emp-login-identifier' : 'cust-login-identifier';
        const targetEl = document.getElementById(targetId);
        if (targetEl && this.forgotIdentifier) targetEl.value = this.forgotIdentifier;
        this.closeForgotPassword();
      } else {
        window.kwbComponents.showToast(res.message || 'Password reset failed', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error resetting password', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  async submitForgotSupport(e) {
    e.preventDefault();
    const full_name = ((document.getElementById('forgot-support-name') || {}).value || '').trim();
    const phone = ((document.getElementById('forgot-support-phone') || {}).value || '').trim();
    const city = ((document.getElementById('forgot-support-city') || {}).value || '').trim();
    const note = ((document.getElementById('forgot-support-note') || {}).value || '').trim();
    const btn = document.getElementById('forgot-support-submit-btn');

    try {
      if (btn) btn.disabled = true;
      const res = await window.kwbApi.requestPhoneOnlyResetSupport({ full_name, phone, city, note });
      if (res.success) {
        window.kwbComponents.showToast(res.message || 'Reset verification request submitted!', 'success');
        const form = document.getElementById('forgot-step-support');
        if (form) form.reset();
        this.closeForgotPassword();
      } else {
        window.kwbComponents.showToast(res.message || 'Could not submit reset request', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error submitting reset request', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  switchCustomerMode(mode) {
    const isReg = mode === 'register';
    const signInBtn = document.getElementById('cust-mode-signin');
    const regBtn = document.getElementById('cust-mode-register');
    const signInForm = document.getElementById('customer-signin-form');
    const regForm = document.getElementById('customer-register-form');

    if (signInBtn) signInBtn.className = `btn ${!isReg ? 'btn-primary' : 'btn-outline'} btn-sm`;
    if (regBtn) regBtn.className = `btn ${isReg ? 'btn-primary' : 'btn-outline'} btn-sm`;
    if (signInForm) signInForm.classList.toggle('hidden', isReg);
    if (regForm) regForm.classList.toggle('hidden', !isReg);
  },

  persistUserLocally(user) {
    if (!user) return;
    localStorage.setItem('kwb_user_name', user.full_name || '');
    localStorage.setItem('kwb_user_phone', user.phone || '');
  },

  togglePasswordVisibility(inputId, btnEl) {
    if (window.kwbComponents && window.kwbComponents.togglePasswordVisibility) {
      window.kwbComponents.togglePasswordVisibility(inputId, btnEl);
    }
  },

  async submitCustomerSignIn(e) {
    e.preventDefault();
    const identifier = document.getElementById('cust-login-identifier').value.trim();
    const password = document.getElementById('cust-login-password').value;
    const btn = document.getElementById('cust-signin-btn');

    try {
      if (btn) btn.disabled = true;
      const res = await window.kwbApi.login({ identifier, password, portal: 'customer' });
      if (res.success && res.user) {
        this.persistUserLocally(res.user);
        window.kwbComponents.showToast(res.message || 'Signed in!', 'success');
        window.location.href = this.nextUrl || '/';
      } else {
        window.kwbComponents.showToast(res.message || 'Sign in failed', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error signing in', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  async submitCustomerRegister(e) {
    e.preventDefault();
    const full_name = document.getElementById('cust-reg-name').value.trim();
    const phone = document.getElementById('cust-reg-phone').value.trim();
    const email = document.getElementById('cust-reg-email').value.trim();
    const password = document.getElementById('cust-reg-password').value;
    const btn = document.getElementById('cust-reg-btn');

    try {
      if (btn) btn.disabled = true;
      const res = await window.kwbApi.register({ full_name, phone, email, password });
      if (res.success && res.user) {
        this.persistUserLocally(res.user);
        window.kwbComponents.showToast(res.message || 'Account created!', 'success');
        window.location.href = this.nextUrl || '/';
      } else {
        window.kwbComponents.showToast(res.message || 'Registration failed', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error registering account', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  async submitEmployeeSignIn(e) {
    e.preventDefault();
    const identifier = document.getElementById('emp-login-identifier').value.trim();
    const password = document.getElementById('emp-login-password').value;
    const btn = document.getElementById('emp-signin-btn');

    try {
      if (btn) btn.disabled = true;
      const res = await window.kwbApi.login({ identifier, password, portal: 'employee' });
      if (res.success && res.user) {
        this.persistUserLocally(res.user);
        window.kwbComponents.showToast(res.message || 'Staff login successful!', 'success');
        const dest = this.nextUrl && this.nextUrl !== '/' ? this.nextUrl : '/admin';
        window.location.href = dest;
      } else {
        window.kwbComponents.showToast(res.message || 'Invalid staff credentials', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error during staff login', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  async logout() {
    await window.kwbApi.logout();
    window.location.reload();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.kwbLogin.init();
});
