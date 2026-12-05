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

    if (window.kwbApi && window.kwbApi.getMe) {
      try {
        const me = await window.kwbApi.getMe();
        if (me.success && me.authenticated && me.user) {
          window.kwbState.currentUser = me.user;
          localStorage.setItem('kwb_user_name', me.user.full_name || '');
          localStorage.setItem('kwb_user_phone', me.user.phone || '');
          if (window.kwbLayout && window.kwbLayout.updateAuthUI) {
            window.kwbLayout.updateAuthUI(me.user);
          }
        }
      } catch (e) {}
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

    const search = window.kwbSearch;
    const candidates = [];

    const quickPages = [
      { title: 'Travel Cab Service (₹15/km)', sub: 'Cars (5/7/9 Seater), Sedan, Ertiga, Traveller & Auto', badge: 'Travel Cabs', keywords: 'car cars cab cabs taxi sedan hatch hatchback suv ertiga bolero swift dzire cruiser traveller auto autorickshaw trip outstation airport pickup drop ride vehicle gadi', href: '/cabs' },
      { title: 'Home Appliances Repair & Installation', sub: 'AC, Fridge, Washing Machine, Geyser, RO, Fan & Cooler', badge: 'Appliances', keywords: 'appliance appliances ac air conditioner fridge refrigerator washing machine geyser water heater chimney microwave oven water purifier ro aquaguard fan cooler repair installation cooling', href: '/appliances' },
      { title: 'Packer & Movers Service (₹15/km)', sub: 'House Shifting, Furniture, Bed, Sofa, TV, Fridge & Bike', badge: 'Packers', keywords: 'pack packer packers move mover movers moving shift shifting relocate relocation luggage furniture bed godrej almirah almira cupboard tv sofa bike transport goods', href: '/packers' },
      { title: 'Track My Orders', sub: 'Check live Bhaiya status & Safety OTP', badge: 'Track', keywords: 'track tracking order orders booking status otp live bhaya kwb', href: '/track' },
      { title: 'Support & Pincode Check', sub: 'Check 6-digit Odisha pincode coverage or callback', badge: 'Support', keywords: 'support help pincode pin coverage available serviceable callback complaint helpline whatsapp', href: '/support' }
    ];

    quickPages.forEach((p) => {
      const score = search.score(q, p.title, `${p.sub} ${p.keywords}`);
      if (score > 0) {
        candidates.push({ score: score + 10, type: 'link', title: p.title, sub: p.sub, badge: p.badge, href: p.href });
      }
    });

    const services = (window.kwbHome && window.kwbHome.allServices) || window.kwbCachedServices || [];
    services.forEach((s) => {
      const inclusions = Array.isArray(s.inclusions) ? s.inclusions.join(' ') : '';
      const score = search.score(q, `${s.name} ${s.name_odia || ''}`, `${s.short_description || ''} ${inclusions} ${s.category_id || ''}`);
      if (score > 0) {
        candidates.push({ score, type: 'service', id: s.id, title: s.name, sub: s.short_description || `₹${s.price}`, badge: `₹${s.price}` });
      }
    });

    const locs = (window.kwbLocations && window.kwbLocations.allLocations) || [];
    locs.forEach((l) => {
      const extra = `${l.city_name_odia || ''} ${l.city_name_hindi || ''} ${(l.popular_areas || []).join(' ')} ${(l.pincodes || []).join(' ')}`;
      const score = search.score(q, l.city_name, extra);
      if (score > 0) {
        candidates.push({ score, type: 'location', id: l.id, title: `${l.city_name} Hub`, sub: `${l.city_name_odia || 'Odisha'} • ~${l.average_eta_minutes || 25}m`, badge: '📍 Select Hub' });
      }
    });

    candidates.sort((a, b) => b.score - a.score);
    const top = candidates.slice(0, 8);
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

// Intent-Aware Synonym & Relevance Search Engine (shared across Home, Appliances, Cabs & Packers)
window.kwbSearch = {
  STOP_WORDS: new Set([
    'i', 'want', 'to', 'a', 'an', 'the', 'for', 'my', 'me', 'near', 'in', 'on', 'at', 'of',
    'with', 'need', 'looking', 'book', 'booking', 'please', 'find', 'get', 'service', 'services', 'is'
  ]),
  INTENT_GROUPS: [
    ['car', 'cars', 'cab', 'cabs', 'taxi', 'taxis', 'sedan', 'hatch', 'hatchback', 'suv', 'dzire', 'swift', 'ertiga', 'bolero', 'innova', 'cruiser', 'maxx', 'traveller', 'seater', 'gadi', 'gaadi', 'bhada', 'travel', 'trip', 'trips', 'outstation', 'airport', 'pickup', 'drop', 'rent', 'rental', 'tour', 'wedding', 'driver'],
    ['auto', 'autorickshaw', 'rickshaw', 'three wheeler', 'tuk', 'cab', 'local ride'],
    ['pack', 'packer', 'packers', 'move', 'mover', 'movers', 'moving', 'shift', 'shifting', 'relocate', 'relocation', 'luggage', 'household', 'goods', 'carton', 'box', 'loading', 'unloading', 'truck', 'parcel', 'transfer'],
    ['almira', 'almirah', 'godrej', 'wardrobe', 'closet', 'cupboard'],
    ['bed', 'cot', 'palang', 'mattress'],
    ['sofa', 'couch', 'settee', 'chair', 'dining', 'table', 'furniture'],
    ['bike', 'scooter', 'scooty', 'motorcycle', 'bicycle', 'cycle', 'vehicles'],
    ['tv', 'television', 'led', 'lcd'],
    ['ac', 'air conditioner', 'air conditioning', 'cooling', 'cool', 'split', 'window', 'compressor', 'gas', 'chill'],
    ['fridge', 'refrigerator', 'freezer', 'ice', 'frost'],
    ['washing', 'washer', 'washing machine', 'laundry', 'clothes', 'dryer', 'spin'],
    ['geyser', 'geysers', 'water heater', 'heater', 'hot water', 'warm water'],
    ['chimney', 'chimneys', 'hood', 'exhaust', 'smoke'],
    ['microwave', 'micro oven', 'oven', 'otg', 'bake', 'reheat'],
    ['ro', 'water purifier', 'purifier', 'water filter', 'filter', 'aquaguard', 'kent', 'uv'],
    ['fan', 'fans', 'ceiling fan', 'exhaust fan', 'table fan', 'pankha', 'regulator'],
    ['cooler', 'coolers', 'air cooler', 'desert cooler', 'symphony'],
    ['electric', 'electrical', 'electrician', 'wiring', 'wire', 'switch', 'socket', 'mcb', 'fuse', 'inverter', 'battery', 'ups', 'light', 'bulb', 'bijli', 'current', 'power'],
    ['plumber', 'plumbing', 'pipe', 'tap', 'leak', 'leakage', 'tank', 'motor', 'submersible', 'sink', 'drain', 'toilet', 'basin', 'flush', 'bathroom'],
    ['clean', 'cleaning', 'deep clean', 'wash', 'sanitize', 'sanitization', 'maid', 'dust', 'hygiene'],
    ['carpenter', 'carpentry', 'wood', 'wooden', 'door', 'lock', 'hinge', 'handle', 'mistri'],
    ['track', 'tracking', 'order', 'orders', 'booking', 'status', 'otp', 'receipt', 'invoice', 'kwb'],
    ['support', 'help', 'contact', 'call', 'phone', 'helpline', 'whatsapp', 'pincode', 'pin', 'coverage', 'serviceable', 'complaint', 'callback', 'emergency']
  ],

  tokenize(rawQuery) {
    const clean = String(rawQuery || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\u0b00-\u0b7f\s]/g, ' ').trim();
    if (!clean) return [];
    const parts = clean.split(/\s+/).filter(Boolean);
    const meaningful = parts.filter((p) => !this.STOP_WORDS.has(p));
    return meaningful.length > 0 ? meaningful : parts;
  },

  expandToken(token) {
    const set = new Set([token]);
    for (const group of this.INTENT_GROUPS) {
      if (group.some((term) => term === token || term === `${token}s` || `${term}s` === token)) {
        group.forEach((term) => set.add(term));
      }
    }
    return [...set];
  },

  matchesWord(haystack, term) {
    if (!term) return false;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (/^[a-z0-9\s]+$/.test(term)) {
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
    }
    return haystack.includes(term);
  },

  score(rawQuery, primaryText, secondaryText = '') {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return 1;
    const primary = String(primaryText || '').toLowerCase();
    const hay = `${primary} ${String(secondaryText || '').toLowerCase()}`;

    let total = 0;
    if (primary === q) total += 150;
    else if (primary.startsWith(q)) total += 100;
    else if (primary.includes(q)) total += 70;
    else if (hay.includes(q)) total += 45;

    const tokens = this.tokenize(q);
    if (tokens.length === 0) return total;

    let matchedTokenCount = 0;
    for (const tok of tokens) {
      if (this.matchesWord(primary, tok)) {
        total += 45;
        matchedTokenCount += 1;
        continue;
      }
      if (this.matchesWord(hay, tok)) {
        total += 30;
        matchedTokenCount += 1;
        continue;
      }
      const synonyms = this.expandToken(tok);
      const primarySyn = synonyms.some((syn) => this.matchesWord(primary, syn));
      const anySyn = primarySyn || synonyms.some((syn) => this.matchesWord(hay, syn));
      if (primarySyn) {
        total += 22;
        matchedTokenCount += 1;
      } else if (anySyn) {
        total += 14;
        matchedTokenCount += 1;
      }
    }

    if (matchedTokenCount === 0 && total === 0) return 0;
    if (tokens.length > 1 && matchedTokenCount < tokens.length && total < 45) {
      // Partial intent match still ranks, just lower than full match
      return matchedTokenCount > 0 ? total : 0;
    }
    return total;
  },

  matches(rawQuery, primaryText, secondaryText = '') {
    return this.score(rawQuery, primaryText, secondaryText) > 0;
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
