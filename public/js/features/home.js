// Home Page Feature Module: Hero Carousel, 3 Signature Pillars, Popular Services, Reviews & Callback
window.kwbHome = {
  allCategories: [],
  allServices: [],
  currentSlide: 0,
  carouselTimer: null,

  mountHomeSections() {
    this.mountShowcaseAndPillars();
    this.mountPopularServicesSection();
    this.mountTestimonialsSection();
    this.mountEmergencyCallbackSection();
    this.startCarousel();
  },

  mountShowcaseAndPillars() {
    const root = document.getElementById('home-showcase-root');
    if (!root) return;

    root.innerHTML = `
      <div class="container">
        <div class="hero-carousel-wrapper">
          <div class="hero-slides-track" id="hero-slides-track">
            <div class="hero-slide">
              <div class="hero-slide-content">
                <div class="badge badge-amber" style="margin-bottom:0.55rem;" data-i18n="hero.badge">⭐ 4.9/5 Trusted Across 22 Odisha Hubs</div>
                <h1 class="hero-slide-title" data-i18n-html="hero.slide1Title">Your One Stop <br>Service Partner</h1>
                <p class="hero-slide-desc" data-i18n="hero.slide1Desc">
                  Home Appliances Repair & Installation | Packer & Mover | Cab Booking for Local Trips — Fixed ₹15/km transport rate.
                </p>
                <div class="flex gap-2 flex-wrap">
                  <a href="/appliances" class="btn btn-primary btn-pill" data-i18n="hero.bookAppliance">Book Appliance Service →</a>
                  <a href="/cabs" class="btn btn-amber btn-pill" data-i18n="hero.bookCab">Book Travel Cab</a>
                </div>
              </div>
              <div class="hero-slide-media">
                <img src="/assets/images/banner-appliances.jpg" alt="Kaam Wale Bhaiya Home Service Partner">
              </div>
            </div>

            <div class="hero-slide slide-navy">
              <div class="hero-slide-content">
                <div class="hero-priority-ribbon" data-i18n="hero.priorityRibbon">Your Work, Our Priority</div>
                <h2 class="hero-slide-title" data-i18n-html="hero.slide2Title">Trusted Services <br><span>at Your Doorstep</span></h2>
                <p class="hero-slide-desc" data-i18n="hero.slide2Desc">
                  Verified Bhaiyas serving Markona, Soro, Bhadrak, Charampa, Basudevpur & nearby towns in 30–45 minutes.
                </p>
                <div class="hero-slide-badges">
                  <div class="hero-slide-badge-item">
                    <span class="hero-slide-badge-circle">✓</span>
                    <span data-i18n="hero.verifiedPros">Verified Professionals</span>
                  </div>
                  <div class="hero-slide-badge-item">
                    <span class="hero-slide-badge-circle">🕒</span>
                    <span data-i18n="hero.onTimeService">On-Time Service</span>
                  </div>
                  <div class="hero-slide-badge-item">
                    <span class="hero-slide-badge-circle">₹</span>
                    <span data-i18n="hero.affordableRates">Affordable Rates (₹15/km)</span>
                  </div>
                </div>
              </div>
              <div class="hero-slide-media">
                <img src="/assets/images/hero.png" alt="Kaam Wale Bhaiya Technician" style="object-fit:contain; padding:1rem;">
              </div>
            </div>
          </div>

          <div class="hero-carousel-dots">
            <button class="carousel-dot active" onclick="kwbHome.goToSlide(0)" aria-label="Slide 1"></button>
            <button class="carousel-dot" onclick="kwbHome.goToSlide(1)" aria-label="Slide 2"></button>
          </div>
        </div>

        <!-- 3 Signature Pillar Cards (Each navigates to its dedicated segregated page) -->
        <div class="pillars-grid">
          <a href="/appliances" class="pillar-card pillar-blue">
            <div class="pillar-visual">
              <svg viewBox="0 0 180 120" width="160" height="108" fill="none">
                <rect x="18" y="16" width="52" height="92" rx="6" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
                <line x1="18" y1="48" x2="70" y2="48" stroke="#94A3B8" stroke-width="2"/>
                <rect x="86" y="12" width="76" height="24" rx="5" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
                <rect x="52" y="54" width="54" height="58" rx="6" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
                <circle cx="79" cy="86" r="16" fill="#DBEAFE" stroke="#475569" stroke-width="2.5"/>
                <rect x="116" y="64" width="46" height="32" rx="4" fill="#1E293B"/>
                <rect x="122" y="70" width="26" height="20" rx="2" fill="#38BDF8" opacity="0.5"/>
              </svg>
            </div>
            <div>
              <div class="pillar-title" data-i18n="pillars.appliancesTitle">Home Appliances Service</div>
              <div class="pillar-subtitle" data-i18n="pillars.appliancesSub">Repair & Installation for all major brands</div>
            </div>
            <div class="pillar-footer">
              <span class="pillar-rate-tag" data-i18n="pillars.appliancesTag">9 Services • GPS</span>
              <span class="pillar-arrow-btn">→</span>
            </div>
          </a>

          <a href="/packers" class="pillar-card pillar-cream">
            <div class="pillar-visual">
              <svg viewBox="0 0 180 120" width="160" height="108" fill="none">
                <rect x="14" y="24" width="84" height="58" rx="6" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
                <path d="M98 42h30l14 18v22H98V42z" fill="#1D4ED8"/>
                <path d="M104 48h20l8 12h-28V48z" fill="#BAE6FD"/>
                <circle cx="40" cy="86" r="11" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
                <circle cx="122" cy="86" r="11" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
                <rect x="54" y="64" width="28" height="24" rx="2" fill="#D97706" stroke="#78350F" stroke-width="1.5"/>
                <rect x="82" y="70" width="22" height="18" rx="2" fill="#FBBF24" stroke="#78350F" stroke-width="1.5"/>
              </svg>
            </div>
            <div>
              <div class="pillar-title" data-i18n="pillars.packersTitle">Parker & Movers</div>
              <div class="pillar-subtitle" data-i18n="pillars.packersSub">Safe Packing, Secure Moving</div>
            </div>
            <div class="pillar-footer">
              <span class="pillar-rate-tag" data-i18n="pillars.packersTag">38 Items • ₹15/km</span>
              <span class="pillar-arrow-btn">→</span>
            </div>
          </a>

          <a href="/cabs" class="pillar-card pillar-mint">
            <div class="pillar-visual">
              <svg viewBox="0 0 180 120" width="160" height="108" fill="none">
                <circle cx="126" cy="30" r="14" fill="#10B981" opacity="0.2"/>
                <path d="M126 16c-6 0-11 5-11 11 0 8 11 18 11 18s11-10 11-18c0-6-5-11-11-11z" fill="#059669"/>
                <circle cx="126" cy="27" r="4" fill="#FFFFFF"/>
                <path d="M24 84l10-22 22-18h54l22 18 14 6v16H24z" fill="#FBBF24" stroke="#B45309" stroke-width="2"/>
                <path d="M58 48h26v14H40l18-14z" fill="#E0F2FE"/>
                <path d="M88 48h20l18 14H88V48z" fill="#E0F2FE"/>
                <rect x="70" y="36" width="24" height="8" rx="2" fill="#0D2B5B"/>
                <circle cx="52" cy="86" r="12" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
                <circle cx="124" cy="86" r="12" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
              </svg>
            </div>
            <div>
              <div class="pillar-title" data-i18n="pillars.cabsTitle">Travel Cab Service</div>
              <div class="pillar-subtitle" data-i18n="pillars.cabsSub">Local Trip Plans & City Rides</div>
            </div>
            <div class="pillar-footer">
              <span class="pillar-rate-tag" data-i18n="pillars.cabsTag">5 Vehicles • ₹15/km</span>
              <span class="pillar-arrow-btn">→</span>
            </div>
          </a>
        </div>

        <!-- 4-Column Trust Strip -->
        <div class="trust-strip-card">
          <div class="trust-strip-item">
            <div class="trust-strip-icon">🔧</div>
            <div class="trust-strip-label" data-i18n="trust.expertTechs">Expert Technicians</div>
          </div>
          <div class="trust-strip-item">
            <div class="trust-strip-icon">🛡️</div>
            <div class="trust-strip-label" data-i18n="trust.safeService">Safe & Secure Service</div>
          </div>
          <div class="trust-strip-item">
            <div class="trust-strip-icon">🕒</div>
            <div class="trust-strip-label" data-i18n="trust.onTime">On-Time Service</div>
          </div>
          <div class="trust-strip-item">
            <div class="trust-strip-icon">👍</div>
            <div class="trust-strip-label" data-i18n="trust.affordable">Affordable ₹15/km</div>
          </div>
        </div>
      </div>

      <!-- 22 Locations Coverage Ribbon -->
      <div class="coverage-ribbon">
        <div class="container coverage-ribbon-content">
          <div class="coverage-heading">
            <span data-i18n="coverage.heading">📍 22 Hubs (₹15/km):</span>
          </div>
          <div class="coverage-cities-list" id="coverage-cities-pills"></div>
        </div>
      </div>
    `;
  },

  mountPopularServicesSection() {
    const root = document.getElementById('popular-services-root');
    if (!root) return;

    root.innerHTML = `
      <div class="container">
        <div class="flex items-center justify-between flex-wrap gap-2" style="margin-bottom:1.25rem;">
          <div>
            <h2 style="font-size:1.35rem; font-weight:800; color:var(--navy-primary);" data-i18n="popular.title">Popular Services</h2>
            <p style="font-size:0.84rem; color:var(--text-secondary);" data-i18n="popular.subtitle">Tap ADD+ for express cart booking or click any card for details</p>
          </div>
          <button class="btn btn-outline btn-sm btn-pill" onclick="kwbHome.handleCategoryClick('all')" data-i18n="popular.viewAll">View All ›</button>
        </div>

        <div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(min(115px, 100%), 1fr)); gap: 0.75rem; margin-bottom: 1.5rem;" id="category-grid-container"></div>

        <div class="popular-services-grid" id="services-cards-grid"></div>

        <div class="need-help-navy-banner" style="margin-top:2.25rem;">
          <div class="need-help-left">
            <div class="need-help-phone-circle">📞</div>
            <div>
              <h3 style="color:#FFFFFF; font-size:1.25rem; font-weight:800;" data-i18n="needHelp.title">Need Help?</h3>
              <p style="color:#CBD5E1; font-size:0.88rem;" data-i18n="needHelp.desc">We are just a call away! Instant support across all 22 Odisha towns.</p>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <div class="yellow-brush-pill" style="margin-bottom:0;" data-i18n="needHelp.pill">Quick Service • Reliable Support</div>
            <a href="tel:+917008982174" class="btn btn-amber btn-pill">📞 +91 70089 82174</a>
            <a href="https://wa.me/917008982174" target="_blank" class="btn btn-whatsapp btn-pill" data-i18n="needHelp.whatsapp">💬 WhatsApp</a>
          </div>
        </div>
      </div>
    `;
  },

  mountTestimonialsSection() {
    const root = document.getElementById('testimonials-section');
    if (!root) return;

    root.innerHTML = `
      <div class="container">
        <div class="section-header">
          <span class="section-tag" data-i18n="reviews.tag">Customer Rating & Reviews</span>
          <h2 class="section-title" data-i18n="reviews.title">Loved Across Markona, Soro & Bhadrak</h2>
          <p class="section-subtitle" data-i18n="reviews.subtitle">4.9/5 average rating from verified Odisha families & verified Bhaiyas.</p>
        </div>

        <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 1rem; margin-bottom: 2.5rem;" id="testimonials-container"></div>

        <h3 style="font-size:1.2rem; font-weight:800; color:var(--navy-primary); margin-bottom:1rem;" data-i18n="reviews.bhaiyasTitle">Meet Our Top Verified Bhaiyas</h3>
        <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 1rem;" id="featured-bhaiyas-container"></div>
      </div>
    `;
  },

  mountEmergencyCallbackSection() {
    const root = document.getElementById('emergency-callback-root');
    if (!root) return;

    root.innerHTML = `
      <div class="container" style="margin-bottom: 3rem;">
        <div style="background: #FFFFFF; border-radius: var(--radius-xl); padding: 1.25rem; border: 1.5px solid #DCE5F2; box-shadow: var(--shadow-md); display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 1.5rem; align-items: center;">
          <div>
            <span class="badge badge-red" style="margin-bottom: 0.5rem;" data-i18n="callback.badge">🚨 15-MINUTE EMERGENCY CALLBACK</span>
            <h3 style="font-size: 1.55rem; margin-bottom: 0.5rem;" data-i18n="callback.title">Need an Urgent Technician or Custom Quote?</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.1rem;" data-i18n="callback.desc">
              Enter your details and our Odisha operations team will call you back within 15 minutes!
            </p>
            <div class="flex items-center gap-2 flex-wrap">
              <a href="https://wa.me/917008982174?text=Namaste%20Kaam%20Wale%20Bhaiya!%20I%20need%20urgent%20service." target="_blank" class="btn btn-whatsapp btn-pill" data-i18n="callback.whatsappBtn">💬 WhatsApp Us</a>
              <a href="tel:+917008982174" class="btn btn-outline btn-pill">📞 +91 70089 82174</a>
            </div>
          </div>

          <div style="background: var(--bg-main); padding: 1.25rem; border-radius: var(--radius-lg); border: 1px solid #E2E8F0;">
            <div class="form-group">
              <label class="form-label" data-i18n="callback.nameLabel">Your Name</label>
              <input type="text" id="support-name" class="form-input" placeholder="e.g. Ramesh Chandra Mohapatra">
            </div>
            <div class="form-group">
              <label class="form-label" data-i18n="callback.phoneLabel">Phone Number (10 Digits)</label>
              <input type="tel" id="support-phone" class="form-input" placeholder="e.g. 9861012345" inputmode="numeric">
            </div>
            <div class="form-group">
              <label class="form-label" data-i18n="callback.cityLabel">Select Odisha Location Hub</label>
              <select id="support-city" class="form-select"></select>
            </div>
            <div class="form-group">
              <label class="form-label" data-i18n="callback.issueLabel">Service Needed / Problem Description</label>
              <textarea id="support-message" class="form-textarea" placeholder="Briefly describe what needs to be fixed..."></textarea>
            </div>
            <button class="btn btn-primary btn-lg" onclick="kwbSupport.submitCallbackRequest()" style="width: 100%;" data-i18n="callback.submitBtn">
              Request 15-Min Callback ➔
            </button>
          </div>
        </div>
      </div>
    `;
  },

  startCarousel() {
    if (this.carouselTimer) clearInterval(this.carouselTimer);
    this.carouselTimer = setInterval(() => {
      this.goToSlide((this.currentSlide + 1) % 2);
    }, 5500);

    const wrapper = document.querySelector('.hero-carousel-wrapper');
    if (wrapper && !wrapper.dataset.swipeBound) {
      wrapper.dataset.swipeBound = 'true';
      let startX = 0;
      wrapper.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) startX = e.touches[0].clientX;
      }, { passive: true });
      wrapper.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) {
          this.goToSlide((this.currentSlide + 1) % 2);
          this.startCarousel();
        }
      }, { passive: true });
    }
  },

  goToSlide(idx) {
    this.currentSlide = idx;
    const track = document.getElementById('hero-slides-track');
    if (track) track.style.transform = `translateX(-${idx * 100}%)`;
    document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === idx);
    });
  },

  async loadCatalogAndReviews() {
    try {
      const [catRes, srvRes] = await Promise.all([
        window.kwbApi.getCategories(),
        window.kwbApi.getServices()
      ]);

      if (catRes.success) {
        this.allCategories = catRes.data;
        this.renderCategories();
      }

      if (srvRes.success && srvRes.data) {
        this.allServices = srvRes.data;
        window.kwbCachedServices = srvRes.data;
        this.renderServices(this.allServices);
      }

      this.loadTestimonials();
      this.loadFeaturedBhaiyas();
    } catch (e) {
      console.error('Failed loading home catalog:', e);
    }
  },

  renderCategories() {
    const grid = document.getElementById('category-grid-container');
    if (!grid) return;

    grid.innerHTML = this.allCategories.map(cat => {
      const isActive = window.kwbState.activeCategory === cat.id;
      return window.kwbComponents.renderCategoryCard(cat, isActive);
    }).join('');

    grid.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', () => {
        this.handleCategoryClick(card.getAttribute('data-category-id'));
      });
    });
  },

  handleCategoryClick(catId) {
    if (catId === 'cat-appliances') { window.location.href = '/appliances'; return; }
    if (catId === 'cat-travel-cabs') { window.location.href = '/cabs'; return; }
    if (catId === 'cat-packers-movers') { window.location.href = '/packers'; return; }

    window.kwbState.activeCategory = (window.kwbState.activeCategory === catId) ? 'all' : catId;
    this.renderCategories();
    this.filterServices();
  },

  filterServices() {
    let filtered = [...this.allServices];
    const q = (window.kwbState.searchQuery || '').trim().toLowerCase();

    if (!q && window.kwbState.activeCategory && window.kwbState.activeCategory !== 'all') {
      filtered = filtered.filter(s => s.category_id === window.kwbState.activeCategory);
    }
    if (q) {
      filtered = filtered
        .map(s => {
          const inclusions = Array.isArray(s.inclusions) ? s.inclusions.join(' ') : '';
          const score = window.kwbSearch
            ? window.kwbSearch.score(q, `${s.name} ${s.name_odia || ''}`, `${s.short_description || ''} ${inclusions} ${s.category_id || ''}`)
            : (`${s.name} ${s.name_odia || ''} ${s.short_description || ''} ${inclusions}`.toLowerCase().includes(q) ? 1 : 0);
          return { s, score };
        })
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(x => x.s);
    }
    this.renderServices(filtered, q);
  },

  renderServices(servicesList, searchQuery = '') {
    const container = document.getElementById('services-cards-grid');
    if (!container) return;

    const q = (searchQuery || window.kwbState.searchQuery || '').trim().toLowerCase();
    let pillarCardsHtml = '';
    if (q && window.kwbSearch) {
      const dedicatedPillars = [
        {
          href: '/cabs',
          theme: 'pillar-mint',
          badge: '🚖 Travel Cab & Car Rental',
          title: 'Travel Cab Service (₹15/km)',
          desc: 'Book Cars (5/7/9 Seater Sedan, Ertiga, Bolero), Tempo Traveller & Autorickshaw across 22 Odisha hubs.',
          cta: 'Browse Cars & Cabs →',
          keywords: 'car cars cab cabs taxi sedan hatchback suv ertiga bolero swift dzire traveller auto autorickshaw trip outstation airport ride driver gadi'
        },
        {
          href: '/packers',
          theme: 'pillar-cream',
          badge: '🚚 Home Shifting & Movers',
          title: 'Packer & Movers Service (₹15/km)',
          desc: 'Safe packing & shifting for furniture, fridge, bed, godrej, TV, sofa & bikes with instant quote.',
          cta: 'Calculate Moving Quote →',
          keywords: 'pack packer packers move mover movers shifting relocate luggage furniture bed godrej almirah almira cupboard tv sofa bike transport'
        },
        {
          href: '/appliances',
          theme: 'pillar-blue',
          badge: '🔧 9 Doorstep Appliances',
          title: 'Home Appliances Repair & Installation',
          desc: 'AC, Fridge, Washing Machine, Geyser, Chimney, Microwave, RO Water Purifier, Fan & Cooler with Phone GPS.',
          cta: 'Book Appliance Service →',
          keywords: 'appliance appliances ac air conditioner fridge refrigerator washing machine geyser heater chimney microwave oven ro water purifier fan cooler'
        }
      ];
      const matchedPillars = dedicatedPillars
        .map(p => ({ p, score: window.kwbSearch.score(q, p.title, `${p.desc} ${p.keywords}`) }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score);

      pillarCardsHtml = matchedPillars.map(({ p }) => `
        <a href="${p.href}" class="service-rate-card" style="border: 2px solid var(--navy-primary); background: #F8FBFF;">
          <div class="service-card-body" style="justify-content: space-between; gap: 0.75rem;">
            <div>
              <div class="badge badge-amber" style="margin-bottom: 0.5rem;">${p.badge}</div>
              <h3 class="service-card-title" style="font-size: 1.08rem;">${p.title}</h3>
              <p class="service-card-desc" style="-webkit-line-clamp: 3; margin-top: 0.35rem;">${p.desc}</p>
            </div>
            <div class="service-card-footer">
              <span class="price-current" style="font-size: 0.9rem; color: var(--accent-blue);">Dedicated Booking</span>
              <span class="btn btn-primary btn-sm btn-pill">${p.cta}</span>
            </div>
          </div>
        </a>
      `).join('');
    }

    if (servicesList.length === 0 && !pillarCardsHtml) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; background:#FFFFFF; border-radius:var(--radius-lg); border: 1px dashed var(--border-subtle);">
          <div style="font-size:2rem; margin-bottom:0.4rem;">🔍</div>
          <h3>No matching services</h3>
          <p style="color:var(--text-muted); margin-top:0.25rem; margin-bottom:1rem;">Try searching AC, Car, Cab, Fridge, or Packers above.</p>
          <button type="button" class="btn btn-outline btn-sm btn-pill" onclick="kwbApp.clearSearch()">Clear Search</button>
        </div>
      `;
      return;
    }

    container.innerHTML = pillarCardsHtml + servicesList.map(srv => window.kwbComponents.renderServiceCard(srv)).join('');
    this.bindServiceCardEvents();
  },

  bindServiceCardEvents() {
    const container = document.getElementById('services-cards-grid');
    if (!container) return;

    container.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.kwbBooking.handleQuickAdd(btn.getAttribute('data-id'));
      });
    });

    container.querySelectorAll('.qty-minus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.kwbState.updateQuantity(btn.getAttribute('data-id'), -1);
      });
    });

    container.querySelectorAll('.qty-plus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.kwbState.updateQuantity(btn.getAttribute('data-id'), 1);
      });
    });

    container.querySelectorAll('.service-rate-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.qty-stepper') || e.target.closest('.add-to-cart-btn')) return;
        const srv = this.allServices.find(s => s.id === card.getAttribute('data-service-id'));
        if (srv) window.kwbUi.openModal(window.kwbComponents.renderServiceDetailModal(srv));
      });
    });
  },

  async loadTestimonials() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;

    try {
      const res = await window.kwbApi.getReviews();
      if (res.success && res.data) {
        container.innerHTML = res.data.map(r => `
          <div class="card" style="padding:1.25rem; display:flex; flex-direction:column; justify-content:space-between; height:100%;">
            <div>
              <div class="flex items-center justify-between" style="margin-bottom:0.6rem;">
                <div style="font-weight:800; font-size:1rem; color:var(--navy-primary);">${r.customer_name}</div>
                <div class="rating-star-pill">★ ${r.rating}.0</div>
              </div>
              <div style="font-size:0.78rem; color:var(--text-amber); font-weight:700; margin-bottom:0.6rem;">📍 ${r.city} • ${r.service_name}</div>
              <p style="font-size:0.88rem; color:var(--text-secondary); line-height:1.55;">"${r.comment}"</p>
            </div>
            <div style="margin-top:0.85rem; padding-top:0.6rem; border-top:1px dashed var(--border-subtle); font-size:0.74rem; color:var(--accent-green); font-weight:700;">
              ✓ Verified Doorstep Customer
            </div>
          </div>
        `).join('');
      }
    } catch (e) {
      console.warn('Could not load testimonials', e);
    }
  },

  async loadFeaturedBhaiyas() {
    const container = document.getElementById('featured-bhaiyas-container');
    if (!container) return;

    try {
      const res = await window.kwbApi.getTechnicians();
      if (res.success && res.data) {
        container.innerHTML = res.data.slice(0, 4).map(tech => `
          <div class="card" style="padding:1.1rem; display:flex; align-items:center; gap:0.9rem;">
            <img src="${tech.photo_url}" style="width:58px; height:58px; border-radius:50%; object-fit:cover; border:2px solid #FBBF24;" alt="${tech.name}">
            <div style="flex:1;">
              <div class="flex items-center gap-2 flex-wrap">
                <span style="font-weight:800; font-size:0.96rem; color:var(--navy-primary);">${tech.name}</span>
                <span class="badge badge-green" style="font-size:0.66rem;">Verified</span>
              </div>
              <div style="font-size:0.78rem; color:var(--text-secondary); margin-top:0.15rem;">${tech.specialty}</div>
              <div style="font-size:0.76rem; color:var(--text-muted); margin-top:0.25rem;">
                📍 ${tech.city_name || 'Odisha'} • ⭐ ${tech.rating} (${tech.jobs_completed}+ jobs)
              </div>
            </div>
          </div>
        `).join('');
      }
    } catch (e) {
      console.warn('Could not load bhaiyas', e);
    }
  }
};
