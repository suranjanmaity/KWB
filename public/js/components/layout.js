// Shared Layout Component: Header, Side Drawer, Search Bar, Cart Drawer, Footer & Bottom Nav
window.kwbLayout = {
  mount(activePage = 'home') {
    this.mountHeaderAndDrawer(activePage);
    if (window.kwbComponents && window.kwbComponents.initSmartHeader) {
      window.kwbComponents.initSmartHeader();
    }
    this.mountSearchBar(activePage);
    this.mountCartDrawer();
    this.mountFooter();
    this.mountBottomNav(activePage);
  },

  mountHeaderAndDrawer(activePage) {
    const root = document.getElementById('app-header-root');
    if (!root) return;

    const savedName = localStorage.getItem('kwb_user_name');
    const greeting = savedName ? `Namaste, ${savedName}!` : 'Ghar ka kaam, bhaiya ke naam';

    root.innerHTML = `
      <!-- Slide-Out Side Navigation Drawer -->
      <div class="side-drawer-overlay" id="side-drawer-overlay" onclick="kwbLayout.closeSideDrawer()"></div>
      <aside class="side-drawer-panel" id="side-drawer-panel" aria-label="Menu Drawer">
        <div>
          <div class="side-drawer-header">
            <button class="side-drawer-close" onclick="kwbLayout.closeSideDrawer()" aria-label="Close Menu">✕</button>
            <div class="side-drawer-avatar">
              <img src="/assets/images/hero.png" alt="User Avatar">
            </div>
            <div class="brand-logo-lockup">
              <div class="brand-logo-svg-row">
                <svg width="26" height="22" viewBox="0 0 36 28" fill="none">
                  <path d="M3 16L18 4L33 16" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                  <rect x="14" y="15" width="8" height="7" rx="1" fill="#FBBF24"/>
                  <path d="M27 7l3 3-4 4-3-3z" fill="#0D2B5B"/>
                </svg>
                <span class="brand-wordmark-navy" style="font-size:1.25rem;">Kaam Wale</span>
                <span class="brand-wordmark-bhaiya" style="font-size:1.2rem;">Bhaiya</span>
              </div>
              <div class="brand-tagline-center" id="drawer-user-greeting">${greeting}</div>
            </div>
          </div>

          <nav class="side-drawer-menu">
            <a href="javascript:void(0)" class="side-menu-item" id="drawer-user-auth-item" onclick="kwbModals.openUserLoginModal()">
              <div class="side-menu-left">
                <div class="side-menu-icon blue">👤</div>
                <div>
                  <div class="side-menu-label" id="drawer-user-auth-label" data-i18n="drawer.userLogin">User Login</div>
                  <div class="side-menu-sub" id="drawer-user-auth-sub" data-i18n="drawer.userLoginSub">Save address & bookings</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="/admin" class="side-menu-item" id="drawer-employee-item">
              <div class="side-menu-left">
                <div class="side-menu-icon amber">👷</div>
                <div>
                  <div class="side-menu-label" id="drawer-employee-label" data-i18n="drawer.employeeLogin">Employee Login</div>
                  <div class="side-menu-sub" data-i18n="drawer.employeeLoginSub">Technician & admin portal</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="javascript:void(0)" class="side-menu-item hidden" id="drawer-logout-item" onclick="kwbModals.logoutUser()">
              <div class="side-menu-left">
                <div class="side-menu-icon rose">🚪</div>
                <div>
                  <div class="side-menu-label">Sign Out</div>
                  <div class="side-menu-sub">Log out of current session</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="javascript:void(0)" class="side-menu-item" onclick="kwbModals.openLanguageModal()">
              <div class="side-menu-left">
                <div class="side-menu-icon green">🌐</div>
                <div>
                  <div class="side-menu-label" data-i18n="drawer.changeLang">Change Language</div>
                  <div class="side-menu-sub" data-i18n="drawer.changeLangSub">English / ଓଡ଼ିଆ / हिन्दी</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="javascript:void(0)" class="side-menu-item" onclick="kwbModals.openPaymentRefundModal()">
              <div class="side-menu-left">
                <div class="side-menu-icon purple">💳</div>
                <div>
                  <div class="side-menu-label" data-i18n="drawer.paymentRefunds">Payment and Refunds</div>
                  <div class="side-menu-sub" data-i18n="drawer.paymentRefundsSub">₹15/km & pay-after-service</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="javascript:void(0)" class="side-menu-item" onclick="kwbModals.openJoinUsModal()">
              <div class="side-menu-left">
                <div class="side-menu-icon rose">👥</div>
                <div>
                  <div class="side-menu-label" data-i18n="drawer.joinUs">Join with us</div>
                  <div class="side-menu-sub" data-i18n="drawer.joinUsSub">Register as technician or driver</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="https://wa.me/917008982174?text=Namaste%20Kaam%20Wale%20Bhaiya!%20I%20need%20help." target="_blank" class="side-menu-item">
              <div class="side-menu-left">
                <div class="side-menu-icon whatsapp">💬</div>
                <div>
                  <div class="side-menu-label" data-i18n="drawer.helpCentre">Help Centre</div>
                  <div class="side-menu-sub" data-i18n="drawer.helpCentreSub">(WhatsApp Support)</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>

            <a href="javascript:void(0)" class="side-menu-item" onclick="kwbLayout.closeSideDrawer(); kwbLocations.openLocationModal();">
              <div class="side-menu-left">
                <div class="side-menu-icon blue">📍</div>
                <div>
                  <div class="side-menu-label" data-i18n="drawer.selectHub">Select Location Hub</div>
                  <div class="side-menu-sub current-city-label">Soro</div>
                </div>
              </div>
              <span style="color:#94A3B8; font-weight:700;">›</span>
            </a>
          </nav>
        </div>

        <div class="side-drawer-footer">
          <div class="side-drawer-footer-tagline" data-i18n="drawer.footerTagline">Trusted Services • Better Living</div>
          <div style="font-size:0.72rem; color:var(--text-muted); margin-top:0.35rem;">22 Odisha Hubs • ₹15/km Transit</div>
        </div>
      </aside>

      <!-- Main App Header -->
      <header class="site-header">
        <div class="container header-main">
          <div class="header-left-group">
            <button class="avatar-drawer-trigger" onclick="kwbLayout.openSideDrawer()" title="Open Menu">
              <div class="brand-avatar-badge">
                <img src="/assets/images/hero.png" alt="Kaam Wale Bhaiya">
              </div>
              <span class="menu-bars-badge">☰</span>
            </button>

            <button class="location-selector-btn" onclick="kwbLocations.openLocationModal()" title="Change Hub">
              <span style="color:#EF4444;">📍</span>
              <span class="current-city-label">Soro</span>
              <span style="font-size:0.7rem; color:var(--text-muted);">▼</span>
            </button>
          </div>

          <a href="/" class="brand-logo-lockup">
            <div class="brand-logo-svg-row">
              <svg width="28" height="22" viewBox="0 0 36 28" fill="none" aria-hidden="true">
                <path d="M3 16L18 4L33 16" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                <rect x="14" y="15" width="8" height="7" rx="1" fill="#FBBF24"/>
                <path d="M27 7l3 3-4 4-3-3z" fill="#0D2B5B"/>
              </svg>
              <span class="brand-wordmark-navy">Kaam Wale</span>
              <span class="brand-wordmark-bhaiya">bhaiya</span>
            </div>
            <div class="brand-tagline-center" data-i18n="header.tagline">Ghar ka kaam, bhaiya ke naam</div>
          </a>

          <nav class="desktop-nav-links" aria-label="Main Navigation">
            <a href="/" class="desktop-nav-pill ${activePage === 'home' ? 'active' : ''}" data-i18n="nav.home">Home</a>
            <a href="/appliances" class="desktop-nav-pill ${activePage === 'appliances' ? 'active' : ''}" data-i18n="nav.appliances">Appliances</a>
            <a href="/cabs" class="desktop-nav-pill ${activePage === 'cabs' ? 'active' : ''}" data-i18n="nav.cabs">Travel Cabs</a>
            <a href="/packers" class="desktop-nav-pill ${activePage === 'packers' ? 'active' : ''}" data-i18n="nav.packers">Packer & Mover</a>
            <a href="/#testimonials-section" class="desktop-nav-pill" data-i18n="nav.reviews">Reviews</a>
            <a href="/track" class="desktop-nav-pill ${activePage === 'track' ? 'active' : ''}" data-i18n="nav.myOrders">My Orders</a>
          </nav>

          <div class="header-actions">
            <div class="lang-switcher">
              <button class="lang-btn active" data-lang="en" onclick="kwbModals.applyLanguage('en')">EN</button>
              <button class="lang-btn" data-lang="or" onclick="kwbModals.applyLanguage('or')">ଓଡ଼ିଆ</button>
              <button class="lang-btn" data-lang="hi" onclick="kwbModals.applyLanguage('hi')">हिं</button>
            </div>

            <button class="header-icon-btn" onclick="kwbLocations.openLocationModal()" title="Select Hub">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            </button>

            <button class="header-icon-btn" onclick="kwbModals.openNotificationsModal()" title="Notifications">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              <span class="notif-dot"></span>
            </button>

            <button class="cart-btn-indicator" onclick="kwbBooking.openDrawer()" id="navbar-cart-btn">
              <span>🛒</span>
              <span class="cart-subtotal-nav">Cart</span>
              <span class="cart-count-badge" id="cart-badge-indicator" style="display:none;">0</span>
            </button>
          </div>
        </div>
      </header>
    `;
  },

  mountSearchBar(activePage) {
    const root = document.getElementById('app-search-root');
    if (!root) return;

    const placeholderMap = {
      home: 'Search services... (e.g. AC Repair, Packers, Cab)',
      appliances: 'Search home appliances service...',
      cabs: 'Search for local trips, cabs, destinations...',
      packers: 'Search relocation, packing, moving services...'
    };
    const placeholder = placeholderMap[activePage] || placeholderMap.home;

    const placeholderKey = `search.${activePage === 'appliances' || activePage === 'cabs' || activePage === 'packers' ? activePage : 'home'}`;

    root.innerHTML = `
      <section class="app-search-bar-section" id="home-top">
        <div class="container">
          <div class="app-search-wrapper">
            <div class="app-search-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.4"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" class="app-search-input" placeholder="${placeholder}" data-i18n-placeholder="${placeholderKey}" id="header-search-input" autocomplete="off">
              <button type="button" class="app-search-clear-btn" id="header-search-clear-btn" title="Clear search" aria-label="Clear search" onclick="kwbApp.clearSearch()">✕</button>
              ${activePage !== 'home' ? `<a href="/" class="btn btn-sm btn-outline btn-pill" style="padding:0.35rem 0.7rem; font-size:0.75rem;" data-i18n="nav.backHome">← Home</a>` : ''}
              <button class="btn btn-sm btn-outline btn-pill" onclick="kwbLocations.openLocationModal()" style="padding:0.35rem 0.7rem; font-size:0.75rem;">
                📍 <span class="current-city-label">Soro</span>
              </button>
            </div>
            <div class="app-search-dropdown" id="header-search-dropdown" role="listbox" aria-label="Search suggestions"></div>
          </div>
        </div>
      </section>
    `;
  },

  mountCartDrawer() {
    const root = document.getElementById('app-cart-drawer-root');
    if (!root) return;

    root.innerHTML = `
      <div class="cart-drawer-overlay" id="cart-drawer-overlay" onclick="kwbBooking.closeDrawer()"></div>
      <div class="cart-drawer" id="cart-drawer">
        <div class="drawer-header">
          <div class="drawer-title-group">
            <span style="font-size: 1.4rem;">🛒</span>
            <h3 class="drawer-title"><span data-i18n="cart.title">My Orders & Cart</span> <span id="cart-header-count">(0)</span></h3>
          </div>
          <button class="drawer-close-btn" onclick="kwbBooking.closeDrawer()">✕</button>
        </div>

        <div class="drawer-body">
          <div class="empty-cart-state" id="cart-empty-state">
            <div class="empty-cart-icon">🧺</div>
            <h4 data-i18n="cart.emptyTitle">Your Cart is Empty</h4>
            <p data-i18n="cart.emptyMsg">Select a service or track your existing booking below.</p>
            <div class="flex gap-2 justify-center flex-wrap" style="margin-top:0.75rem;">
              <button class="btn btn-primary" onclick="kwbBooking.closeDrawer()" data-i18n="cart.exploreBtn">Explore Services ➔</button>
              <a href="/track" class="btn btn-outline" data-i18n="cart.trackBtn">📦 Track My Orders</a>
            </div>
          </div>

          <div id="cart-checkout-section" class="hidden" style="display:flex; flex-direction:column; gap:1.25rem;">
            <div class="cart-items-list" id="cart-items-container"></div>

            <div class="coupon-box" id="applied-coupon-wrapper">
              <div class="coupon-input-group">
                <input type="text" id="coupon-code-input" class="coupon-input" placeholder="Enter coupon (e.g. BHAISAFE)">
                <button class="btn btn-secondary btn-sm" onclick="kwbBooking.handleApplyCoupon()" data-i18n="cart.applyBtn">Apply</button>
              </div>
            </div>

            <div class="slot-picker-section">
              <div class="slot-heading" data-i18n="cart.dateHeading">📅 1. Select Scheduled Date</div>
              <div class="date-pill-group">
                <button class="date-pill-btn active" onclick="kwbBooking.selectDate('Today', new Date().toISOString().split('T')[0], this)">
                  <span class="date-pill-label">Today</span>
                  <span class="date-pill-value">Today</span>
                </button>
                <button class="date-pill-btn" onclick="kwbBooking.selectDate('Tomorrow', new Date(Date.now() + 86400000).toISOString().split('T')[0], this)">
                  <span class="date-pill-label">Tomorrow</span>
                  <span class="date-pill-value">Tomorrow</span>
                </button>
                <button class="date-pill-btn" onclick="kwbBooking.selectDate('Day After', new Date(Date.now() + 172800000).toISOString().split('T')[0], this)">
                  <span class="date-pill-label">In 2 Days</span>
                  <span class="date-pill-value">Next Day</span>
                </button>
              </div>

              <div class="slot-heading" style="margin-top:0.75rem;" data-i18n="cart.slotHeading">⏰ 2. Select Time Slot</div>
              <div class="time-slot-grid">
                <button class="time-slot-btn active" onclick="kwbBooking.selectTimeSlot('09:00 AM - 11:00 AM', this)">09:00 AM - 11:00 AM</button>
                <button class="time-slot-btn" onclick="kwbBooking.selectTimeSlot('11:00 AM - 01:00 PM', this)">11:00 AM - 01:00 PM</button>
                <button class="time-slot-btn" onclick="kwbBooking.selectTimeSlot('02:00 PM - 04:00 PM', this)">02:00 PM - 04:00 PM</button>
                <button class="time-slot-btn urgent" onclick="kwbBooking.selectTimeSlot('⚡ Express 45-Min Arrival', this)">⚡ Express 45-Min</button>
              </div>
            </div>

            <div style="background:var(--bg-main); padding:1rem; border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
              <div style="font-size:0.95rem; font-weight:800; margin-bottom:0.75rem;" data-i18n="cart.addressHeading">📍 3. Doorstep Delivery Address</div>
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input type="text" id="checkout-name" class="form-input" placeholder="Your name">
              </div>
              <div class="form-group">
                <label class="form-label">Mobile Number * (10 Digits)</label>
                <input type="tel" id="checkout-phone" class="form-input" placeholder="10-digit mobile number" inputmode="numeric">
              </div>
              <div class="form-group">
                <label class="form-label">House / Flat / Street Address *</label>
                <input type="text" id="checkout-address" class="form-input" placeholder="e.g. Plot 104, Main Bazar">
              </div>
              <div class="form-group">
                <label class="form-label">Locality / Landmark</label>
                <input type="text" id="checkout-locality" class="form-input checkout-locality-fill" placeholder="Locality">
              </div>
              <div class="form-group">
                <label class="form-label">Special Instructions (Optional)</label>
                <input type="text" id="checkout-notes" class="form-input" placeholder="Call before reaching">
              </div>
            </div>

            <div class="bill-breakdown-card">
              <div class="bill-row"><span data-i18n="cart.subtotal">Item Subtotal</span><span id="bill-subtotal">₹0</span></div>
              <div class="bill-row discount hidden" id="bill-discount-row"><span data-i18n="cart.discount">Coupon Discount</span><span id="bill-discount">- ₹0</span></div>
              <div class="bill-row"><span data-i18n="cart.safetyFee">Safety & Tool Sanitization Fee</span><span id="bill-safety-fee">₹29</span></div>
              <div class="bill-row total"><span data-i18n="cart.netPayable">Net Payable Amount</span><span id="bill-net-total">₹0</span></div>
            </div>

            <div>
              <div style="font-size:0.85rem; font-weight:700; margin-bottom:0.4rem;" data-i18n="cart.paymentMode">Payment Mode:</div>
              <div class="payment-toggle-group">
                <button class="payment-toggle-btn active" onclick="kwbBooking.selectPaymentMethod('pay_after_service', this)" data-i18n="cart.payAfter">💵 Pay After Service</button>
                <button class="payment-toggle-btn" onclick="kwbBooking.selectPaymentMethod('online_upi', this)" data-i18n="cart.payUpi">📱 Instant UPI</button>
              </div>
            </div>
          </div>
        </div>

        <div class="drawer-footer">
          <button class="btn btn-primary btn-lg" id="submit-booking-btn" onclick="kwbBooking.submitBooking()" data-i18n="cart.bookNowBtn">Book Bhaiya Now ➔</button>
          <div style="text-align:center; font-size:0.75rem; color:var(--text-muted);" data-i18n="cart.footerNote">
            🔒 100% Safe & Secure • Pay only after satisfied service
          </div>
        </div>
      </div>
    `;
  },

  mountFooter() {
    const root = document.getElementById('app-footer-root');
    if (!root) return;

    root.innerHTML = `
      <footer style="background: var(--navy-primary); color: #FFFFFF; padding: 3rem 0 2rem 0; border-top: 3px solid #FBBF24;">
        <div class="container">
          <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2rem; margin-bottom: 2rem;">
            <div>
              <div style="font-size:1.3rem; font-weight:900; color:#FFFFFF; margin-bottom:0.4rem;">
                Kaam Wale <span style="font-family:var(--font-family-script); color:#FBBF24;">bhaiya</span>
              </div>
              <div style="font-size:0.82rem; color:#FDE68A; margin-bottom:0.75rem;" data-i18n="footer.tagline">— Ghar ka kaam, bhaiya ke naam —</div>
              <p style="color:#CBD5E1; font-size:0.85rem; line-height:1.55;" data-i18n="footer.desc">
                Trusted Home Appliances Repair, Travel Cabs & Packers & Movers across 22 Odisha hubs @ ₹15/km.
              </p>
            </div>

            <div>
              <h4 style="color:#FBBF24; font-size:0.96rem; margin-bottom:0.85rem;" data-i18n="footer.servicesHeading">Services</h4>
              <ul style="color:#CBD5E1; font-size:0.86rem; display:flex; flex-direction:column; gap:0.45rem;">
                <li><a href="/appliances">Home Appliances (9)</a></li>
                <li><a href="/cabs">Travel Cab Service (₹15/km)</a></li>
                <li><a href="/packers">Packer & Movers (38 Items)</a></li>
                <li><a href="/#testimonials-section">Customer Rating & Reviews</a></li>
              </ul>
            </div>

            <div>
              <h4 style="color:#FBBF24; font-size:0.96rem; margin-bottom:0.85rem;" data-i18n="footer.helpHeading">Help & Account</h4>
              <ul style="color:#CBD5E1; font-size:0.86rem; display:flex; flex-direction:column; gap:0.45rem;">
                <li>📞 <a href="tel:+917008982174">+91 70089 82174</a></li>
                <li>💬 <a href="https://wa.me/917008982174" target="_blank">WhatsApp Help Centre</a></li>
                <li>📦 <a href="/track">My Orders / Track Booking</a></li>
                <li>🛠️ <a href="/support">Support & Pincode Check</a></li>
                <li>⚙️ <a href="/admin">Employee / Admin Login</a></li>
              </ul>
            </div>
          </div>

          <div style="border-top:1px solid rgba(255,255,255,0.12); padding-top:1.25rem; display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.75rem; font-size:0.78rem; color:#94A3B8;">
            <div>© 2026 Kaam Wale Bhaiya. Trusted Services • Better Living.</div>
            <div>22 Odisha Locations • ₹15/km Transportation Charge</div>
          </div>
        </div>
      </footer>

      <a href="https://wa.me/917008982174?text=Namaste%20Kaam%20Wale%20Bhaiya!%20I%20want%20to%20book%20a%20service." target="_blank" class="floating-whatsapp-btn" title="Chat on WhatsApp" id="floating-whatsapp">
        💬
      </a>
    `;
  },

  mountBottomNav(activePage) {
    const root = document.getElementById('app-bottom-nav-root');
    if (!root) return;

    root.innerHTML = `
      <nav class="mobile-bottom-nav" aria-label="Bottom Navigation">
        <a href="/" class="mobile-nav-item ${activePage === 'home' || activePage === 'appliances' || activePage === 'cabs' || activePage === 'packers' ? 'active' : ''}">
          <span class="mobile-nav-icon">🏠</span>
          <span data-i18n="bottomNav.home">Home</span>
        </a>
        <a href="/#testimonials-section" class="mobile-nav-item">
          <span class="mobile-nav-icon">☆</span>
          <span data-i18n="bottomNav.reviews">Customer Rating & Reviews</span>
        </a>
        <a href="javascript:void(0)" class="mobile-nav-item ${activePage === 'track' ? 'active' : ''}" onclick="kwbBooking.openDrawer()">
          <span class="mobile-nav-icon">📋</span>
          <span><span data-i18n="bottomNav.orders">My Orders</span> <span class="cart-count-badge" style="display:none;">0</span></span>
        </a>
      </nav>
    `;
  },

  openSideDrawer() {
    const overlay = document.getElementById('side-drawer-overlay');
    const panel = document.getElementById('side-drawer-panel');
    if (overlay && panel) {
      overlay.classList.add('active');
      panel.classList.add('active');
    }
  },

  closeSideDrawer() {
    const overlay = document.getElementById('side-drawer-overlay');
    const panel = document.getElementById('side-drawer-panel');
    if (overlay && panel) {
      overlay.classList.remove('active');
      panel.classList.remove('active');
    }
  },

  updateAuthUI(user) {
    const greeting = document.getElementById('drawer-user-greeting');
    const authLabel = document.getElementById('drawer-user-auth-label');
    const authSub = document.getElementById('drawer-user-auth-sub');
    const authItem = document.getElementById('drawer-user-auth-item');
    const empLabel = document.getElementById('drawer-employee-label');
    const logoutItem = document.getElementById('drawer-logout-item');

    if (user) {
      if (greeting) greeting.textContent = `Namaste, ${user.full_name}!`;
      if (authLabel) authLabel.textContent = `${user.full_name} (${user.role.toUpperCase()})`;
      if (authSub) authSub.textContent = `📞 ${user.phone}`;
      if (authItem) authItem.setAttribute('onclick', "window.location.href='/track'");
      if (empLabel && ['employee', 'admin'].includes(user.role)) {
        empLabel.textContent = 'Operations Dashboard';
      }
      if (logoutItem) logoutItem.classList.remove('hidden');
    } else {
      if (greeting) greeting.textContent = 'Ghar ka kaam, bhaiya ke naam';
      if (authLabel) authLabel.textContent = 'User Login';
      if (authSub) authSub.textContent = 'Save address & bookings';
      if (authItem) authItem.setAttribute('onclick', 'kwbModals.openUserLoginModal()');
      if (empLabel) empLabel.textContent = 'Employee Login';
      if (logoutItem) logoutItem.classList.add('hidden');
    }
  }
};
