// Shared Account, Settings, Notifications & Confirmation Modals
window.kwbModals = {
  openUserLoginModal() {
    if (window.kwbLayout) window.kwbLayout.closeSideDrawer();
    const savedPhone = localStorage.getItem('kwb_user_phone') || '';
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">👤 Customer Sign In / Register</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="display:flex; gap:0.5rem; margin-bottom:1rem;">
          <button type="button" class="btn btn-primary btn-sm" id="modal-tab-signin" onclick="kwbModals.switchAuthMode('signin')" style="flex:1;">Sign In</button>
          <button type="button" class="btn btn-outline btn-sm" id="modal-tab-register" onclick="kwbModals.switchAuthMode('register')" style="flex:1;">Create Account</button>
        </div>

        <form id="modal-signin-form" onsubmit="kwbModals.submitUserSignIn(event)">
          <div class="form-group">
            <label class="form-label">10-Digit Mobile Number or Email *</label>
            <input type="text" id="login-user-identifier" class="form-input" value="${savedPhone}" placeholder="e.g. 9861012345" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password *</label>
            <div class="password-input-wrap">
              <input type="password" id="login-user-password" class="form-input" placeholder="Enter your password" required>
              <button type="button" class="password-toggle-btn" onclick="kwbComponents.togglePasswordVisibility('login-user-password', this)" aria-label="Show password" aria-pressed="false" title="Show password">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
            Sign In ➔
          </button>
        </form>

        <form id="modal-register-form" class="hidden" onsubmit="kwbModals.submitUserRegister(event)">
          <div class="form-group">
            <label class="form-label">Your Full Name *</label>
            <input type="text" id="reg-user-name" class="form-input" placeholder="e.g. Subrat Mohanty" required>
          </div>
          <div class="form-group">
            <label class="form-label">10-Digit Mobile Number *</label>
            <input type="tel" id="reg-user-phone" class="form-input" value="${savedPhone}" placeholder="e.g. 9861012345" inputmode="numeric" required>
          </div>
          <div class="form-group">
            <label class="form-label">Email (Optional)</label>
            <input type="email" id="reg-user-email" class="form-input" placeholder="name@example.com">
          </div>
          <div class="form-group">
            <label class="form-label">Password * (min 8 chars, letters + numbers)</label>
            <div class="password-input-wrap">
              <input type="password" id="reg-user-password" class="form-input" placeholder="Create strong password" minlength="8" required>
              <button type="button" class="password-toggle-btn" onclick="kwbComponents.togglePasswordVisibility('reg-user-password', this)" aria-label="Show password" aria-pressed="false" title="Show password">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
            Create Account &amp; Sign In ➔
          </button>
        </form>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  switchAuthMode(mode) {
    const isReg = mode === 'register';
    const tabIn = document.getElementById('modal-tab-signin');
    const tabReg = document.getElementById('modal-tab-register');
    const fIn = document.getElementById('modal-signin-form');
    const fReg = document.getElementById('modal-register-form');
    if (tabIn) tabIn.className = `btn ${!isReg ? 'btn-primary' : 'btn-outline'} btn-sm`;
    if (tabReg) tabReg.className = `btn ${isReg ? 'btn-primary' : 'btn-outline'} btn-sm`;
    if (fIn) fIn.classList.toggle('hidden', isReg);
    if (fReg) fReg.classList.toggle('hidden', !isReg);
  },

  applyAuthenticatedUser(user) {
    window.kwbState.currentUser = user || null;
    if (user) {
      localStorage.setItem('kwb_user_name', user.full_name || '');
      localStorage.setItem('kwb_user_phone', user.phone || '');
    }
    if (window.kwbLayout && window.kwbLayout.updateAuthUI) {
      window.kwbLayout.updateAuthUI(user);
    }
  },

  async submitUserSignIn(e) {
    e.preventDefault();
    const identifier = (document.getElementById('login-user-identifier') || {}).value.trim();
    const password = (document.getElementById('login-user-password') || {}).value;
    try {
      const res = await window.kwbApi.login({ identifier, password, portal: 'customer' });
      if (res.success && res.user) {
        this.applyAuthenticatedUser(res.user);
        window.kwbUi.closeModal();
        window.kwbComponents.showToast(res.message || `Welcome, ${res.user.full_name}!`, 'success');
      } else {
        window.kwbComponents.showToast(res.message || 'Invalid credentials', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error signing in', 'error');
    }
  },

  async submitUserRegister(e) {
    e.preventDefault();
    const full_name = (document.getElementById('reg-user-name') || {}).value.trim();
    const phone = (document.getElementById('reg-user-phone') || {}).value.trim();
    const email = (document.getElementById('reg-user-email') || {}).value.trim();
    const password = (document.getElementById('reg-user-password') || {}).value;
    try {
      const res = await window.kwbApi.register({ full_name, phone, email, password });
      if (res.success && res.user) {
        this.applyAuthenticatedUser(res.user);
        window.kwbUi.closeModal();
        window.kwbComponents.showToast(res.message || `Welcome, ${res.user.full_name}!`, 'success');
      } else {
        window.kwbComponents.showToast(res.message || 'Registration failed', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error creating account', 'error');
    }
  },

  async logoutUser() {
    try {
      await window.kwbApi.logout();
    } catch (e) {}
    this.applyAuthenticatedUser(null);
    if (window.kwbLayout) window.kwbLayout.closeSideDrawer();
    window.kwbComponents.showToast('Signed out', 'success');
  },

  openLanguageModal() {
    if (window.kwbLayout) window.kwbLayout.closeSideDrawer();
    const current = window.kwbI18n ? window.kwbI18n.currentLang : 'en';
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">🌐 Change Language</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="display:flex; flex-direction:column; gap:0.75rem;">
          <button class="btn ${current === 'en' ? 'btn-primary' : 'btn-outline'} btn-lg" onclick="kwbModals.applyLanguage('en')">English</button>
          <button class="btn ${current === 'or' ? 'btn-primary' : 'btn-outline'} btn-lg" onclick="kwbModals.applyLanguage('or')" style="font-family:var(--font-family-odia);">ଓଡ଼ିଆ (Odia)</button>
          <button class="btn ${current === 'hi' ? 'btn-primary' : 'btn-outline'} btn-lg" onclick="kwbModals.applyLanguage('hi')">हिन्दी (Hindi)</button>
        </div>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  async applyLanguage(lang) {
    if (window.kwbI18n) await window.kwbI18n.setLanguage(lang);
    window.kwbUi.closeModal();
    const label = lang === 'or' ? 'ଓଡ଼ିଆ' : (lang === 'hi' ? 'हिन्दी' : 'English');
    window.kwbComponents.showToast(`Language changed to ${label}`, 'success');
  },

  openPaymentRefundModal() {
    if (window.kwbLayout) window.kwbLayout.closeSideDrawer();
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">💳 Payment & Refunds Policy</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="background:#ECFDF5; border:1px solid #A7F3D0; border-radius:var(--radius-md); padding:1rem; margin-bottom:1rem;">
          <strong style="color:#065F46;">Pay After Service (Cash / UPI)</strong>
          <p style="font-size:0.86rem; color:#047857; margin-top:0.25rem;">
            Inspect the completed work and pay directly via Cash, PhonePe, or Google Pay.
          </p>
        </div>
        <div style="background:#FEF3C7; border:1px solid #FDE68A; border-radius:var(--radius-md); padding:1rem; margin-bottom:1rem;">
          <strong style="color:#92400E;">Flat ₹15/km Transportation Charge</strong>
          <p style="font-size:0.86rem; color:#78350F; margin-top:0.25rem;">
            Transparent per-kilometer billing across all 22 Odisha hubs for travel cabs and packers & movers.
          </p>
        </div>
        <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:var(--radius-md); padding:1rem;">
          <strong style="color:#1E40AF;">30-Day Rework & Refund Guarantee</strong>
          <p style="font-size:0.86rem; color:#1E3A8A; margin-top:0.25rem;">
            Not satisfied? Our senior Kaamdar Bhaiya revisits free within 30 days or issues a full refund within 24 hours.
          </p>
        </div>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  openJoinUsModal() {
    if (window.kwbLayout) window.kwbLayout.closeSideDrawer();
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">👥 Join Kaam Wale Bhaiya</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <p style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:1rem;">
          Are you a skilled Technician, Cab Driver, or Mover in Markona, Soro, Bhadrak, or Basudevpur? Partner with us!
        </p>
        <div class="form-group">
          <label class="form-label">Full Name *</label>
          <input type="text" id="join-name" class="form-input" placeholder="Your name">
        </div>
        <div class="form-group">
          <label class="form-label">Phone Number *</label>
          <input type="tel" id="join-phone" class="form-input" placeholder="10-digit mobile number" inputmode="numeric">
        </div>
        <div class="form-group">
          <label class="form-label">Your Skill / Vehicle</label>
          <select id="join-skill" class="form-select">
            <option value="AC / Fridge / Appliance Technician">AC / Fridge / Appliance Technician</option>
            <option value="Electrician / Plumber">Electrician / Plumber</option>
            <option value="Cab / Auto / Traveller Driver">Cab / Auto / Traveller Driver</option>
            <option value="Packer & Mover Helper">Packer & Mover Helper</option>
          </select>
        </div>
        <button class="btn btn-primary btn-lg" style="width:100%;" onclick="kwbModals.submitPartnerLead()">
          Submit Partner Application ➔
        </button>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  async submitPartnerLead() {
    const name = (document.getElementById('join-name') || {}).value.trim();
    const phone = (document.getElementById('join-phone') || {}).value.trim();
    const skill = (document.getElementById('join-skill') || {}).value;
    if (!name || phone.length < 10) {
      window.kwbComponents.showToast('Please enter name and valid 10-digit mobile number', 'error');
      return;
    }
    try {
      await window.kwbApi.submitQuery({
        name,
        phone,
        city: window.kwbState.selectedCity.name || 'Bhadrak',
        service_needed: skill,
        query_type: 'quote_request',
        message: `Partner join inquiry for ${skill}`
      });
    } catch (e) {}
    window.kwbUi.closeModal();
    window.kwbComponents.showToast('Thank you! Our onboarding coordinator will call you soon.', 'success');
  },

  openNotificationsModal() {
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">🔔 Offers & Updates</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="display:flex; flex-direction:column; gap:0.85rem;">
          <div style="padding:0.9rem; background:#FFFBEB; border:1px solid #FDE68A; border-radius:var(--radius-md);">
            <div style="font-weight:800; color:#92400E;">🎉 Flat 15% OFF with Code BHAISAFE</div>
            <div style="font-size:0.82rem; color:#78350F; margin-top:0.2rem;">Valid across all 22 Odisha hubs on Home Appliances & Services.</div>
          </div>
          <div style="padding:0.9rem; background:#EAF2FF; border:1px solid #D4E4FF; border-radius:var(--radius-md);">
            <div style="font-weight:800; color:var(--navy-primary);">🚖 Travel Cabs @ ₹15/km</div>
            <div style="font-size:0.82rem; color:var(--text-secondary); margin-top:0.2rem;">Autorickshaw, 5 Seater, 7 Seater, 9 Seater & Tempo Traveller ready at Soro, Markona, Bhadrak & more.</div>
          </div>
          <div style="padding:0.9rem; background:#E5F8EE; border:1px solid #C7EFE0; border-radius:var(--radius-md);">
            <div style="font-weight:800; color:#065F46;">📍 Phone GPS Service Enabled</div>
            <div style="font-size:0.82rem; color:#047857; margin-top:0.2rem;">Tap any appliance icon and lock your exact phone location for 30-min arrival.</div>
          </div>
        </div>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  showSuccessConfirmationModal({ title, requestId, serviceName, customerName, phone, timeSlot, hasGps }) {
    const content = `
      <div class="modal-header" style="background:#ECFDF5; border-bottom:1px solid #A7F3D0;">
        <h3 class="modal-title" style="color:#065F46;">${title}</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body" style="text-align:center; padding:1.5rem 1.25rem;">
        <div style="font-size:2.8rem; margin-bottom:0.5rem;">🎉</div>
        <h4 style="font-size:1.2rem; margin-bottom:0.35rem; color:var(--navy-primary);">Request Registered!</h4>
        <div class="badge badge-amber" style="font-size:0.88rem; padding:0.35rem 0.85rem; margin-bottom:1rem;">
          Reference ID: ${requestId}
        </div>
        <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.55; margin-bottom:1.1rem;">
          Namaste <strong>${customerName}</strong>! Our Odisha operations team has received your request for <strong>${serviceName}</strong>.
          ${hasGps ? '<br><span style="color:#059669; font-weight:700;">📍 Exact phone GPS coordinates attached.</span>' : ''}
        </p>
        <div style="background:#F4F7FC; border:1px solid #DCE5F2; border-radius:var(--radius-md); padding:0.9rem; text-align:left; font-size:0.84rem; margin-bottom:1.25rem;">
          <div>📞 Contact: <strong>${phone}</strong></div>
          <div style="margin-top:0.3rem;">⏰ Slot: <strong>${timeSlot}</strong></div>
          <div style="margin-top:0.3rem;">🚚 Transportation Rate: <strong>₹15/km</strong></div>
          <div style="margin-top:0.3rem;">🛡️ Warranty: <strong>30-Day Guarantee Active</strong></div>
        </div>
        <div class="flex gap-2 justify-center flex-wrap">
          <a href="https://wa.me/917008982174?text=Namaste%20Kaam%20Wale%20Bhaiya!%20My%20Request%20ID%20is%20${requestId}" target="_blank" class="btn btn-whatsapp btn-pill">
            💬 WhatsApp Desk
          </a>
          <button class="btn btn-primary btn-pill" onclick="kwbUi.closeModal()">Done</button>
        </div>
      </div>
    `;
    window.kwbUi.openModal(content);
  }
};
