// Travel & Cab Service Feature Module: 5 Vehicles, Location Filtering & ₹15/km Fare Calculator
window.kwbCabs = {
  allCabCategories: [],
  selectedCabCategory: 'cab-autorickshaw',
  selectedCabLocation: 'loc-soro',

  mount(containerId = 'cabs-section') {
    const root = document.getElementById(containerId);
    if (!root) return;

    root.innerHTML = `
      <div class="container">
        <div class="feature-hero-banner cabs-banner">
          <img src="/assets/images/banner-cabs.jpg" alt="Travel & Cab Service Odisha" class="feature-hero-bg-img">
          <div class="feature-hero-gradient"></div>
          <div class="feature-hero-overlay">
            <h2 class="feature-banner-title" data-i18n-html="cabs.title">Travel & <span class="yellow">Cab Service</span></h2>
            <div class="yellow-brush-pill" data-i18n="cabs.pill">Book your vehicle • Plan your trip with us</div>
            <p style="font-size:0.88rem; color:var(--navy-primary); font-weight:600; max-width:400px;" data-i18n-html="cabs.desc">
              Affordable and reliable cab service for your upcoming journey across Odisha @ <strong>₹15/km</strong>.
            </p>
            <div class="feature-banner-meta">
              <span>🕒 Safe Ride</span>
              <span>✓ Trusted Service</span>
              <span>₹ Best Rates (₹15/km)</span>
            </div>
          </div>
        </div>

        <div class="cab-section-header-bar">
          <div class="cab-header-left">
            <div class="cab-circle-badge">🚖</div>
            <div>
              <h3 style="font-size:1.3rem; font-weight:900; color:var(--navy-primary);" data-i18n="cabs.availableVehicles">Available Vehicles</h3>
              <div style="font-size:0.82rem; color:var(--text-secondary);">Autorickshaw, 5 seater, 7 seater, 9 seater, Traveller</div>
            </div>
          </div>
          <div class="script-accent-pill">✨ Safe Ride, Happy Journey</div>
        </div>

        <div class="cab-vehicles-showcase-grid" id="cab-categories-container"></div>

        <div class="cab-filter-card" id="cab-location-filter-box">
          <div style="font-weight:800; font-size:0.98rem; color:var(--navy-primary); margin-bottom:0.9rem; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
            <span data-i18n="cabs.filterHeading">📍 Select Location to Filter Available Vehicles (@ ₹15/km)</span>
            <span class="badge badge-green" data-i18n="cabs.instantDispatch">⚡ Instant Dispatch</span>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 0.85rem; margin-bottom: 1rem;">
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">Available Vehicles at Location</label>
              <select id="cab-location-select" class="form-select" onchange="kwbCabs.handleLocationChange(this.value)"></select>
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">Pickup Point</label>
              <select id="cab-pickup-location" class="form-select" onchange="kwbCabs.calculateFare()"></select>
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">Drop Destination</label>
              <select id="cab-drop-location" class="form-select" onchange="kwbCabs.calculateFare()"></select>
            </div>
          </div>

          <div id="cab-fare-estimate-output" style="background: #FFF3DC; border: 1px solid #FDE2B8; border-radius: var(--radius-md); padding: 0.85rem 1rem;"></div>
        </div>

        <div id="cab-vehicles-list"></div>

        <div class="trip-responsibility-strip">
          <div class="trip-pill-badge">Your Trip, Our Responsibility</div>
          <div class="trip-types-row">
            <div class="trip-type-item">
              <div class="trip-type-circle">📍</div>
              <span>Local Trips</span>
            </div>
            <div class="trip-type-item">
              <div class="trip-type-circle">🧳</div>
              <span>Outstation Trips</span>
            </div>
            <div class="trip-type-item">
              <div class="trip-type-circle">🏛️</div>
              <span>Airport Pickup & Drop</span>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async load() {
    try {
      const catRes = await window.kwbApi.getCabCategories();
      if (catRes.success) {
        this.allCabCategories = catRes.data;
        this.renderCategories();
      }
      this.selectedCabLocation = window.kwbState.selectedCity.id || 'loc-soro';
      await this.filterVehicles();
      await this.calculateFare();
    } catch (e) {
      console.warn('Failed loading cab data:', e);
    }
  },

  renderCategories() {
    const container = document.getElementById('cab-categories-container');
    if (!container) return;

    const tints = ['tint-cream', 'tint-blue', 'tint-mint', 'tint-lavender', 'tint-teal'];
    container.innerHTML = this.allCabCategories.map((cat, idx) => {
      const isActive = cat.id === this.selectedCabCategory;
      const tint = tints[idx % tints.length];
      const svg = window.kwbSvgIcons ? window.kwbSvgIcons.getCabSvg(cat.id) : cat.icon;
      const shortSub = cat.id === 'cab-autorickshaw'
        ? 'Local Rides'
        : (cat.id === 'cab-5seater'
          ? '(Sedan / Hatch)'
          : (cat.id === 'cab-7seater'
            ? '(Ertiga / Bolero)'
            : (cat.id === 'cab-9seater' ? '(Cruiser / Maxx)' : '(12/17 Seater)')));

      return `
        <div class="cab-pastel-card ${tint} ${isActive ? 'active' : ''}" onclick="kwbCabs.handleCategoryClick('${cat.id}')" data-cab-id="${cat.id}">
          <div class="cab-vehicle-svg-box">${svg}</div>
          <div>
            <div class="cab-card-name">${cat.name}</div>
            <div class="cab-card-sub">${shortSub} • ₹${cat.rate_per_km}/km</div>
          </div>
          <button type="button" class="cab-book-pill-btn">
            <span>${isActive ? 'Selected ✓' : 'Book Now →'}</span>
          </button>
        </div>
      `;
    }).join('');
  },

  handleCategoryClick(catId) {
    this.selectedCabCategory = catId;
    this.renderCategories();

    const filterSection = document.getElementById('cab-location-filter-box');
    if (filterSection) {
      filterSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    this.filterVehicles();
    this.calculateFare();
  },

  filterBySearch(query) {
    const q = (query || '').trim().toLowerCase();
    const catContainer = document.getElementById('cab-categories-container');
    let visibleCats = 0;

    if (catContainer) {
      catContainer.querySelectorAll('.cab-pastel-card').forEach((card) => {
        const text = card.textContent || '';
        const isAuto = card.getAttribute('data-cab-id') === 'cab-autorickshaw';
        const extra = isAuto ? 'auto rickshaw three wheeler local' : 'car taxi vehicle gadi airport outstation rental tour';
        const match = !q || (window.kwbSearch ? window.kwbSearch.matches(q, text, extra) : text.toLowerCase().includes(q));
        card.style.display = match ? 'flex' : 'none';
        if (match) visibleCats += 1;
      });
    }

    const list = document.getElementById('cab-vehicles-list');
    if (list) {
      let visibleVehicles = 0;
      list.querySelectorAll('.cab-vehicle-card').forEach((card) => {
        const text = card.textContent || '';
        const match = !q || (window.kwbSearch ? window.kwbSearch.matches(q, text, 'car cab taxi vehicle ride') : text.toLowerCase().includes(q));
        card.style.display = match ? 'flex' : 'none';
        if (match) visibleVehicles += 1;
      });

      let emptyEl = document.getElementById('cabs-search-empty');
      if (q && visibleCats === 0 && visibleVehicles === 0) {
        if (!emptyEl) {
          emptyEl = document.createElement('div');
          emptyEl.id = 'cabs-search-empty';
          emptyEl.style.cssText = 'text-align:center; padding:1.5rem; background:#FFFFFF; border:1px dashed var(--border-subtle); border-radius:var(--radius-lg); margin-bottom:1rem;';
          list.prepend(emptyEl);
        }
        emptyEl.innerHTML = `
          <div style="font-weight:800; color:var(--navy-primary);">No matching cabs or drivers found</div>
          <button type="button" class="btn btn-outline btn-sm btn-pill" style="margin-top:0.65rem;" onclick="kwbApp.clearSearch()">Clear Search</button>
        `;
        emptyEl.style.display = 'block';
      } else if (emptyEl) {
        emptyEl.style.display = 'none';
      }
    }
  },

  handleLocationChange(locId) {
    this.selectedCabLocation = locId;
    this.filterVehicles();
    this.calculateFare();
  },

  async filterVehicles() {
    const container = document.getElementById('cab-vehicles-list');
    if (!container) return;

    const locId = this.selectedCabLocation || 'loc-soro';
    const catId = this.selectedCabCategory || 'cab-autorickshaw';

    try {
      const res = await window.kwbApi.getCabVehicles(locId, catId);
      if (res.success && res.data && res.data.length > 0) {
        container.innerHTML = res.data.map(veh => this.renderVehicleCard(veh)).join('');
      } else {
        container.innerHTML = `
          <div style="text-align:center; padding:1.75rem; background:#FFFFFF; border-radius:var(--radius-lg); border:1px dashed var(--border-subtle);">
            <div style="font-size:2rem; margin-bottom:0.4rem;">🚖</div>
            <h4>Express Cab Dispatch Ready</h4>
            <p style="color:var(--text-muted); font-size:0.86rem; margin-top:0.25rem;">
              Vehicles ready for immediate dispatch @ <strong>₹15/km</strong>. Call our desk for instant pickup.
            </p>
            <div style="margin-top:0.85rem;">
              <a href="tel:+917008982174" class="btn btn-primary btn-sm btn-pill">📞 Call Dispatch: +91 70089 82174</a>
            </div>
          </div>
        `;
      }
    } catch (e) {
      console.warn('Error filtering cabs:', e);
    }
  },

  renderVehicleCard(veh) {
    const svg = window.kwbSvgIcons ? window.kwbSvgIcons.getCabSvg(veh.category_id) : '🚖';
    return `
      <div class="cab-vehicle-card">
        <div style="display:flex; align-items:center; gap:1rem;">
          <div style="background:#EAF2FF; width:64px; height:54px; border-radius:var(--radius-md); display:flex; align-items:center; justify-content:center;">
            ${svg}
          </div>
          <div>
            <div style="font-weight:800; font-size:1rem; color:var(--navy-primary);">${veh.vehicle_model}</div>
            <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.15rem;">
              <span>🔢 <strong>${veh.vehicle_number}</strong></span> • 
              <span>📍 Hub: <strong>${veh.location_name}</strong></span>
            </div>
            <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.15rem;">
              👤 ${veh.driver_name} (⭐ ${veh.driver_rating}) • 🪑 ${veh.seating_capacity} Seats
            </div>
          </div>
        </div>

        <div class="cab-vehicle-price-col" style="text-align:right;">
          <div style="font-size:0.75rem; color:var(--primary-dark); font-weight:800;">Transportation Charge</div>
          <div style="font-size:1.15rem; font-weight:900; color:var(--navy-primary);">₹${veh.rate_per_km} / km</div>
          <div class="flex gap-2 flex-wrap" style="margin-top:0.45rem;">
            <a href="tel:${veh.driver_phone.replace(/\s+/g, '')}" class="btn btn-outline btn-sm btn-pill">
              📞 Call Driver
            </a>
            <button class="btn btn-primary btn-sm btn-pill" onclick="kwbCabs.bookVehicle('${veh.id}', '${veh.vehicle_model}')">
              Book Cab ➔
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async calculateFare() {
    const pickupSelect = document.getElementById('cab-pickup-location');
    const dropSelect = document.getElementById('cab-drop-location');
    const fareOutput = document.getElementById('cab-fare-estimate-output');

    if (!pickupSelect || !dropSelect || !fareOutput) return;

    const pickupId = pickupSelect.value;
    const dropId = dropSelect.value;
    if (!pickupId) return;

    try {
      const res = await window.kwbApi.calculateCabFare(pickupId, dropId, this.selectedCabCategory);
      if (res.success && res.data) {
        const d = res.data;
        fareOutput.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <div style="font-size:0.85rem; color:var(--navy-primary);">
                🛣️ Route: <strong>${d.pickup_location}</strong> ➔ <strong>${d.drop_location}</strong> (~${d.distance_km} km)
              </div>
              <div style="font-size:0.76rem; color:var(--text-secondary); margin-top:0.2rem;">
                Rate: ₹${d.rate_per_km}/km • Base fare: ₹${d.base_fare} • ${d.vehicle_type} (${d.seating_capacity} Seats)
              </div>
            </div>
            <div>
              <span style="font-size:0.78rem; color:var(--primary-dark); font-weight:700;">Estimated Fare:</span>
              <span style="font-size:1.3rem; font-weight:900; color:var(--navy-primary); margin-left:0.35rem;">₹${d.estimated_total_fare}</span>
            </div>
          </div>
        `;
      }
    } catch (e) {
      console.warn('Fare calculation failed:', e);
    }
  },

  bookVehicle(vehId, modelName) {
    const savedName = localStorage.getItem('kwb_user_name') || '';
    const savedPhone = localStorage.getItem('kwb_user_phone') || '';

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">Book Cab: ${modelName}</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="background:#FFF3DC; border:1px solid #FDE2B8; padding:0.85rem; border-radius:var(--radius-md); margin-bottom:1rem; font-size:0.86rem; color:var(--navy-primary);">
          🚖 Fixed Transparent Rate: <strong>₹15/km</strong> • Pay directly to verified driver after trip.
        </div>
        <div class="form-group">
          <label class="form-label">Your Name *</label>
          <input type="text" id="cab-book-name" class="form-input" value="${savedName}" placeholder="Your full name" required>
        </div>
        <div class="form-group">
          <label class="form-label">Phone Number *</label>
          <input type="tel" id="cab-book-phone" class="form-input" value="${savedPhone}" placeholder="10-digit mobile number" inputmode="numeric" required>
        </div>
        <div class="form-group">
          <label class="form-label">Pickup Point / Landmark</label>
          <input type="text" id="cab-book-pickup" class="form-input" placeholder="e.g. Soro Market Chhak, Railway Gate">
        </div>
        <button class="btn btn-primary btn-lg" style="width:100%; font-weight:800;" onclick="kwbCabs.confirmBooking('${modelName}')">
          Confirm Cab Dispatch ➔
        </button>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  confirmBooking(modelName) {
    const name = (document.getElementById('cab-book-name') || {}).value;
    const phone = (document.getElementById('cab-book-phone') || {}).value;
    if (!name || !phone) {
      window.kwbComponents.showToast('Please provide your name and phone number', 'error');
      return;
    }
    window.kwbUi.closeModal();
    window.kwbModals.showSuccessConfirmationModal({
      title: 'Cab Dispatch Confirmed! 🚖',
      requestId: 'CAB-' + Math.floor(100000 + Math.random() * 900000),
      serviceName: modelName,
      customerName: name,
      phone,
      timeSlot: 'Driver arriving in 15–20 mins (@ ₹15/km)',
      hasGps: false
    });
  }
};
