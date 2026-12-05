// Locations Feature Module: 22 Odisha Hubs, Coverage Ribbon & Modal Picker
window.kwbLocations = {
  allLocations: [],

  async load() {
    try {
      const res = await window.kwbApi.getLocations();
      if (res.success && res.data) {
        this.allLocations = res.data;
        this.renderLocationPills();
        this.populateDropdowns();
        this.updateCityDisplay();
      }
    } catch (e) {
      console.error('Failed loading locations:', e);
    }
  },

  renderLocationPills() {
    const ribbonContainer = document.getElementById('coverage-cities-pills');
    if (!ribbonContainer) return;

    ribbonContainer.innerHTML = this.allLocations.map(loc => {
      const isSelected = loc.id === window.kwbState.selectedCity.id;
      return `
        <button class="city-pill-btn ${isSelected ? 'active' : ''}" onclick="kwbLocations.handleCityChange('${loc.id}')">
          <span>📍 ${loc.city_name}</span>
          <span class="eta-indicator">(${loc.average_eta_minutes || 25}m)</span>
        </button>
      `;
    }).join('');
  },

  populateDropdowns() {
    const optionsHtml = this.allLocations.map(loc => `
      <option value="${loc.id}">${loc.city_name} (${loc.city_name_odia || ''})</option>
    `).join('');

    const supportOptionsHtml = this.allLocations.map(loc => `
      <option value="${loc.city_name}">${loc.city_name} (${loc.city_name_odia || ''})</option>
    `).join('');

    const cabLocSelect = document.getElementById('cab-location-select');
    const cabPickup = document.getElementById('cab-pickup-location');
    const cabDrop = document.getElementById('cab-drop-location');
    const packerFrom = document.getElementById('packer-from-location');
    const packerTo = document.getElementById('packer-to-location');
    const packerToSuggestions = document.getElementById('packer-to-suggestions');
    const supportCity = document.getElementById('support-city');

    if (cabLocSelect) {
      cabLocSelect.innerHTML = optionsHtml;
      cabLocSelect.value = window.kwbState.selectedCity.id || 'loc-soro';
    }
    if (cabPickup) {
      cabPickup.innerHTML = optionsHtml;
      cabPickup.value = window.kwbState.selectedCity.id || 'loc-soro';
    }
    if (cabDrop) {
      cabDrop.innerHTML = optionsHtml;
      cabDrop.value = 'loc-bhadrak';
    }
    if (packerFrom) {
      packerFrom.innerHTML = optionsHtml;
      packerFrom.value = window.kwbState.selectedCity.id || 'loc-soro';
    }
    if (packerTo && packerTo.tagName === 'SELECT') {
      packerTo.innerHTML = optionsHtml;
      packerTo.value = 'loc-bhadrak';
    }
    if (packerToSuggestions) {
      packerToSuggestions.innerHTML = this.allLocations.map(loc => `<option value="${loc.city_name}">`).join('');
    }
    if (supportCity) {
      supportCity.innerHTML = supportOptionsHtml;
      supportCity.value = window.kwbState.selectedCity.name || 'Soro';
    }
  },

  handleCityChange(cityId) {
    const loc = this.allLocations.find(l => l.id === cityId);
    if (!loc) return;

    const areas = loc.popular_areas || [];
    const defaultLocality = areas.length > 0 ? `${areas[0]}, ${loc.city_name}` : loc.city_name;
    const defaultPin = (loc.pincodes || [])[0] || '756100';

    window.kwbState.setCity({
      id: loc.id,
      name: loc.city_name,
      nameOdia: loc.city_name_odia,
      locality: defaultLocality,
      pincode: defaultPin,
      eta: loc.average_eta_minutes
    });

    this.renderLocationPills();
    this.updateCityDisplay();
    window.kwbComponents.showToast(`Selected hub: ${loc.city_name} (${loc.city_name_odia || ''})`);
  },

  updateCityDisplay() {
    const city = window.kwbState.selectedCity;
    document.querySelectorAll('.current-city-label').forEach(el => {
      el.textContent = city.name;
    });
    document.querySelectorAll('.checkout-locality-fill').forEach(input => {
      if (input) input.value = city.locality || city.name;
    });
  },

  openLocationModal() {
    const content = `
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Select Your Odisha Hub</h3>
          <div style="font-size:0.82rem; color:var(--primary-dark); font-weight:700;">
            🚚 Fixed ₹15/km transportation charge across all 22 hubs
          </div>
        </div>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="margin-bottom:0.9rem;">
          <input type="text" id="modal-loc-search" class="form-input" placeholder="Search town, area or pincode (e.g. Soro, 756045)..." oninput="kwbLocations.filterModalList(this.value)">
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(135px, 1fr)); gap:0.65rem; max-height:55vh; overflow-y:auto; padding-right:4px;" id="modal-locations-grid">
          ${this.allLocations.map(loc => {
            const searchHay = [loc.city_name, loc.city_name_odia || '', loc.city_name_hindi || '', ...(loc.popular_areas || []), ...(loc.pincodes || [])].join(' ').toLowerCase();
            return `
            <div class="card location-picker-card" style="padding:0.75rem; cursor:pointer; border:${loc.id === window.kwbState.selectedCity.id ? '2px solid var(--navy-primary)' : '1px solid var(--border-subtle)'}; background:${loc.id === window.kwbState.selectedCity.id ? '#EAF2FF' : '#FFFFFF'};" onclick="kwbLocations.handleCityChange('${loc.id}'); kwbUi.closeModal();" data-search="${searchHay.replace(/"/g, '&quot;')}">
              <div style="font-weight:800; font-size:0.92rem; color:var(--navy-primary);">📍 ${loc.city_name}</div>
              <div style="font-size:0.78rem; color:var(--primary-dark); font-family:var(--font-family-odia); margin-top:0.15rem;">${loc.city_name_odia || ''}</div>
              <div style="font-size:0.7rem; color:var(--text-muted); margin-top:0.35rem;">⚡ ~${loc.average_eta_minutes || 25}m arrival</div>
            </div>
          `;
          }).join('')}
        </div>
        <div id="modal-loc-empty" style="display:none; text-align:center; padding:1.25rem; color:var(--text-muted); font-size:0.86rem;">
          No Odisha hub matched your search.
        </div>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  filterModalList(query) {
    const q = (query || '').toLowerCase().trim();
    let visible = 0;
    document.querySelectorAll('#modal-locations-grid .location-picker-card').forEach(card => {
      const hay = card.getAttribute('data-search') || '';
      const match = !q || hay.includes(q);
      card.style.display = match ? 'block' : 'none';
      if (match) visible += 1;
    });
    const emptyEl = document.getElementById('modal-loc-empty');
    if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
  }
};
