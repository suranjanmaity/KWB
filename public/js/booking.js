// Booking & Checkout Flow Logic
const booking = {
  drawerOpen: false,

  openDrawer() {
    this.drawerOpen = true;
    const overlay = document.getElementById('cart-drawer-overlay');
    const drawer = document.getElementById('cart-drawer');
    if (overlay && drawer) {
      overlay.classList.add('active');
      drawer.classList.add('active');
      this.renderCart();
    }
  },

  closeDrawer() {
    this.drawerOpen = false;
    const overlay = document.getElementById('cart-drawer-overlay');
    const drawer = document.getElementById('cart-drawer');
    if (overlay && drawer) {
      overlay.classList.remove('active');
      drawer.classList.remove('active');
    }
  },

  // Add from service card
  handleQuickAdd(serviceId) {
    const srv = (window.kwbCachedServices || []).find(s => s.id === serviceId);
    if (srv) {
      window.kwbState.addToCart(srv);
      window.kwbComponents.showToast(`Added '${srv.name}' to cart!`);
      if (window.kwbUi && window.kwbUi.closeModal) window.kwbUi.closeModal();
      this.renderCart();
    }
  },

  // Render Cart inside Drawer
  renderCart() {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const emptyState = document.getElementById('cart-empty-state');
    const checkoutSection = document.getElementById('cart-checkout-section');
    const headerCount = document.getElementById('cart-header-count');

    if (!cartItemsContainer) return;

    const count = window.kwbState.getCartTotalCount();
    if (headerCount) headerCount.textContent = `(${count})`;

    if (window.kwbState.cart.length === 0) {
      cartItemsContainer.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      if (checkoutSection) checkoutSection.classList.add('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (checkoutSection) checkoutSection.classList.remove('hidden');

    cartItemsContainer.innerHTML = window.kwbState.cart.map(item => `
      <div class="cart-item-row">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.service.name}</div>
          <div class="cart-item-price-unit">₹${item.service.price} each</div>
        </div>
        <div class="cart-item-actions">
          <div class="qty-stepper">
            <button class="qty-btn" onclick="kwbBooking.handleQuantityChange('${item.service.id}', -1)">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" onclick="kwbBooking.handleQuantityChange('${item.service.id}', 1)">+</button>
          </div>
          <div class="cart-item-total">₹${item.service.price * item.quantity}</div>
        </div>
      </div>
    `).join('');

    this.renderBill();
  },

  handleQuantityChange(serviceId, delta) {
    window.kwbState.updateQuantity(serviceId, delta);
    this.renderCart();
  },

  // Apply Coupon
  async handleApplyCoupon() {
    const input = document.getElementById('coupon-code-input');
    if (!input || !input.value.trim()) {
      window.kwbComponents.showToast('Please enter a coupon code', 'error');
      return;
    }

    const code = input.value.trim().toUpperCase();
    const subtotal = window.kwbState.getCartSubtotal();

    try {
      const res = await window.kwbApi.validateCoupon(code, subtotal);
      if (res.success) {
        window.kwbState.appliedCoupon = {
          code: res.data.code,
          discount_type: res.data.discount_type,
          discount_value: res.data.discount_amount,
          min_order_amount: 0
        };
        window.kwbState.saveCart();
        window.kwbComponents.showToast(res.message, 'success');
        this.renderBill();
      } else {
        window.kwbComponents.showToast(res.message, 'error');
      }
    } catch (e) {
      window.kwbComponents.showToast('Failed to validate coupon', 'error');
    }
  },

  removeCoupon() {
    window.kwbState.appliedCoupon = null;
    window.kwbState.saveCart();
    window.kwbComponents.showToast('Coupon removed');
    this.renderBill();
  },

  // Update Bill Details
  renderBill() {
    const bill = window.kwbState.getBillDetails();

    const subtotalEl = document.getElementById('bill-subtotal');
    const discountEl = document.getElementById('bill-discount');
    const discountRow = document.getElementById('bill-discount-row');
    const safetyFeeEl = document.getElementById('bill-safety-fee');
    const netTotalEl = document.getElementById('bill-net-total');
    const couponWrapper = document.getElementById('applied-coupon-wrapper');

    if (subtotalEl) subtotalEl.textContent = `₹${bill.subtotal}`;
    if (safetyFeeEl) safetyFeeEl.textContent = `₹${bill.safetyFee}`;
    if (netTotalEl) netTotalEl.textContent = `₹${bill.netPayable}`;

    if (bill.discount > 0) {
      if (discountRow) discountRow.classList.remove('hidden');
      if (discountEl) discountEl.textContent = `- ₹${bill.discount}`;
    } else {
      if (discountRow) discountRow.classList.add('hidden');
    }

    if (couponWrapper) {
      if (bill.couponCode) {
        couponWrapper.innerHTML = `
          <div class="coupon-applied-pill">
            <span>🎉 Coupon <strong>${bill.couponCode}</strong> applied (₹${bill.discount} OFF)</span>
            <button class="btn btn-sm" onclick="kwbBooking.removeCoupon()" style="color: #DC2626; font-size: 0.8rem;">Remove</button>
          </div>
        `;
      } else {
        couponWrapper.innerHTML = `
          <div class="coupon-input-group">
            <input type="text" id="coupon-code-input" class="coupon-input" placeholder="Enter coupon (e.g. BHAISAFE)">
            <button class="btn btn-secondary btn-sm" onclick="kwbBooking.handleApplyCoupon()">Apply</button>
          </div>
        `;
      }
    }
  },

  // Slot Selection Handlers
  selectDate(label, dateValue, btnElement) {
    window.kwbState.selectedSlot.dateLabel = label;
    window.kwbState.selectedSlot.dateValue = dateValue;

    document.querySelectorAll('.date-pill-btn').forEach(b => b.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
  },

  selectTimeSlot(timeSlot, btnElement) {
    window.kwbState.selectedSlot.timeSlot = timeSlot;

    document.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
  },

  selectPaymentMethod(method, btnElement) {
    window.kwbState.paymentMethod = method;

    document.querySelectorAll('.payment-toggle-btn').forEach(b => b.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
  },

  // Submit Booking Form
  async submitBooking() {
    const nameInput = document.getElementById('checkout-name');
    const phoneInput = document.getElementById('checkout-phone');
    const addressInput = document.getElementById('checkout-address');
    const localityInput = document.getElementById('checkout-locality');
    const landmarkInput = document.getElementById('checkout-landmark');
    const notesInput = document.getElementById('checkout-notes');

    if (!nameInput || !nameInput.value.trim()) {
      window.kwbComponents.showToast('Please enter your full name', 'error');
      nameInput.focus();
      return;
    }

    if (!phoneInput || !phoneInput.value.trim() || phoneInput.value.trim().length < 10) {
      window.kwbComponents.showToast('Please enter a valid 10-digit mobile number', 'error');
      phoneInput.focus();
      return;
    }

    if (!addressInput || !addressInput.value.trim()) {
      window.kwbComponents.showToast('Please enter your house/flat address', 'error');
      addressInput.focus();
      return;
    }

    const submitBtn = document.getElementById('submit-booking-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Confirming Booking...';
    }

    const payload = {
      customer_name: nameInput.value.trim(),
      customer_phone: phoneInput.value.trim(),
      city_id: window.kwbState.selectedCity.id,
      locality: localityInput ? localityInput.value.trim() : window.kwbState.selectedCity.locality,
      pincode: window.kwbState.selectedCity.pincode || '751024',
      address_line: addressInput.value.trim(),
      landmark: landmarkInput ? landmarkInput.value.trim() : '',
      scheduled_date: window.kwbState.selectedSlot.dateValue,
      time_slot: window.kwbState.selectedSlot.timeSlot,
      items: window.kwbState.cart.map(i => ({ service_id: i.service.id, quantity: i.quantity })),
      coupon_code: window.kwbState.appliedCoupon ? window.kwbState.appliedCoupon.code : null,
      payment_method: window.kwbState.paymentMethod,
      notes: notesInput ? notesInput.value.trim() : ''
    };

    try {
      const res = await window.kwbApi.createBooking(payload);
      if (res.success) {
        window.kwbState.clearCart();
        this.closeDrawer();

        // Show Success Modal
        this.showConfirmationModal(res.data);
      } else {
        window.kwbComponents.showToast(res.message || 'Failed to place booking', 'error');
      }
    } catch (e) {
      window.kwbComponents.showToast('Network error while booking. Please try again.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Book Bhaiya Now';
      }
    }
  },

  showConfirmationModal(bookingData) {
    const modalContent = `
      <div class="modal-header" style="background:#FFFBEB; border-bottom:2px solid #F59E0B;">
        <div class="flex items-center gap-2">
          <span style="font-size:1.8rem;">🎉</span>
          <div>
            <h3 class="modal-title" style="color:#B45309;">Booking Confirmed!</h3>
            <div style="font-size:0.85rem; color:#78350F;">ଆପଣଙ୍କ ବୁକିଂ ସଫଳ ହେଲା!</div>
          </div>
        </div>
        <button class="modal-close-btn" onclick="kwbUi.closeModal()">✕</button>
      </div>
      <div class="modal-body" style="text-align:center; padding: 2rem 1.5rem;">
        <div style="background:var(--secondary); color:#FFFFFF; border-radius:var(--radius-lg); padding:1.25rem; margin-bottom:1.5rem;">
          <div style="font-size:0.8rem; color:#94A3B8; text-transform:uppercase;">Your Booking ID</div>
          <div style="font-size:1.6rem; font-weight:900; color:#FEF3C7; letter-spacing:1px; margin: 4px 0;">${bookingData.id}</div>
          <div class="badge badge-green" style="margin-top:4px;">Status: ${bookingData.status.toUpperCase()}</div>
        </div>

        <div style="background:#FFFBEB; border:1.5px dashed #F59E0B; border-radius:var(--radius-md); padding:1rem; margin-bottom:1.5rem;">
          <div style="font-size:0.75rem; font-weight:800; color:#B45309; text-transform:uppercase;">Safety Start OTP (Share with Bhaiya)</div>
          <div style="font-size:2rem; font-weight:900; letter-spacing:6px; color:#0F172A; margin: 6px 0;">${bookingData.safety_otp}</div>
          <div style="font-size:0.75rem; color:#64748B;">Do not share OTP until the Bhaiya arrives at your doorstep.</div>
        </div>

        ${bookingData.technician ? `
          <div class="assigned-bhaiya-card" style="margin-bottom:1.5rem; text-align:left;">
            <img src="${bookingData.technician.photo_url}" class="bhaiya-avatar-large" alt="${bookingData.technician.name}">
            <div class="bhaiya-details">
              <div class="bhaiya-name-row">
                <span class="bhaiya-name">${bookingData.technician.name}</span>
                <span class="badge badge-green">✓ Verified</span>
              </div>
              <div class="bhaiya-specialty">${bookingData.technician.specialty}</div>
              <div class="bhaiya-stats-row">
                <span>⭐ ${bookingData.technician.rating} Rating</span>
                <span>•</span>
                <span>📞 ${bookingData.technician.phone}</span>
              </div>
            </div>
          </div>
        ` : ''}

        <p style="font-size:0.95rem; color:var(--text-secondary); margin-bottom:1.5rem;">
          Our technician will arrive on <strong>${bookingData.scheduled_date}</strong> during <strong>${bookingData.time_slot}</strong> in <strong>${bookingData.locality}</strong>.
        </p>

        <div class="flex gap-2 justify-center flex-wrap">
          <a href="/track?id=${bookingData.id}" class="btn btn-secondary">Track Live Status ➔</a>
          <button class="btn btn-outline" onclick="kwbUi.closeModal()">Done</button>
        </div>
      </div>
    `;

    if (window.kwbUi && window.kwbUi.openModal) {
      window.kwbUi.openModal(modalContent);
    }
  }
};

window.kwbBooking = booking;
