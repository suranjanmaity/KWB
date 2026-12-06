// Dedicated Login & Registration Page Controller (/login)
window.kwbLogin = {
  nextUrl: '/',
  portal: 'customer',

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

    if (custTab) custTab.classList.toggle('active', this.portal === 'customer');
    if (empTab) empTab.classList.toggle('active', this.portal === 'employee');
    if (custPanel) custPanel.classList.toggle('hidden', this.portal !== 'customer');
    if (empPanel) empPanel.classList.toggle('hidden', this.portal !== 'employee');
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
