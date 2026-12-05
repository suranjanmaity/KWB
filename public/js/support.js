// Customer Support, Callback & Serviceability Checker
const support = {
  async submitCallbackRequest() {
    const nameInput = document.getElementById('support-name');
    const phoneInput = document.getElementById('support-phone');
    const citySelect = document.getElementById('support-city');
    const serviceSelect = document.getElementById('support-service');
    const messageInput = document.getElementById('support-message');

    if (!nameInput || !nameInput.value.trim()) {
      window.kwbComponents.showToast('Please enter your name', 'error');
      nameInput.focus();
      return;
    }

    if (!phoneInput || !phoneInput.value.trim() || phoneInput.value.trim().length < 10) {
      window.kwbComponents.showToast('Please enter a valid 10-digit mobile number', 'error');
      phoneInput.focus();
      return;
    }

    const payload = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      city: citySelect ? citySelect.value : 'Bhubaneswar',
      service_needed: serviceSelect ? serviceSelect.value : 'General Inquiry',
      query_type: 'emergency_callback',
      message: messageInput && messageInput.value.trim() ? messageInput.value.trim() : 'Requested 15-minute emergency callback.'
    };

    try {
      const res = await window.kwbApi.submitQuery(payload);
      if (res.success) {
        window.kwbComponents.showToast(res.message, 'success');
        nameInput.value = '';
        phoneInput.value = '';
        if (messageInput) messageInput.value = '';
      } else {
        window.kwbComponents.showToast(res.message || 'Failed to submit callback request', 'error');
      }
    } catch (e) {
      window.kwbComponents.showToast('Network error submitting callback request', 'error');
    }
  },

  async checkPincode() {
    const input = document.getElementById('pincode-check-input');
    const resultBox = document.getElementById('pincode-check-result');

    if (!input || !input.value.trim()) {
      window.kwbComponents.showToast('Please enter a 6-digit pincode', 'error');
      return;
    }

    const pincode = input.value.trim();
    try {
      const res = await window.kwbApi.checkServiceability(pincode);
      if (resultBox) {
        resultBox.classList.remove('hidden');
        if (res.serviceable) {
          resultBox.className = 'badge badge-green';
          resultBox.style.padding = '0.75rem 1rem';
          resultBox.style.fontSize = '0.9rem';
          resultBox.innerHTML = `✅ ${res.message} • Average Arrival: <strong>${res.average_eta_minutes} mins</strong> (${res.available_bhaiyas} Bhaiyas on duty)`;
        } else {
          resultBox.className = 'badge badge-red';
          resultBox.style.padding = '0.75rem 1rem';
          resultBox.style.fontSize = '0.9rem';
          resultBox.innerHTML = `⚠️ Pincode ${pincode} is not currently serviceable. Expanding soon across all Odisha districts!`;
        }
      }
    } catch (e) {
      window.kwbComponents.showToast('Error checking pincode', 'error');
    }
  },

  async logout() {
    await window.kwbApi.logout();
    window.location.href = '/login?next=/support';
  }
};

window.kwbSupport = support;

document.addEventListener('DOMContentLoaded', async () => {
  const pinInput = document.getElementById('pincode-check-input');
  if (pinInput) {
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        window.kwbSupport.checkPincode();
      }
    });
  }

  try {
    const me = await window.kwbApi.getMe();
    if (me.success && me.authenticated && me.user) {
      const badge = document.getElementById('support-user-badge');
      const logoutBtn = document.getElementById('support-logout-btn');
      if (badge) {
        badge.textContent = `👤 ${me.user.full_name} (${me.user.phone})`;
        badge.classList.remove('hidden');
      }
      if (logoutBtn) logoutBtn.classList.remove('hidden');

      const nameEl = document.getElementById('support-name');
      const phoneEl = document.getElementById('support-phone');
      if (nameEl && !nameEl.value) nameEl.value = me.user.full_name || '';
      if (phoneEl && !phoneEl.value) phoneEl.value = me.user.phone || '';
    }
  } catch (e) {}
});
