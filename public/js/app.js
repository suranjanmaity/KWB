// Lean App Bootstrapper for Kaam Wale Bhaiya
const app = {
  page: 'home',

  async init() {
    this.page = document.body.getAttribute('data-page') || 'home';

    // 1. Mount shared layout (Header, Side Drawer, Search Bar, Cart Drawer, Footer, 3-Tab Bottom Nav)
    if (window.kwbLayout) {
      window.kwbLayout.mount(this.page);
    }

    // 2. Mount page-specific sections
    if (this.page === 'home' && window.kwbHome) {
      window.kwbHome.mountHomeSections();
    } else if (this.page === 'appliances' && window.kwbAppliances) {
      window.kwbAppliances.mount('appliances-section');
    } else if (this.page === 'cabs' && window.kwbCabs) {
      window.kwbCabs.mount('cabs-section');
    } else if (this.page === 'packers' && window.kwbPackers) {
      window.kwbPackers.mount('packers-section');
    }

    this.bindGlobalEvents();
    this.updateCartBadge();

    if (window.kwbI18n) {
      await window.kwbI18n.init();
    }

    // 3. Load domain data
    if (window.kwbLocations) {
      await window.kwbLocations.load();
    }

    if (this.page === 'home' && window.kwbHome) {
      await window.kwbHome.loadCatalogAndReviews();
    } else if (this.page === 'appliances' && window.kwbAppliances) {
      const srvRes = await window.kwbApi.getServices();
      if (srvRes.success) {
        window.kwbCachedServices = srvRes.data;
        window.kwbAppliances.renderFromServices(srvRes.data);
      }
    } else if (this.page === 'cabs' && window.kwbCabs) {
      await window.kwbCabs.load();
    } else if (this.page === 'packers' && window.kwbPackers) {
      await window.kwbPackers.load();
    }

    // 4. Reactive State Subscriptions
    window.kwbState.on('cartUpdated', () => {
      this.updateCartBadge();
      if (this.page === 'home' && window.kwbHome) {
        window.kwbHome.filterServices();
      }
    });

    document.addEventListener('kwb:langChange', () => {
      this.updateCartBadge();
    });

    window.kwbState.on('cityUpdated', () => {
      if (window.kwbLocations) window.kwbLocations.updateCityDisplay();
      if (this.page === 'cabs' && window.kwbCabs) {
        window.kwbCabs.selectedCabLocation = window.kwbState.selectedCity.id;
        const sel = document.getElementById('cab-location-select');
        if (sel) sel.value = window.kwbState.selectedCity.id;
        window.kwbCabs.filterVehicles();
      }
    });
  },

  updateCartBadge() {
    const count = window.kwbState.getCartTotalCount();
    document.querySelectorAll('.cart-count-badge').forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'inline-flex' : 'none';
    });

    const subtotal = window.kwbState.getCartSubtotal();
    const cartLabel = window.kwbI18n ? window.kwbI18n.t('header.cart') : 'Cart';
    document.querySelectorAll('.cart-subtotal-nav').forEach(el => {
      el.textContent = subtotal > 0 ? `₹${subtotal}` : (cartLabel === 'header.cart' ? 'Cart' : cartLabel);
    });
  },

  bindGlobalEvents() {
    const searchInput = document.getElementById('header-search-input');
    const clearBtn = document.getElementById('header-search-clear-btn');
    const dropdown = document.getElementById('header-search-dropdown');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const raw = e.target.value || '';
        const q = raw.trim().toLowerCase();
        window.kwbState.searchQuery = q;

        if (clearBtn) clearBtn.classList.toggle('visible', raw.trim().length > 0);
        this.applyPageSearch(q);
        this.renderSearchDropdown(q);
      });

      searchInput.addEventListener('focus', () => {
        const q = (searchInput.value || '').trim().toLowerCase();
        if (q) this.renderSearchDropdown(q);
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeSearchDropdown();
          searchInput.blur();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const firstItem = dropdown ? dropdown.querySelector('.search-result-item') : null;
          if (firstItem && dropdown.classList.contains('open')) {
            firstItem.click();
          } else {
            const target = document.getElementById('services-cards-grid')
              || document.getElementById('home-appliances-grid')
              || document.getElementById('cab-vehicles-list')
              || document.getElementById('packer-items-select');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            this.closeSearchDropdown();
          }
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.app-search-wrapper')) {
        this.closeSearchDropdown();
      }
    });
  },

  applyPageSearch(q) {
    if (this.page === 'home' && window.kwbHome) {
      window.kwbHome.filterServices();
    } else if (this.page === 'appliances' && window.kwbAppliances) {
      window.kwbAppliances.filterBySearch(q);
    } else if (this.page === 'cabs' && window.kwbCabs && window.kwbCabs.filterBySearch) {
      window.kwbCabs.filterBySearch(q);
    } else if (this.page === 'packers' && window.kwbPackers && window.kwbPackers.filterBySearch) {
      window.kwbPackers.filterBySearch(q);
    }
  },

  clearSearch() {
    const searchInput = document.getElementById('header-search-input');
    const clearBtn = document.getElementById('header-search-clear-btn');
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    if (clearBtn) clearBtn.classList.remove('visible');
    window.kwbState.searchQuery = '';
    this.applyPageSearch('');
    this.closeSearchDropdown();
  },

  closeSearchDropdown() {
    const dropdown = document.getElementById('header-search-dropdown');
    if (dropdown) {
      dropdown.classList.remove('open');
      dropdown.innerHTML = '';
    }
  },

  escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  },

  renderSearchDropdown(q) {
    const dropdown = document.getElementById('header-search-dropdown');
    if (!dropdown) return;
    if (!q || this.page !== 'home') {
      this.closeSearchDropdown();
      return;
    }

    const results = [];
    const quickPages = [
      { title: 'Home Appliances Repair & Installation', sub: '9 Doorstep Services + Phone GPS', badge: 'Appliances', keywords: 'appliance ac fridge washing machine geyser chimney micro oven microwave water purifier fan cooler repair installation', href: '/appliances' },
      { title: 'Travel Cab Service (₹15/km)', sub: 'Autorickshaw, 5/7/9 Seater & Traveller', badge: 'Travel Cabs', keywords: 'cab travel taxi auto autorickshaw sedan 5 seater 7 seater ertiga bolero 9 seater cruiser traveller airport outstation', href: '/cabs' },
      { title: 'Packer & Movers Service (₹15/km)', sub: '38 Household Shifting Items & Quote', badge: 'Packers', keywords: 'packer packers mover movers shifting luggage household furniture bed godrej tv sofa bike transport', href: '/packers' },
      { title: 'Track My Orders', sub: 'Check live Bhaiya status & OTP', badge: 'Track', keywords: 'track order booking status otp', href: '/track' },
      { title: 'Support & Pincode Check', sub: 'Check 6-digit Odisha pincode coverage', badge: 'Support', keywords: 'support help pincode callback complaint helpline', href: '/support' }
    ];

    quickPages.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.keywords.includes(q)) {
        results.push({ type: 'link', title: p.title, sub: p.sub, badge: p.badge, href: p.href });
      }
    });

    const services = (window.kwbHome && window.kwbHome.allServices) || window.kwbCachedServices || [];
    services.forEach((s) => {
      const hay = `${s.name} ${s.name_odia || ''} ${s.short_description || ''}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({ type: 'service', id: s.id, title: s.name, sub: s.short_description || `₹${s.price}`, badge: `₹${s.price}` });
      }
    });

    const locs = (window.kwbLocations && window.kwbLocations.allLocations) || [];
    locs.forEach((l) => {
      const hay = `${l.city_name} ${l.city_name_odia || ''} ${(l.popular_areas || []).join(' ')} ${(l.pincodes || []).join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({ type: 'location', id: l.id, title: `${l.city_name} Hub`, sub: `${l.city_name_odia || 'Odisha'} • ~${l.average_eta_minutes || 25}m`, badge: '📍 Select Hub' });
      }
    });

    const top = results.slice(0, 8);
    if (top.length === 0) {
      dropdown.innerHTML = `<div style="padding:0.9rem 1rem; font-size:0.86rem; color:var(--text-muted);">No matching services or hubs found for "<strong>${this.escapeHtml(q)}</strong>".</div>`;
      dropdown.classList.add('open');
      return;
    }

    dropdown.innerHTML = top.map((r, idx) => {
      if (r.type === 'link') {
        return `<a href="${r.href}" class="search-result-item"><div><div style="font-weight:700; font-size:0.9rem; color:var(--navy-primary);">${this.escapeHtml(r.title)}</div><div class="search-result-meta">${this.escapeHtml(r.sub)}</div></div><span class="search-result-badge">${this.escapeHtml(r.badge)}</span></a>`;
      }
      return `<button type="button" class="search-result-item" style="width:100%; text-align:left;" data-result-idx="${idx}"><div><div style="font-weight:700; font-size:0.9rem; color:var(--navy-primary);">${this.escapeHtml(r.title)}</div><div class="search-result-meta">${this.escapeHtml(r.sub)}</div></div><span class="search-result-badge">${this.escapeHtml(r.badge)}</span></button>`;
    }).join('');

    dropdown.querySelectorAll('button.search-result-item').forEach((btn) => {
      const item = top[Number(btn.getAttribute('data-result-idx'))];
      btn.addEventListener('click', () => {
        this.closeSearchDropdown();
        if (!item) return;
        if (item.type === 'service') {
          const srv = services.find((s) => s.id === item.id);
          if (srv && window.kwbUi && window.kwbComponents) {
            window.kwbUi.openModal(window.kwbComponents.renderServiceDetailModal(srv));
          }
        } else if (item.type === 'location' && window.kwbLocations) {
          window.kwbLocations.handleCityChange(item.id);
        }
      });
    });

    dropdown.classList.add('open');
  }
};

// Global UI Modal Controller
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
