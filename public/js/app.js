// Main Customer Portal App Initialization
const app = {
  allLocations: [],
  allCategories: [],
  allServices: [],

  async init() {
    this.bindGlobalEvents();
    this.updateCartBadge();
    this.updateCityDisplay();

    await this.loadInitialData();

    // Listen to reactive state changes
    window.kwbState.on('cartUpdated', () => {
      this.updateCartBadge();
      this.reRenderServiceQuantities();
    });

    window.kwbState.on('cityUpdated', () => {
      this.updateCityDisplay();
      this.filterServices();
    });
  },

  async loadInitialData() {
    try {
      // 1. Locations
      const locRes = await window.kwbApi.getLocations();
      if (locRes.success) {
        this.allLocations = locRes.data;
        this.renderLocationPills();
      }

      // 2. Categories
      const catRes = await window.kwbApi.getCategories();
      if (catRes.success) {
        this.allCategories = catRes.data;
        this.renderCategories();
      }

      // 3. Services
      const srvRes = await window.kwbApi.getServices();
      if (srvRes.success) {
        this.allServices = srvRes.data;
        window.kwbCachedServices = srvRes.data;
        this.renderServices(this.allServices);
      }

      // 4. Testimonials
      this.loadTestimonials();

      // 5. Bhaiyas
      this.loadFeaturedBhaiyas();
    } catch (e) {
      console.error('Initial data loading failed:', e);
    }
  },

  renderLocationPills() {
    const ribbonContainer = document.getElementById('coverage-cities-pills');
    const selectHero = document.getElementById('hero-city-select');

    if (ribbonContainer) {
      ribbonContainer.innerHTML = this.allLocations.map(loc => {
        const isSelected = loc.id === window.kwbState.selectedCity.id;
        return `
          <button class="city-pill-btn ${isSelected ? 'active' : ''}" onclick="kwbApp.handleCityChange('${loc.id}')">
            <span>📍 ${loc.city_name}</span>
            <span class="eta-indicator">(${loc.average_eta_minutes}m)</span>
          </button>
        `;
      }).join('');
    }

    if (selectHero) {
      selectHero.innerHTML = this.allLocations.map(loc => `
        <option value="${loc.id}" ${loc.id === window.kwbState.selectedCity.id ? 'selected' : ''}>
          ${loc.city_name} (${loc.city_name_odia})
        </option>
      `).join('');
    }
  },

  renderCategories() {
    const grid = document.getElementById('category-grid-container');
    if (!grid) return;

    grid.innerHTML = this.allCategories.map(cat => {
      const isActive = window.kwbState.activeCategory === cat.id;
      return window.kwbComponents.renderCategoryCard(cat, isActive);
    }).join('');

    // Attach click handlers
    grid.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', () => {
        const catId = card.getAttribute('data-category-id');
        this.handleCategoryClick(catId);
      });
    });
  },

  handleCategoryClick(catId) {
    if (window.kwbState.activeCategory === catId) {
      window.kwbState.activeCategory = 'all'; // toggle back
    } else {
      window.kwbState.activeCategory = catId;
    }
    this.renderCategories();
    this.filterServices();

    // Scroll to services
    const servicesSection = document.getElementById('services-rate-cards-section');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth' });
    }
  },

  filterServices() {
    let filtered = [...this.allServices];

    if (window.kwbState.activeCategory && window.kwbState.activeCategory !== 'all') {
      filtered = filtered.filter(s => s.category_id === window.kwbState.activeCategory);
    }

    if (window.kwbState.searchQuery) {
      const q = window.kwbState.searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(q) || 
        (s.name_odia && s.name_odia.includes(q)) ||
        (s.short_description && s.short_description.toLowerCase().includes(q))
      );
    }

    this.renderServices(filtered);
  },

  renderServices(servicesList) {
    const container = document.getElementById('services-cards-grid');
    if (!container) return;

    if (servicesList.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background:#FFFFFF; border-radius:var(--radius-lg); border: 1px dashed var(--border-subtle);">
          <div style="font-size:2rem; margin-bottom:0.5rem;">🔍</div>
          <h3>No services found</h3>
          <p style="color:var(--text-muted); margin-top:0.3rem;">Try another search term or select a different category above.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = servicesList.map(srv => window.kwbComponents.renderServiceCard(srv)).join('');
    this.bindServiceCardEvents();
  },

  bindServiceCardEvents() {
    const container = document.getElementById('services-cards-grid');
    if (!container) return;

    // Add + button
    container.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        window.kwbBooking.handleQuickAdd(id);
      });
    });

    // Stepper Minus
    container.querySelectorAll('.qty-minus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        window.kwbState.updateQuantity(id, -1);
      });
    });

    // Stepper Plus
    container.querySelectorAll('.qty-plus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        window.kwbState.updateQuantity(id, 1);
      });
    });

    // Click on card opens detailed drawer / modal
    container.querySelectorAll('.service-rate-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.qty-stepper') || e.target.closest('.add-to-cart-btn')) return;
        const id = card.getAttribute('data-service-id');
        this.openServiceModal(id);
      });
    });
  },

  openServiceModal(serviceId) {
    const srv = this.allServices.find(s => s.id === serviceId);
    if (!srv) return;
    const content = window.kwbComponents.renderServiceDetailModal(srv);
    window.kwbUi.openModal(content);
  },

  reRenderServiceQuantities() {
    this.filterServices();
  },

  updateCartBadge() {
    const count = window.kwbState.getCartTotalCount();
    const badges = document.querySelectorAll('.cart-count-badge');
    badges.forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'inline-flex' : 'none';
    });

    const subtotal = window.kwbState.getCartSubtotal();
    const totalLabels = document.querySelectorAll('.cart-subtotal-nav');
    totalLabels.forEach(el => {
      el.textContent = subtotal > 0 ? `₹${subtotal}` : 'Cart';
    });
  },

  updateCityDisplay() {
    const city = window.kwbState.selectedCity;
    const labels = document.querySelectorAll('.current-city-label');
    labels.forEach(el => {
      el.textContent = `${city.name} (${city.nameOdia || ''})`;
    });

    const localityInputs = document.querySelectorAll('.checkout-locality-fill');
    localityInputs.forEach(input => {
      if (input) input.value = city.locality || city.name;
    });
  },

  handleCityChange(cityId) {
    const loc = this.allLocations.find(l => l.id === cityId);
    if (loc) {
      const areas = loc.popular_areas || [];
      const defaultLocality = areas.length > 0 ? `${areas[0]}, ${loc.city_name}` : loc.city_name;
      const defaultPin = (loc.pincodes || [])[0] || '751024';

      window.kwbState.setCity({
        id: loc.id,
        name: loc.city_name,
        nameOdia: loc.city_name_odia,
        locality: defaultLocality,
        pincode: defaultPin,
        eta: loc.average_eta_minutes
      });

      this.renderLocationPills();
      window.kwbComponents.showToast(`Selected city: ${loc.city_name} (${loc.city_name_odia})`);
    }
  },

  // Open Location Modal
  openLocationModal() {
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">Select Your Odisha Hub</h3>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <p style="margin-bottom:1.25rem; font-size:0.92rem; color:var(--text-secondary);">
          Choose your city in Odisha for doorstep arrival within 30-45 minutes:
        </p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
          ${this.allLocations.map(loc => `
            <div class="card" style="padding:1rem; cursor:pointer; border:${loc.id === window.kwbState.selectedCity.id ? '2px solid var(--primary)' : '1px solid var(--border-subtle)'}; background:${loc.id === window.kwbState.selectedCity.id ? '#FFFBEB' : '#FFFFFF'};" onclick="kwbApp.handleCityChange('${loc.id}'); kwbUi.closeModal();">
              <div style="font-weight:800; font-size:1rem; color:var(--text-main);">📍 ${loc.city_name}</div>
              <div style="font-size:0.85rem; color:var(--primary-dark); font-family:var(--font-family-odia); margin-top:0.2rem;">${loc.city_name_odia}</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.5rem;">⚡ ETA: ~${loc.average_eta_minutes} mins</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    window.kwbUi.openModal(content);
  },

  // Testimonials
  async loadTestimonials() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;

    try {
      const res = await window.kwbApi.getReviews();
      if (res.success && res.data) {
        container.innerHTML = res.data.map(r => `
          <div class="card" style="padding:1.5rem; display:flex; flex-direction:column; justify-content:space-between; height:100%;">
            <div>
              <div class="flex items-center justify-between" style="margin-bottom:0.75rem;">
                <div style="font-weight:800; font-size:1.05rem;">${r.customer_name}</div>
                <div class="rating-star-pill">★ ${r.rating}.0</div>
              </div>
              <div style="font-size:0.8rem; color:var(--text-amber); font-weight:700; margin-bottom:0.75rem;">📍 ${r.city} • ${r.service_name}</div>
              <p style="font-size:0.92rem; color:var(--text-secondary); line-height:1.6;">"${r.comment}"</p>
            </div>
            <div style="margin-top:1rem; padding-top:0.75rem; border-top:1px dashed var(--border-subtle); font-size:0.75rem; color:var(--accent-green); font-weight:700;">
              ✓ Verified Doorstep Customer
            </div>
          </div>
        `).join('');
      }
    } catch (e) {
      console.warn('Could not load testimonials', e);
    }
  },

  // Featured Bhaiyas
  async loadFeaturedBhaiyas() {
    const container = document.getElementById('featured-bhaiyas-container');
    if (!container) return;

    try {
      const res = await window.kwbApi.getTechnicians();
      if (res.success && res.data) {
        container.innerHTML = res.data.slice(0, 4).map(tech => `
          <div class="card" style="padding:1.25rem; display:flex; align-items:center; gap:1rem;">
            <img src="${tech.photo_url}" style="width:64px; height:64px; border-radius:50%; object-fit:cover; border:2px solid var(--primary);" alt="${tech.name}">
            <div style="flex:1;">
              <div class="flex items-center gap-2">
                <span style="font-weight:800; font-size:1rem;">${tech.name}</span>
                <span class="badge badge-green" style="font-size:0.68rem;">Police Verified</span>
              </div>
              <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.2rem;">${tech.specialty}</div>
              <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.35rem;">
                📍 ${tech.city_name} • ⭐ ${tech.rating} (${tech.jobs_completed}+ jobs)
              </div>
            </div>
          </div>
        `).join('');
      }
    } catch (e) {
      console.warn('Could not load bhaiyas', e);
    }
  },

  bindGlobalEvents() {
    // Header search input
    const searchInputs = document.querySelectorAll('.header-search-input, .hero-search-service');
    searchInputs.forEach(input => {
      input.addEventListener('input', (e) => {
        window.kwbState.searchQuery = e.target.value.trim();
        this.filterServices();
      });
    });

    // Language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        window.kwbI18n.setLanguage(lang);
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }
};

// UI Modal Controller Helper
window.kwbUi = {
  openModal(htmlContent) {
    let overlay = document.getElementById('global-modal-overlay');
    let container = document.getElementById('global-modal-container');

    if (!overlay || !container) {
      overlay = document.createElement('div');
      overlay.id = 'global-modal-overlay';
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `<div id="global-modal-container" class="modal-container"></div>`;
      document.body.appendChild(overlay);

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) this.closeModal();
      });
      container = document.getElementById('global-modal-container');
    }

    container.innerHTML = htmlContent;
    overlay.classList.add('active');
  },

  closeModal() {
    const overlay = document.getElementById('global-modal-overlay');
    if (overlay) overlay.classList.remove('active');
  }
};

window.kwbApp = app;

document.addEventListener('DOMContentLoaded', () => {
  window.kwbApp.init();
});
