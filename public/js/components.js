// Shared UI Card Renderers & Toast Notification Helper
const components = {
  // Category card renderer
  renderCategoryCard(cat, isActive = false) {
    const iconMap = {
      snowflake: '❄️',
      zap: '⚡',
      droplet: '💧',
      sparkles: '✨',
      hammer: '🔨',
      'paint-bucket': '🎨',
      'shield-check': '🛡️',
      truck: '🚚',
      car: '🚖',
      wrench: '🔧'
    };
    const iconEmoji = iconMap[cat.icon] || '🔧';

    return `
      <div class="category-card ${isActive ? 'active' : ''}" data-category-id="${cat.id}">
        ${cat.discount_badge ? `<div class="category-discount-pill">${cat.discount_badge}</div>` : ''}
        <div class="category-icon-bubble">${iconEmoji}</div>
        <div class="category-title">${cat.name}</div>
        <div class="category-title-odia">${cat.name_odia || ''}</div>
      </div>
    `;
  },

  // Service Rate Card renderer
  renderServiceCard(srv) {
    const qty = window.kwbState.getServiceQuantity(srv.id);
    const hasDiscount = srv.original_price > srv.price;
    const discountPercent = hasDiscount ? Math.round(((srv.original_price - srv.price) / srv.original_price) * 100) : 0;

    const inclusionsPreview = (srv.inclusions || []).slice(0, 2).map(inc => `
      <li>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span>${inc}</span>
      </li>
    `).join('');

    return `
      <div class="service-rate-card" data-service-id="${srv.id}">
        <div class="service-card-media">
          <img src="${srv.image_url}" alt="${srv.name}" loading="lazy">
          ${srv.badge ? `<div class="service-badge-floating">${srv.badge}</div>` : ''}
        </div>
        <div class="service-card-body">
          <div class="service-meta-row">
            <span class="rating-star-pill">★ ${srv.rating}</span>
            <span>(${srv.review_count || 120})</span>
            <span>•</span>
            <span>⏱️ ${srv.duration_minutes}m</span>
          </div>

          <h3 class="service-card-title">${srv.name}</h3>
          <div class="service-card-odia">${srv.name_odia || ''}</div>
          <p class="service-card-desc">${srv.short_description}</p>

          <ul class="service-features-list">
            ${inclusionsPreview}
          </ul>

          <div class="service-card-footer">
            <div class="service-price-block">
              <span class="price-current">₹${srv.price}</span>
              ${hasDiscount ? `
                <div class="flex items-center gap-1">
                  <span class="price-original">₹${srv.original_price}</span>
                  <span class="badge badge-amber" style="font-size:0.66rem; padding: 1px 5px;">${discountPercent}% OFF</span>
                </div>
              ` : ''}
            </div>

            <div class="service-action-slot">
              ${qty === 0 ? `
                <button class="btn btn-primary btn-sm btn-pill add-to-cart-btn" data-id="${srv.id}">
                  ADD +
                </button>
              ` : `
                <div class="qty-stepper">
                  <button class="qty-btn qty-minus-btn" data-id="${srv.id}">−</button>
                  <span class="qty-value">${qty}</span>
                  <button class="qty-btn qty-plus-btn" data-id="${srv.id}">+</button>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Service Detail Modal View
  renderServiceDetailModal(srv) {
    const inclusionsHtml = (srv.inclusions || []).map(inc => `
      <li style="display:flex; gap:0.5rem; margin-bottom:0.45rem;">
        <span style="color:#10B981; font-weight:bold;">✓</span>
        <span>${inc}</span>
      </li>
    `).join('');

    const exclusionsHtml = (srv.exclusions || []).map(exc => `
      <li style="display:flex; gap:0.5rem; margin-bottom:0.45rem; color:#64748B;">
        <span style="color:#EF4444; font-weight:bold;">✕</span>
        <span>${exc}</span>
      </li>
    `).join('');

    return `
      <div class="modal-header">
        <div>
          <h3 class="modal-title">${srv.name}</h3>
          <div style="font-family: var(--font-family-odia); color: var(--primary-dark); font-size: 0.9rem;">${srv.name_odia || ''}</div>
        </div>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="height: 185px; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1.15rem;">
          <img src="${srv.image_url}" alt="${srv.name}" style="width:100%; height:100%; object-fit:cover;">
        </div>

        <div class="flex items-center justify-between flex-wrap gap-2" style="margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-subtle);">
          <div>
            <span style="font-size: 1.45rem; font-weight: 800; color:var(--navy-primary);">₹${srv.price}</span>
            ${srv.original_price > srv.price ? `<span style="text-decoration: line-through; color: var(--text-muted); margin-left: 0.5rem;">₹${srv.original_price}</span>` : ''}
          </div>
          <div class="badge badge-green">🛡️ ${srv.warranty_days}-Day Guarantee</div>
        </div>

        <h4 style="margin-bottom: 0.5rem; font-size: 0.96rem;">What is Included:</h4>
        <ul style="margin-bottom: 1.1rem; font-size: 0.88rem;">
          ${inclusionsHtml}
        </ul>

        ${exclusionsHtml ? `
          <h4 style="margin-bottom: 0.5rem; font-size: 0.96rem;">What is NOT Included:</h4>
          <ul style="margin-bottom: 1rem; font-size: 0.88rem;">
            ${exclusionsHtml}
          </ul>
        ` : ''}
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="kwbUi.closeModal()">Close</button>
        <button class="btn btn-primary" onclick="kwbBooking.handleQuickAdd('${srv.id}')">Add to Cart • ₹${srv.price}</button>
      </div>
    `;
  },

  // Toast Notification Trigger
  showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // Smooth auto-hiding fixed header: hides on scroll down, reveals on scroll up or near top
  initSmartHeader() {
    const header = document.querySelector('.site-header');
    if (!header || header.dataset.smartHeaderBound) return;
    header.dataset.smartHeaderBound = 'true';

    let spacer = header.nextElementSibling;
    if (!spacer || !spacer.classList.contains('site-header-spacer')) {
      spacer = document.createElement('div');
      spacer.className = 'site-header-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      header.insertAdjacentElement('afterend', spacer);
    }

    const syncSpacerHeight = () => {
      if (header.offsetHeight > 0) {
        spacer.style.height = `${header.offsetHeight}px`;
      }
    };
    syncSpacerHeight();
    window.addEventListener('resize', syncSpacerHeight, { passive: true });

    let lastY = Math.max(window.scrollY || window.pageYOffset || 0, 0);
    let ticking = false;
    const minDelta = 6;

    const updateHeader = () => {
      ticking = false;
      const currentY = Math.max(window.scrollY || window.pageYOffset || 0, 0);
      const topZone = Math.max((header.offsetHeight || 74) + 12, 80);

      header.classList.toggle('header-scrolled', currentY > 12);

      const overlayActive = Boolean(
        document.querySelector('.side-drawer-panel.active, .cart-drawer.active, .modal-overlay.active')
      );
      if (overlayActive || header.contains(document.activeElement) || currentY <= topZone) {
        header.classList.remove('header-hidden');
        lastY = currentY;
        return;
      }

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const delta = currentY - lastY;

      // Ignore iOS/macOS bottom overscroll bounce
      if (maxScroll > 0 && currentY >= maxScroll - 2 && delta < 0) {
        lastY = currentY;
        return;
      }

      if (delta > minDelta) {
        header.classList.add('header-hidden');
        lastY = currentY;
      } else if (delta < -minDelta) {
        header.classList.remove('header-hidden');
        lastY = currentY;
      }
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });

    updateHeader();
  },

  togglePasswordVisibility(inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';

    if (btnEl) {
      btnEl.setAttribute('aria-pressed', show ? 'true' : 'false');
      btnEl.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      btnEl.setAttribute('title', show ? 'Hide password' : 'Show password');
      btnEl.innerHTML = show
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    }
  }
};

window.kwbComponents = components;

document.addEventListener('DOMContentLoaded', () => {
  if (window.kwbComponents) window.kwbComponents.initSmartHeader();
});
