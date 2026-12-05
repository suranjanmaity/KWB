// Packers & Movers Feature Module: From/To Route, 38-Item Selector, Qty Steppers & ₹15/km Quote
window.kwbPackers = {
  allPackerItems: [],
  selectedItems: [],
  lastQuote: null,
  quoteTimer: null,

  mount(containerId = 'packers-section') {
    const root = document.getElementById(containerId);
    if (!root) return;

    root.innerHTML = `
      <div class="container">
        <div class="feature-hero-banner movers-banner">
          <img src="/assets/images/banner-movers.jpg" alt="Parker & Movers Service" class="feature-hero-bg-img">
          <div class="feature-hero-gradient"></div>
          <div class="feature-hero-overlay">
            <h2 class="feature-banner-title" data-i18n-html="packers.title">Parker & <span class="yellow">Movers Service</span></h2>
            <p style="font-size:0.88rem; color:var(--navy-primary); font-weight:600; max-width:440px;" data-i18n-html="packers.desc">
              Secure Packing and safe shifting your home appliances, furnitures and households from one place to another across Odisha @ <strong>₹15/km</strong>.
            </p>
          </div>
        </div>

        <div class="movers-features-grid">
          <div class="mover-feature-card tint-blue">
            <div style="font-size:2.2rem;">📦</div>
            <div class="mover-feature-title" data-i18n="packers.safePacking">Safe Packing</div>
            <div class="mover-feature-sub">Multi-layer bubble & carton safety</div>
          </div>
          <div class="mover-feature-card tint-cream">
            <div style="font-size:2.2rem;">🚚</div>
            <div class="mover-feature-title" data-i18n="packers.secureTransport">Secure Transport</div>
            <div class="mover-feature-sub">Transparent ₹15/km transit</div>
          </div>
          <div class="mover-feature-card tint-mint">
            <div style="font-size:2.2rem;">👷</div>
            <div class="mover-feature-title" data-i18n="packers.expertMovers">Expert Movers</div>
            <div class="mover-feature-sub">Trained & verified loading team</div>
          </div>
          <div class="mover-feature-card tint-lavender">
            <div style="font-size:2.2rem;">🛋️</div>
            <div class="mover-feature-title" data-i18n="packers.allItems">All Household Items</div>
            <div class="mover-feature-sub">38+ appliances & furniture items</div>
          </div>
        </div>

        <div class="packer-shifting-box">
          <div style="font-weight:800; font-size:1.05rem; margin-bottom:0.9rem; color:var(--navy-primary);">
            📍 1. Select From & To Location for Moving:
          </div>

          <div class="location-route-inputs">
            <div class="packer-endpoint-card">
              <div class="form-group" style="margin-bottom:0.65rem;">
                <label class="form-label">Pickup Hub / City (FROM) *</label>
                <select id="packer-from-location" class="form-select" onchange="kwbPackers.handleFromHubChange()"></select>
              </div>
              <div class="packer-endpoint-subgrid">
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label">Pickup Pincode *</label>
                  <input type="text" id="packer-from-pincode" class="form-input" maxlength="6" inputmode="numeric" placeholder="e.g. 756045" oninput="kwbPackers.sanitizePincodeInput(this); kwbPackers.scheduleQuote()" onchange="kwbPackers.calculateQuote()">
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label">Locality / Area</label>
                  <input type="text" id="packer-from-area" class="form-input" placeholder="e.g. Uttareswar, Station Rd" oninput="kwbPackers.scheduleQuote()" onchange="kwbPackers.calculateQuote()">
                </div>
              </div>
            </div>
            <div class="route-arrow-badge">➔</div>
            <div class="packer-endpoint-card">
              <div class="form-group" style="margin-bottom:0.65rem;">
                <label class="form-label">Destination City / Town (TO) *</label>
                <input type="text" id="packer-to-location" class="form-input" placeholder="e.g. Bhubaneswar, Cuttack, Pune" oninput="kwbPackers.scheduleQuote()" onchange="kwbPackers.calculateQuote()">
              </div>
              <div class="packer-endpoint-subgrid">
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label">Destination Pincode *</label>
                  <input type="text" id="packer-to-pincode" class="form-input" maxlength="6" inputmode="numeric" placeholder="e.g. 751024" oninput="kwbPackers.sanitizePincodeInput(this); kwbPackers.scheduleQuote()" onchange="kwbPackers.calculateQuote()">
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label">Locality / Area</label>
                  <input type="text" id="packer-to-area" class="form-input" placeholder="e.g. Patia, Khandagiri" oninput="kwbPackers.scheduleQuote()" onchange="kwbPackers.calculateQuote()">
                </div>
              </div>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem; flex-wrap:wrap; gap:0.5rem;">
            <div style="font-weight:800; font-size:1.05rem; color:var(--navy-primary);">
              📦 2. Select Items from Dropdown List with Quantity:
            </div>
            <span class="badge badge-amber" id="packer-total-count-badge">0 Items</span>
          </div>

          <div style="margin-bottom:0.65rem;">
            <select id="packer-items-select" class="form-select" onchange="kwbPackers.handleItemSelect(this.value)"></select>
          </div>
          <div id="packer-search-chips" style="display:none; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.85rem;"></div>

          <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:0.75rem;">
            ⚡ Quick Add:
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-1')" style="margin:2px;">🧊 Fridge</button>
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-11')" style="margin:2px;">🛏️ Bed</button>
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-17')" style="margin:2px;">🗄️ godrej</button>
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-22')" style="margin:2px;">📺 Tv</button>
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-26')" style="margin:2px;">🛋️ sofa</button>
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-33')" style="margin:2px;">🧺 Washing machine</button>
            <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('item-35')" style="margin:2px;">🛵 vehicles</button>
          </div>

          <div style="border:1px solid #DCE5F2; border-radius:var(--radius-md); overflow-x:auto; -webkit-overflow-scrolling:touch;">
            <table class="packer-selected-table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th style="text-align:right;">Remove</th>
                </tr>
              </thead>
              <tbody id="packer-selected-items-tbody"></tbody>
            </table>
            <div id="packer-empty-notice" style="text-align:center; padding:1.5rem; color:var(--text-muted); font-size:0.88rem;">
              🧺 Choose items from the dropdown above to calculate exact vehicle & moving quote.
            </div>
          </div>

          <div class="packer-quote-card" id="packer-quote-output">
            <div style="font-size:0.88rem; opacity:0.85;">Calculating shifting estimate...</div>
          </div>
        </div>

        <div class="trust-strip-card">
          <div class="trust-strip-item">
            <div class="trust-strip-icon">🛡️</div>
            <div class="trust-strip-label">Safe & Secure Handling</div>
          </div>
          <div class="trust-strip-item">
            <div class="trust-strip-icon">🕒</div>
            <div class="trust-strip-label">On-Time Delivery</div>
          </div>
          <div class="trust-strip-item">
            <div class="trust-strip-icon">₹</div>
            <div class="trust-strip-label">Affordable Pricing</div>
          </div>
          <div class="trust-strip-item">
            <div class="trust-strip-icon">🎧</div>
            <div class="trust-strip-label">Dedicated Support</div>
          </div>
        </div>
      </div>
    `;
  },

  async load() {
    try {
      this.syncFromLocationDefaults();
      const res = await window.kwbApi.getPackerItems();
      if (res.success && res.data) {
        this.allPackerItems = res.data;
        this.populateDropdown();
        this.renderSelectedTable();
        await this.calculateQuote();
      }
    } catch (e) {
      console.warn('Error loading packer items:', e);
    }
  },

  sanitizePincodeInput(inputEl) {
    if (!inputEl) return;
    inputEl.value = String(inputEl.value || '').replace(/\D/g, '').slice(0, 6);
  },

  syncFromLocationDefaults(forceOverwrite = false) {
    const fromSelect = document.getElementById('packer-from-location');
    const fromPinInput = document.getElementById('packer-from-pincode');
    if (!fromSelect || !fromPinInput) return;

    const fromId = fromSelect.value || 'loc-soro';
    const locations = (window.kwbLocations && window.kwbLocations.allLocations) || [];
    const loc = locations.find(l => l.id === fromId);
    const defaultPin = loc && Array.isArray(loc.pincodes) && loc.pincodes.length ? String(loc.pincodes[0]) : '';
    if (defaultPin && (forceOverwrite || !fromPinInput.value.trim())) {
      fromPinInput.value = defaultPin;
    }
  },

  handleFromHubChange() {
    this.syncFromLocationDefaults(true);
    this.calculateQuote();
  },

  populateDropdown(filterQuery = '') {
    const selectEl = document.getElementById('packer-items-select');
    if (!selectEl) return;

    const q = (filterQuery || '').trim().toLowerCase();
    const list = q
      ? this.allPackerItems.filter((it) => window.kwbSearch
        ? window.kwbSearch.matches(q, it.name, `${it.name_odia || ''} ${it.category}`)
        : `${it.name} ${it.name_odia || ''} ${it.category}`.toLowerCase().includes(q))
      : this.allPackerItems;

    selectEl.innerHTML = `
      <option value="">${q ? `🔍 ${list.length} matching items for "${filterQuery}"` : '➕ Choose an item from the 38-item moving list...'}</option>
      ${list.map(it => `
        <option value="${it.id}">
          ${it.icon || '📦'} ${it.name} (${it.name_odia || ''}) - [${it.category}]
        </option>
      `).join('')}
    `;
  },

  filterBySearch(query) {
    const q = (query || '').trim().toLowerCase();
    this.populateDropdown(q);

    const chipsBox = document.getElementById('packer-search-chips');
    if (!chipsBox) return;
    if (!q) {
      chipsBox.style.display = 'none';
      chipsBox.innerHTML = '';
      return;
    }

    const matches = this.allPackerItems.filter((it) => window.kwbSearch
      ? window.kwbSearch.matches(q, it.name, `${it.name_odia || ''} ${it.category}`)
      : `${it.name} ${it.name_odia || ''} ${it.category}`.toLowerCase().includes(q));
    chipsBox.style.display = 'flex';
    if (matches.length === 0) {
      chipsBox.innerHTML = `<span style="font-size:0.82rem; color:var(--text-muted);">No moving items match "${q}". <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbApp.clearSearch()">Clear</button></span>`;
      return;
    }
    chipsBox.innerHTML = matches.slice(0, 12).map((it) => `
      <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbPackers.handleItemSelect('${it.id}')">
        + ${it.icon || '📦'} ${it.name}
      </button>
    `).join('');
  },

  handleItemSelect(itemId) {
    if (!itemId) return;
    const item = this.allPackerItems.find(i => i.id === itemId);
    if (!item) return;

    const existing = this.selectedItems.find(i => i.id === itemId);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.selectedItems.push({ ...item, quantity: 1 });
    }

    const selectEl = document.getElementById('packer-items-select');
    if (selectEl) selectEl.value = '';

    this.renderSelectedTable();
    this.calculateQuote();
    window.kwbComponents.showToast(`Added '${item.name}' to shifting list`);
  },

  updateItemQty(itemId, delta) {
    const idx = this.selectedItems.findIndex(i => i.id === itemId);
    if (idx !== -1) {
      this.selectedItems[idx].quantity += delta;
      if (this.selectedItems[idx].quantity <= 0) {
        this.selectedItems.splice(idx, 1);
      }
    }
    this.renderSelectedTable();
    this.calculateQuote();
  },

  removeItem(itemId) {
    this.selectedItems = this.selectedItems.filter(i => i.id !== itemId);
    this.renderSelectedTable();
    this.calculateQuote();
  },

  renderSelectedTable() {
    const tbody = document.getElementById('packer-selected-items-tbody');
    const emptyNotice = document.getElementById('packer-empty-notice');
    const countBadge = document.getElementById('packer-total-count-badge');

    if (!tbody) return;

    const totalCount = this.selectedItems.reduce((sum, i) => sum + i.quantity, 0);
    if (countBadge) countBadge.textContent = `${totalCount} Items`;

    if (this.selectedItems.length === 0) {
      tbody.innerHTML = '';
      if (emptyNotice) emptyNotice.style.display = 'block';
      return;
    }

    if (emptyNotice) emptyNotice.style.display = 'none';

    tbody.innerHTML = this.selectedItems.map(it => `
      <tr>
        <td style="font-weight:700; color:var(--navy-primary);">
          <span>${it.icon || '📦'}</span>
          <span>${it.name}</span>
          <div style="font-size:0.74rem; color:var(--text-muted); font-family:var(--font-family-odia);">${it.name_odia || ''}</div>
        </td>
        <td><span class="badge badge-amber" style="font-size:0.7rem;">${it.category}</span></td>
        <td>
          <div class="qty-stepper">
            <button class="qty-btn" onclick="kwbPackers.updateItemQty('${it.id}', -1)">−</button>
            <span class="qty-value">${it.quantity}</span>
            <button class="qty-btn" onclick="kwbPackers.updateItemQty('${it.id}', 1)">+</button>
          </div>
        </td>
        <td style="text-align:right;">
          <button class="btn btn-sm" onclick="kwbPackers.removeItem('${it.id}')" style="color:#EF4444; padding:0.2rem 0.5rem;">✕</button>
        </td>
      </tr>
    `).join('');
  },

  scheduleQuote() {
    if (this.quoteTimer) clearTimeout(this.quoteTimer);
    this.quoteTimer = setTimeout(() => this.calculateQuote(), 250);
  },

  escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  },

  formatEndpointLabel(city, pincode, area) {
    const parts = [];
    if (area) parts.push(area);
    if (city) parts.push(city);
    const base = parts.join(', ');
    if (base && pincode) return `${base} - ${pincode}`;
    return base || pincode || '';
  },

  buildLocalQuoteFallback(fromId, fromSelect, toLocation, routeDetails = {}) {
    let totalItemsCount = 0;
    let totalVolumeCft = 0;
    for (const it of this.selectedItems) {
      const qty = parseInt(it.quantity, 10) || 1;
      if (qty > 0) {
        totalItemsCount += qty;
        totalVolumeCft += (it.volume_cft || 5) * qty;
      }
    }

    let recommendedVehicle = 'Tata Ace (Chota Hathi)';
    let baseHandlingFee = 600;
    if (totalVolumeCft > 400) {
      recommendedVehicle = '17ft Eicher Heavy Truck';
      baseHandlingFee = 1800;
    } else if (totalVolumeCft > 220) {
      recommendedVehicle = '14ft Canter Truck';
      baseHandlingFee = 1400;
    } else if (totalVolumeCft > 100) {
      recommendedVehicle = '8ft Bolero Pickup Maxi';
      baseHandlingFee = 900;
    }

    const locations = (window.kwbLocations && window.kwbLocations.allLocations) || [];
    const fromLoc = locations.find(l => l.id === fromId);
    const selectedOpt = fromSelect && fromSelect.selectedOptions ? fromSelect.selectedOptions[0] : null;
    const fromName = (fromLoc && fromLoc.city_name)
      || (selectedOpt ? selectedOpt.textContent.replace(/\s*\(.*?\)\s*$/, '').trim() : '')
      || 'Soro';
    const defaultFromPin = fromLoc && Array.isArray(fromLoc.pincodes) && fromLoc.pincodes.length ? String(fromLoc.pincodes[0]) : '';

    return {
      from_location: fromName,
      from_pincode: routeDetails.from_pincode || defaultFromPin || null,
      from_area: routeDetails.from_area || null,
      to_location: toLocation || null,
      to_pincode: routeDetails.to_pincode || null,
      to_area: routeDetails.to_area || null,
      distance_km: null,
      rate_per_km: 15,
      transit_cost_pending: true,
      base_handling_fee: baseHandlingFee,
      estimate_breakdown: 'Packing + Loading + Unloading',
      total_estimate: baseHandlingFee,
      total_items_count: totalItemsCount,
      total_volume_cft: totalVolumeCft,
      recommended_vehicle: recommendedVehicle
    };
  },

  renderQuoteCard(quoteContainer, d) {
    this.lastQuote = d;
    const fromLabel = this.formatEndpointLabel(d.from_location, d.from_pincode, d.from_area) || d.from_location || 'Soro';
    const toText = this.formatEndpointLabel(d.to_location, d.to_pincode, d.to_area);
    const destLabel = toText ? this.escapeHtml(toText) : 'Enter destination & pincode above';
    quoteContainer.innerHTML = `
      <div class="packer-quote-grid">
        <div class="packer-quote-stat">
          <div class="packer-quote-label">Moving Route</div>
          <div class="packer-quote-route">
            📍 ${this.escapeHtml(fromLabel)} ➔ ${destLabel}
          </div>
          <div class="packer-quote-sub">
            ${d.distance_km ? `Approx. hub distance: ~${d.distance_km} km` : 'Precise pickup & drop with pincode'}
          </div>
        </div>
        <div class="packer-quote-stat">
          <div class="packer-quote-label">Transit Cost (₹15/km)</div>
          <div class="packer-quote-highlight" style="color:#FDE68A;">After Verification</div>
          <div class="packer-quote-sub">Decided via visit or video call</div>
        </div>
        <div class="packer-quote-stat">
          <div class="packer-quote-label">Recommended Vehicle</div>
          <div class="packer-quote-highlight" style="color:#34D399;">🚚 ${this.escapeHtml(d.recommended_vehicle)}</div>
          <div class="packer-quote-sub">${d.total_items_count} items (~${d.total_volume_cft} CFT)</div>
        </div>
        <div class="packer-quote-stat">
          <div class="packer-quote-label">Estimated Quote</div>
          <div class="packer-quote-total">₹${d.total_estimate}</div>
          <div class="packer-quote-breakdown">Packing + Loading + Unloading</div>
        </div>
      </div>
      <div class="packer-quote-notice">
        ℹ️ Transit cost will be finalized after verification by a <strong>Kaam Wale Bhaiya</strong> employee via doorstep visit or video call.
      </div>
      <div class="packer-quote-actions">
        <button type="button" class="btn btn-amber btn-lg" onclick="kwbPackers.openBookingModal()">
          Confirm Shifting Request ➔
        </button>
      </div>
    `;
  },

  async calculateQuote() {
    const fromSelect = document.getElementById('packer-from-location');
    const fromPinInput = document.getElementById('packer-from-pincode');
    const fromAreaInput = document.getElementById('packer-from-area');
    const toInput = document.getElementById('packer-to-location');
    const toPinInput = document.getElementById('packer-to-pincode');
    const toAreaInput = document.getElementById('packer-to-area');
    const quoteContainer = document.getElementById('packer-quote-output');

    if (!fromSelect || !toInput || !quoteContainer) return;

    const fromId = fromSelect.value || 'loc-soro';
    const toLocation = (toInput.value || '').trim();
    const routeDetails = {
      from_pincode: fromPinInput ? fromPinInput.value.trim() : '',
      from_area: fromAreaInput ? fromAreaInput.value.trim() : '',
      to_pincode: toPinInput ? toPinInput.value.trim() : '',
      to_area: toAreaInput ? toAreaInput.value.trim() : ''
    };

    try {
      const res = await window.kwbApi.calculatePackerEstimate(fromId, toLocation, this.selectedItems, routeDetails);
      if (res && res.success && res.data) {
        this.renderQuoteCard(quoteContainer, res.data);
        return;
      }
      console.warn('Packer quote API returned non-success, using local calculation:', res && res.message);
    } catch (e) {
      console.warn('Packer quote error, using local calculation:', e);
    }

    const fallback = this.buildLocalQuoteFallback(fromId, fromSelect, toLocation, routeDetails);
    this.renderQuoteCard(quoteContainer, fallback);
  },

  openBookingModal() {
    const fromPinInput = document.getElementById('packer-from-pincode');
    const fromAreaInput = document.getElementById('packer-from-area');
    const toInput = document.getElementById('packer-to-location');
    const toPinInput = document.getElementById('packer-to-pincode');
    const toAreaInput = document.getElementById('packer-to-area');

    const fromPin = fromPinInput ? fromPinInput.value.trim() : '';
    const fromArea = fromAreaInput ? fromAreaInput.value.trim() : '';
    const typedTo = toInput ? toInput.value.trim() : '';
    const toPin = toPinInput ? toPinInput.value.trim() : '';
    const toArea = toAreaInput ? toAreaInput.value.trim() : '';

    if (fromPin && !/^\d{6}$/.test(fromPin)) {
      window.kwbComponents.showToast('Please enter a valid 6-digit pickup (FROM) pincode', 'error');
      if (fromPinInput) fromPinInput.focus();
      return;
    }

    const d = this.lastQuote || { from_location: 'Soro', total_estimate: 600, recommended_vehicle: 'Tata Ace (Chota Hathi)' };
    const toLocCity = typedTo || d.to_location || '';

    if (!toLocCity) {
      window.kwbComponents.showToast('Please enter your destination (TO) city or location first', 'error');
      if (toInput) toInput.focus();
      return;
    }

    if (!/^\d{6}$/.test(toPin)) {
      window.kwbComponents.showToast('Please enter a valid 6-digit destination (TO) pincode', 'error');
      if (toPinInput) toPinInput.focus();
      return;
    }

    const fromLoc = this.formatEndpointLabel(d.from_location || 'Soro', fromPin || d.from_pincode, fromArea || d.from_area);
    const toLoc = this.formatEndpointLabel(toLocCity, toPin, toArea || d.to_area);
    const estimate = d.total_estimate || 600;
    const vehicle = d.recommended_vehicle || 'Tata Ace (Chota Hathi)';

    const savedName = localStorage.getItem('kwb_user_name') || '';
    const savedPhone = localStorage.getItem('kwb_user_phone') || '';

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">Book Packers & Movers</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="background:#FFF3DC; border:1px solid #FDE2B8; padding:0.85rem; border-radius:var(--radius-md); margin-bottom:1rem; font-size:0.86rem; color:var(--navy-primary);">
          🚚 Route: <strong>${this.escapeHtml(fromLoc)} ➔ ${this.escapeHtml(toLoc)}</strong> • Vehicle: <strong>${this.escapeHtml(vehicle)}</strong><br>
          💰 Estimated Handling: <strong>₹${estimate}</strong> (Packing + Loading + Unloading)<br>
          📹 <span style="font-size:0.8rem;">Transit cost decided after verification via visit or video call.</span>
        </div>
        <div class="form-group">
          <label class="form-label">Your Full Name *</label>
          <input type="text" id="packer-book-name" class="form-input" value="${this.escapeHtml(savedName)}" placeholder="e.g. Priyabrata Mohanty" required>
        </div>
        <div class="form-group">
          <label class="form-label">Mobile Number * (10 Digits)</label>
          <input type="tel" id="packer-book-phone" class="form-input" value="${this.escapeHtml(savedPhone)}" placeholder="e.g. 9861012345" inputmode="numeric" required>
        </div>
        <div class="form-group">
          <label class="form-label">Preferred Moving Date</label>
          <input type="date" id="packer-book-date" class="form-input" value="${new Date().toISOString().split('T')[0]}">
        </div>
        <div class="form-group">
          <label class="form-label">Pickup & Delivery House/Flat Details</label>
          <textarea id="packer-book-address" class="form-textarea" placeholder="House/Flat no., floor, lift availability, near landmark..."></textarea>
        </div>
        <button type="button" class="btn btn-primary btn-lg" style="width:100%;" onclick="kwbPackers.confirmBooking()">
          Confirm Shifting Request ➔
        </button>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  confirmBooking() {
    const name = (document.getElementById('packer-book-name') || {}).value;
    const phone = (document.getElementById('packer-book-phone') || {}).value;
    if (!name || !phone) {
      window.kwbComponents.showToast('Please enter your name and phone number', 'error');
      return;
    }
    const fromPinInput = document.getElementById('packer-from-pincode');
    const fromAreaInput = document.getElementById('packer-from-area');
    const toInput = document.getElementById('packer-to-location');
    const toPinInput = document.getElementById('packer-to-pincode');
    const toAreaInput = document.getElementById('packer-to-area');
    const d = this.lastQuote || { from_location: 'Soro', total_estimate: 600 };
    const fromLoc = this.formatEndpointLabel(
      d.from_location || 'Soro',
      (fromPinInput && fromPinInput.value.trim()) || d.from_pincode,
      (fromAreaInput && fromAreaInput.value.trim()) || d.from_area
    );
    const toLoc = this.formatEndpointLabel(
      (toInput && toInput.value.trim()) || d.to_location || 'Destination',
      (toPinInput && toPinInput.value.trim()) || d.to_pincode,
      (toAreaInput && toAreaInput.value.trim()) || d.to_area
    );
    const estimate = d.total_estimate || 600;

    window.kwbUi.closeModal();
    window.kwbModals.showSuccessConfirmationModal({
      title: 'Packers & Movers Booked! 📦',
      requestId: 'SHF-' + Math.floor(100000 + Math.random() * 900000),
      serviceName: `Shifting: ${fromLoc} to ${toLoc}`,
      customerName: name,
      phone,
      timeSlot: `Packing + Loading + Unloading (~₹${estimate}) • Transit verified by visit/video call`,
      hasGps: false
    });
  }
};
