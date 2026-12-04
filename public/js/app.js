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
    document.querySelectorAll('.app-search-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        window.kwbState.searchQuery = q;

        if (this.page === 'home' && window.kwbHome) {
          window.kwbHome.filterServices();
        } else if (this.page === 'appliances' && window.kwbAppliances) {
          window.kwbAppliances.filterBySearch(q);
        }
      });
    });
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
