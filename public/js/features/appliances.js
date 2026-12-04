// Home Appliances Feature Module: 9 Pastel Cards + Service Request Modal + Phone GPS
window.kwbAppliances = {
  allApplianceServices: [],

  mount(containerId = 'appliances-section') {
    const root = document.getElementById(containerId);
    if (!root) return;

    root.innerHTML = `
      <div class="container">
        <div class="feature-hero-banner appliances-banner">
          <img src="/assets/images/banner-appliances.jpg" alt="Home Appliances Technician" class="feature-hero-bg-img">
          <div class="feature-hero-gradient"></div>
          <div class="feature-hero-overlay">
            <span class="section-tag" data-i18n="appliances.tag">9 Doorstep Services</span>
            <h2 class="feature-banner-title" data-i18n="appliances.title">Home Appliances Repair & Installation Services</h2>
            <div class="feature-banner-meta">
              <span>⚡ Quick Service</span>
              <span>|</span>
              <span>👷 Skilled Technicians</span>
              <span>|</span>
              <span>📍 Phone GPS Support</span>
            </div>
          </div>
        </div>

        <div class="appliance-services-grid" id="home-appliances-grid"></div>
      </div>
    `;
  },

  renderFromServices(allServices = []) {
    const targetIds = [
      'srv-appliance-ac',
      'srv-appliance-fridge',
      'srv-appliance-washing-machine',
      'srv-appliance-geyser',
      'srv-appliance-chimney',
      'srv-appliance-microwave',
      'srv-appliance-water-purifier',
      'srv-appliance-fan',
      'srv-appliance-cooler'
    ];

    this.allApplianceServices = targetIds
      .map(id => allServices.find(s => s.id === id))
      .filter(Boolean);

    if (this.allApplianceServices.length < 9) {
      this.allApplianceServices = [
        { id: 'srv-appliance-ac', name: 'AC Installation / Repair', price: 499 },
        { id: 'srv-appliance-fridge', name: 'Fridge Installation / Repair', price: 299 },
        { id: 'srv-appliance-washing-machine', name: 'Washing Machine Installation / Repair', price: 349 },
        { id: 'srv-appliance-geyser', name: 'Geysers Installation / Repair', price: 249 },
        { id: 'srv-appliance-chimney', name: 'Chimneys Installation / Repair', price: 399 },
        { id: 'srv-appliance-microwave', name: 'Micro Oven Installation / Repair', price: 299 },
        { id: 'srv-appliance-water-purifier', name: 'Water Purifier Installation / Repair', price: 299 },
        { id: 'srv-appliance-fan', name: 'Fan Installation / Repair', price: 129 },
        { id: 'srv-appliance-cooler', name: 'Cooler Installation / Repair', price: 199 }
      ];
    }

    const grid = document.getElementById('home-appliances-grid');
    if (grid) {
      grid.innerHTML = this.allApplianceServices
        .map((srv, idx) => this.renderCard(srv, idx))
        .join('');
    }
  },

  renderCard(srv, index = 0) {
    const tints = [
      { bg: 'tint-blue', wrench: 'wrench-blue' },
      { bg: 'tint-mint', wrench: 'wrench-green' },
      { bg: 'tint-lavender', wrench: 'wrench-purple' },
      { bg: 'tint-cream', wrench: 'wrench-orange' },
      { bg: 'tint-teal', wrench: 'wrench-teal' },
      { bg: 'tint-rose', wrench: 'wrench-red' },
      { bg: 'tint-blue', wrench: 'wrench-blue' },
      { bg: 'tint-cream', wrench: 'wrench-orange' },
      { bg: 'tint-mint', wrench: 'wrench-green' }
    ];
    const theme = tints[index % tints.length];
    const svgHtml = window.kwbSvgIcons ? window.kwbSvgIcons.getApplianceSvg(srv.id) : '🔧';

    return `
      <div class="appliance-pastel-card ${theme.bg}" onclick="kwbAppliances.openRequestModal('${srv.name}')" data-service-name="${srv.name}" data-service-search="${srv.name} ${srv.name_odia || ''} ${srv.short_description || ''} ${srv.id || ''}">
        <div class="appliance-visual-stage">
          ${svgHtml}
          <div class="wrench-badge-circle ${theme.wrench}" title="Tap to book request">🔧</div>
        </div>
        <div class="appliance-card-bottom">
          <div>
            <div class="appliance-card-title">${srv.name}</div>
            <div class="appliance-card-price-sub">From ₹${srv.price} • GPS Location</div>
          </div>
          <span class="appliance-chevron">›</span>
        </div>
      </div>
    `;
  },

  filterBySearch(query) {
    const q = (query || '').trim().toLowerCase();
    const grid = document.getElementById('home-appliances-grid');
    if (!grid) return;

    let visibleCount = 0;
    grid.querySelectorAll('.appliance-pastel-card').forEach(card => {
      const name = card.getAttribute('data-service-name') || '';
      const extra = card.getAttribute('data-service-search') || '';
      const match = !q || (window.kwbSearch ? window.kwbSearch.matches(q, name, extra) : name.toLowerCase().includes(q));
      card.style.display = match ? 'flex' : 'none';
      if (match) visibleCount += 1;
    });

    let emptyEl = document.getElementById('appliances-search-empty');
    if (visibleCount === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.id = 'appliances-search-empty';
        emptyEl.style.cssText = 'grid-column:1 / -1; text-align:center; padding:2rem; background:#F8FAFC; border:1px dashed var(--border-subtle); border-radius:var(--radius-lg);';
        grid.appendChild(emptyEl);
      }
      emptyEl.innerHTML = `
        <div style="font-size:1.8rem; margin-bottom:0.35rem;">🔍</div>
        <div style="font-weight:800; color:var(--navy-primary);">No matching appliance services found</div>
        <button type="button" class="btn btn-outline btn-sm btn-pill" style="margin-top:0.75rem;" onclick="kwbApp.clearSearch()">Show All 9 Appliances</button>
      `;
      emptyEl.style.display = 'block';
    } else if (emptyEl) {
      emptyEl.style.display = 'none';
    }
  },

  openRequestModal(serviceName) {
    const defaultLocationId = window.kwbState.selectedCity ? window.kwbState.selectedCity.id : 'loc-soro';
    const allLocations = window.kwbLocations ? window.kwbLocations.allLocations : [];
    const locOptions = allLocations.map(loc => `
      <option value="${loc.id}" ${loc.id === defaultLocationId ? 'selected' : ''}>
        ${loc.city_name} (${loc.city_name_odia || ''})
      </option>
    `).join('');

    const savedName = localStorage.getItem('kwb_user_name') || '';
    const savedPhone = localStorage.getItem('kwb_user_phone') || '';

    const content = `
      <div class="modal-header">
        <div>
          <h3 class="modal-title">${serviceName}</h3>
          <div style="font-size:0.82rem; color:var(--primary-dark); font-weight:700;">
            ⚡ Doorstep arrival in 30–45 mins • ₹15/km transportation charge
          </div>
        </div>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>

      <div class="modal-body">
        <div style="background:#F0FDF4; border:1.5px dashed #10B981; border-radius:var(--radius-md); padding:0.9rem; margin-bottom:1.15rem;">
          <div style="font-size:0.88rem; font-weight:800; color:#065F46; margin-bottom:0.3rem;">
            📍 Add Exact Location via Phone Location Service
          </div>
          <p style="font-size:0.8rem; color:#047857; margin-bottom:0.65rem;">
            Allow GPS access so our technician finds your exact house/village instantly.
          </p>
          <button type="button" class="btn-gps-detect" onclick="kwbAppliances.detectCurrentLocation()">
            <span class="gps-pulsing-dot"></span>
            <span>📍 Use My Exact Phone GPS Location</span>
          </button>
          <div id="gps-status-indicator" style="display:none;"></div>
          <input type="hidden" id="appliance-req-lat" value="">
          <input type="hidden" id="appliance-req-lng" value="">
          <input type="hidden" id="appliance-req-acc" value="">
        </div>

        <form id="appliance-request-form" onsubmit="kwbAppliances.submitForm(event, '${serviceName}')">
          <div class="form-group">
            <label class="form-label">Service Type *</label>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.86rem; background:#F4F7FC; padding:0.45rem 0.75rem; border-radius:var(--radius-sm); border:1px solid #DCE5F2; cursor:pointer; font-weight:600;">
                <input type="radio" name="service_type" value="Installation"> Installation
              </label>
              <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.86rem; background:#F4F7FC; padding:0.45rem 0.75rem; border-radius:var(--radius-sm); border:1px solid #DCE5F2; cursor:pointer; font-weight:600;">
                <input type="radio" name="service_type" value="Repair" checked> Repair / Fix
              </label>
              <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.86rem; background:#F4F7FC; padding:0.45rem 0.75rem; border-radius:var(--radius-sm); border:1px solid #DCE5F2; cursor:pointer; font-weight:600;">
                <input type="radio" name="service_type" value="Servicing"> Deep Servicing
              </label>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Your Odisha Location Hub *</label>
            <select id="appliance-req-location" class="form-select" required>${locOptions}</select>
          </div>

          <div class="form-group">
            <label class="form-label">Your Full Name *</label>
            <input type="text" id="appliance-req-name" class="form-input" value="${savedName}" placeholder="e.g. Ramesh Chandra Das" required>
          </div>

          <div class="form-group">
            <label class="form-label">Phone Number (10 Digits) *</label>
            <input type="tel" id="appliance-req-phone" class="form-input" value="${savedPhone}" placeholder="e.g. 9861012345" pattern="[0-9]{10}" inputmode="numeric" required>
          </div>

          <div class="form-group">
            <label class="form-label">House / Street / Exact Address *</label>
            <input type="text" id="appliance-req-address" class="form-input" placeholder="e.g. Near Market, Ward No 4, Plot 102" required>
          </div>

          <div class="form-group">
            <label class="form-label">Nearest Landmark / GPS Note</label>
            <input type="text" id="appliance-req-landmark" class="form-input" placeholder="e.g. Near Shiv Temple, High School Chhak">
          </div>

          <div class="appliance-slot-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
            <div class="form-group">
              <label class="form-label">Preferred Date</label>
              <select id="appliance-req-date" class="form-select">
                <option value="Today">Today (Express)</option>
                <option value="Tomorrow">Tomorrow</option>
                <option value="Day After">In 2 Days</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Time Slot</label>
              <select id="appliance-req-time" class="form-select">
                <option value="⚡ Express 45-Min">⚡ Express 45-Min</option>
                <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Problem Details (Optional)</label>
            <textarea id="appliance-req-notes" class="form-textarea" placeholder="Briefly describe issue..."></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width:100%; font-weight:800;">
            Confirm Service Request ➔
          </button>
        </form>
      </div>
    `;

    window.kwbUi.openModal(content);
  },

  detectCurrentLocation() {
    if (!navigator.geolocation) {
      window.kwbComponents.showToast('Geolocation is not supported by your phone browser', 'error');
      return;
    }

    const statusEl = document.getElementById('gps-status-indicator');
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.innerHTML = `
        <div style="display:flex; align-items:center; gap:0.5rem; font-size:0.82rem; color:#1D4ED8; padding:0.4rem 0;">
          <span class="gps-pulsing-dot"></span>
          <span>Accessing phone GPS location... Please allow permission.</span>
        </div>
      `;
    }

    const allLocations = window.kwbLocations ? window.kwbLocations.allLocations : [];

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        let nearestLoc = null;
        let minDistance = Infinity;
        allLocations.forEach(loc => {
          if (loc.latitude && loc.longitude) {
            const d = Math.hypot(loc.latitude - latitude, loc.longitude - longitude);
            if (d < minDistance) {
              minDistance = d;
              nearestLoc = loc;
            }
          }
        });
        if (!nearestLoc && allLocations.length > 0) nearestLoc = allLocations[0];

        const locSelect = document.getElementById('appliance-req-location');
        if (locSelect && nearestLoc) locSelect.value = nearestLoc.id;

        const landmarkInput = document.getElementById('appliance-req-landmark');
        if (landmarkInput) {
          landmarkInput.value = `📍 GPS: ${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E (Near ${nearestLoc ? nearestLoc.city_name : 'Local'})`;
        }

        const latInput = document.getElementById('appliance-req-lat');
        const lngInput = document.getElementById('appliance-req-lng');
        const accInput = document.getElementById('appliance-req-acc');
        if (latInput) latInput.value = latitude;
        if (lngInput) lngInput.value = longitude;
        if (accInput) accInput.value = accuracy;

        if (statusEl) {
          statusEl.innerHTML = `
            <div class="gps-success-pill">
              <span>✅ Exact Phone Location Locked (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)</span>
              <span class="badge badge-green">±${Math.round(accuracy)}m</span>
            </div>
          `;
        }

        window.kwbComponents.showToast(`GPS location locked near ${nearestLoc ? nearestLoc.city_name : 'Odisha'}!`, 'success');
      },
      () => {
        if (statusEl) {
          statusEl.innerHTML = `
            <div class="gps-error-pill">
              <span>⚠️ Could not get exact GPS. Please select your location hub below.</span>
            </div>
          `;
        }
        window.kwbComponents.showToast('Please enable location on your phone or choose your hub manually', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  },

  async submitForm(event, serviceName) {
    event.preventDefault();

    const name = document.getElementById('appliance-req-name').value.trim();
    const phone = document.getElementById('appliance-req-phone').value.trim();
    const locationId = document.getElementById('appliance-req-location').value;
    const address = document.getElementById('appliance-req-address').value.trim();
    const landmark = document.getElementById('appliance-req-landmark').value.trim();
    const preferredDate = document.getElementById('appliance-req-date').value;
    const preferredTime = document.getElementById('appliance-req-time').value;
    const notes = document.getElementById('appliance-req-notes').value.trim();

    const lat = document.getElementById('appliance-req-lat').value;
    const lng = document.getElementById('appliance-req-lng').value;
    const acc = document.getElementById('appliance-req-acc').value;
    const serviceType = (document.querySelector('input[name="service_type"]:checked') || {}).value || 'Repair';

    try {
      const res = await window.kwbApi.submitApplianceRequest({
        service_name: `${serviceName} (${serviceType})`,
        customer_name: name,
        customer_phone: phone,
        location_id: locationId,
        address,
        landmark,
        latitude: lat ? parseFloat(lat) : null,
        longitude: lng ? parseFloat(lng) : null,
        gps_accuracy: acc ? parseFloat(acc) : null,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        notes
      });

      if (res.success) {
        window.kwbUi.closeModal();
        window.kwbModals.showSuccessConfirmationModal({
          title: 'Appliance Request Confirmed! 🛠️',
          requestId: res.request_id,
          serviceName: `${serviceName} (${serviceType})`,
          customerName: name,
          phone,
          timeSlot: `${preferredDate} • ${preferredTime}`,
          hasGps: !!lat
        });
      } else {
        window.kwbComponents.showToast(res.message || 'Failed to submit request', 'error');
      }
    } catch (e) {
      window.kwbComponents.showToast('Submission error. Please call our helpline directly.', 'error');
    }
  }
};
