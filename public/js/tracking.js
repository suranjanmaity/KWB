// Live Order Tracking Logic
const tracking = {
  activeBooking: null,

  async init() {
    const input = document.getElementById('tracking-search-input');
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleSearch();
        }
      });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const bookingId = urlParams.get('id');

    if (bookingId) {
      if (input) input.value = bookingId;
      await this.trackOrder(bookingId);
    }
  },

  async handleSearch() {
    const input = document.getElementById('tracking-search-input');
    if (!input || !input.value.trim()) {
      window.kwbComponents.showToast('Please enter your Booking ID or Phone Number', 'error');
      return;
    }

    const query = input.value.trim();
    if (query.toUpperCase().startsWith('KWB-')) {
      await this.trackOrder(query.toUpperCase());
    } else {
      await this.searchByPhone(query);
    }
  },

  async trackOrder(bookingId) {
    const loadingEl = document.getElementById('tracking-loading');
    const resultEl = document.getElementById('tracking-result-area');
    const notFoundEl = document.getElementById('tracking-not-found');

    if (loadingEl) loadingEl.classList.remove('hidden');
    if (resultEl) resultEl.classList.add('hidden');
    if (notFoundEl) notFoundEl.classList.add('hidden');

    try {
      const res = await window.kwbApi.getBooking(bookingId);
      if (res.success && res.data) {
        this.activeBooking = res.data;
        this.renderTrackingDetails(res.data);
        if (resultEl) resultEl.classList.remove('hidden');
      } else {
        if (notFoundEl) notFoundEl.classList.remove('hidden');
      }
    } catch (e) {
      if (notFoundEl) notFoundEl.classList.remove('hidden');
    } finally {
      if (loadingEl) loadingEl.classList.add('hidden');
    }
  },

  async searchByPhone(phone) {
    const loadingEl = document.getElementById('tracking-loading');
    const resultEl = document.getElementById('tracking-result-area');
    const notFoundEl = document.getElementById('tracking-not-found');

    if (loadingEl) loadingEl.classList.remove('hidden');
    if (resultEl) resultEl.classList.add('hidden');
    if (notFoundEl) notFoundEl.classList.add('hidden');

    try {
      const res = await window.kwbApi.searchBookingsByPhone(phone);
      if (res.success && res.data && res.data.length > 0) {
        // Track latest booking
        const latest = res.data[0];
        await this.trackOrder(latest.id);
      } else {
        if (notFoundEl) notFoundEl.classList.remove('hidden');
      }
    } catch (e) {
      if (notFoundEl) notFoundEl.classList.remove('hidden');
    } finally {
      if (loadingEl) loadingEl.classList.add('hidden');
    }
  },

  renderTrackingDetails(b) {
    const idEl = document.getElementById('tracking-display-id');
    const dateEl = document.getElementById('tracking-display-date');
    const slotEl = document.getElementById('tracking-display-slot');
    const addressEl = document.getElementById('tracking-display-address');
    const customerEl = document.getElementById('tracking-display-customer');
    const otpEl = document.getElementById('tracking-display-otp');
    const totalEl = document.getElementById('tracking-display-total');
    const statusPill = document.getElementById('tracking-status-pill');
    const bhaiyaCard = document.getElementById('tracking-bhaiya-card');

    if (idEl) idEl.textContent = b.id;
    if (dateEl) dateEl.textContent = b.scheduled_date;
    if (slotEl) slotEl.textContent = b.time_slot;
    if (addressEl) addressEl.textContent = `${b.address_line}, ${b.locality}`;
    if (customerEl) customerEl.textContent = `${b.customer_name} (${b.customer_phone})`;
    if (otpEl) otpEl.textContent = b.safety_otp;
    if (totalEl) totalEl.textContent = `₹${b.total_amount}`;

    if (statusPill) {
      statusPill.textContent = b.status.toUpperCase();
      statusPill.className = `status-badge ${b.status}`;
    }

    // Render Steps
    this.updateStepper(b.status);

    // Render Assigned Bhaiya Card
    if (bhaiyaCard) {
      if (b.technician) {
        bhaiyaCard.classList.remove('hidden');
        bhaiyaCard.innerHTML = `
          <img src="${b.technician.photo_url}" class="bhaiya-avatar-large" alt="${b.technician.name}">
          <div class="bhaiya-details">
            <div class="bhaiya-name-row">
              <span class="bhaiya-name">${b.technician.name}</span>
              <span class="badge badge-green">✓ Police Verified</span>
            </div>
            <div class="bhaiya-specialty">${b.technician.specialty}</div>
            <div class="bhaiya-stats-row">
              <span>⭐ ${b.technician.rating} Rating</span>
              <span>•</span>
              <span>💼 ${b.technician.jobs_completed}+ jobs completed</span>
            </div>
          </div>
          <div>
            <a href="tel:${b.technician.phone}" class="btn btn-primary btn-sm">📞 Call Bhaiya</a>
          </div>
        `;
      } else {
        bhaiyaCard.classList.add('hidden');
      }
    }

    // Render Items
    const itemsList = document.getElementById('tracking-items-list');
    if (itemsList && b.items) {
      itemsList.innerHTML = b.items.map(item => `
        <div class="flex justify-between items-center" style="padding:0.5rem 0; border-bottom:1px solid var(--border-subtle);">
          <div>
            <strong>${item.name}</strong> × ${item.quantity}
          </div>
          <div>₹${item.price * item.quantity}</div>
        </div>
      `).join('');
    }
  },

  updateStepper(status) {
    const statusOrder = ['pending', 'confirmed', 'assigned', 'en_route', 'in_progress', 'completed'];
    const currentIdx = statusOrder.indexOf(status);

    const steps = [
      { id: 'step-booked', targetIdx: 0, title: 'Booking Placed', desc: 'Your request has been received by our operations desk.' },
      { id: 'step-assigned', targetIdx: 2, title: 'Kaamdar Bhaiya Assigned', desc: 'A verified local technician has accepted your job.' },
      { id: 'step-enroute', targetIdx: 3, title: 'Bhaiya En Route', desc: 'Technician is traveling to your doorstep with tools.' },
      { id: 'step-progress', targetIdx: 4, title: 'Work In Progress', desc: 'Service started after OTP verification.' },
      { id: 'step-completed', targetIdx: 5, title: 'Job Completed & Verified', desc: 'Service successfully finished. 30-day warranty active.' }
    ];

    steps.forEach(step => {
      const el = document.getElementById(step.id);
      if (!el) return;

      el.classList.remove('completed', 'active');
      if (currentIdx > step.targetIdx) {
        el.classList.add('completed');
      } else if (currentIdx === step.targetIdx) {
        el.classList.add('active');
      }
    });
  }
};

window.kwbTracking = tracking;
