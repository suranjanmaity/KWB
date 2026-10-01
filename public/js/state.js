// Reactive State Store for Kaam Wale Bhaiya
const state = {
  selectedCity: {
    id: 'loc-bhubaneswar',
    name: 'Bhubaneswar',
    nameOdia: 'ଭୁବନେଶ୍ୱର',
    locality: 'Patia, Bhubaneswar',
    pincode: '751024',
    eta: 30
  },
  cart: [],
  appliedCoupon: null,
  activeCategory: 'all',
  searchQuery: '',
  selectedSlot: {
    dateLabel: 'Today',
    dateValue: new Date().toISOString().split('T')[0],
    timeSlot: '10:00 AM - 12:00 PM'
  },
  paymentMethod: 'pay_after_service', // or 'online_upi'
  
  // Cart management methods
  addToCart(service) {
    const existing = this.cart.find(item => item.service.id === service.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({ service, quantity: 1 });
    }
    this.saveCart();
    this.notify('cartUpdated');
  },

  updateQuantity(serviceId, delta) {
    const idx = this.cart.findIndex(item => item.service.id === serviceId);
    if (idx !== -1) {
      this.cart[idx].quantity += delta;
      if (this.cart[idx].quantity <= 0) {
        this.cart.splice(idx, 1);
      }
    }
    this.saveCart();
    this.notify('cartUpdated');
  },

  getServiceQuantity(serviceId) {
    const item = this.cart.find(i => i.service.id === serviceId);
    return item ? item.quantity : 0;
  },

  clearCart() {
    this.cart = [];
    this.appliedCoupon = null;
    this.saveCart();
    this.notify('cartUpdated');
  },

  getCartSubtotal() {
    return this.cart.reduce((sum, item) => sum + (item.service.price * item.quantity), 0);
  },

  getCartTotalCount() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  },

  getBillDetails() {
    const subtotal = this.getCartSubtotal();
    const safetyFee = subtotal > 0 ? 29 : 0;
    let discount = 0;

    if (this.appliedCoupon && subtotal >= (this.appliedCoupon.min_order_amount || 0)) {
      if (this.appliedCoupon.discount_type === 'percentage') {
        discount = (subtotal * this.appliedCoupon.discount_value) / 100;
        if (this.appliedCoupon.max_discount && discount > this.appliedCoupon.max_discount) {
          discount = this.appliedCoupon.max_discount;
        }
      } else {
        discount = this.appliedCoupon.discount_value;
      }
      discount = Math.min(discount, subtotal);
    }

    const netPayable = Math.max(0, subtotal - discount + safetyFee);

    return {
      subtotal,
      safetyFee,
      discount: parseFloat(discount.toFixed(2)),
      netPayable: parseFloat(netPayable.toFixed(2)),
      couponCode: this.appliedCoupon ? this.appliedCoupon.code : null
    };
  },

  // City & Location
  setCity(cityObj) {
    this.selectedCity = { ...this.selectedCity, ...cityObj };
    localStorage.setItem('kwb_city', JSON.stringify(this.selectedCity));
    this.notify('cityUpdated');
  },

  // Event Pub/Sub
  listeners: {},
  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  },

  notify(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(fn => fn(data));
    }
  },

  saveCart() {
    localStorage.setItem('kwb_cart', JSON.stringify(this.cart));
    if (this.appliedCoupon) {
      localStorage.setItem('kwb_coupon', JSON.stringify(this.appliedCoupon));
    } else {
      localStorage.removeItem('kwb_coupon');
    }
  },

  init() {
    try {
      const savedCity = localStorage.getItem('kwb_city');
      if (savedCity) this.selectedCity = JSON.parse(savedCity);

      const savedCart = localStorage.getItem('kwb_cart');
      if (savedCart) this.cart = JSON.parse(savedCart);

      const savedCoupon = localStorage.getItem('kwb_coupon');
      if (savedCoupon) this.appliedCoupon = JSON.parse(savedCoupon);
    } catch (e) {
      console.warn('Could not restore state from localStorage', e);
    }
  }
};

state.init();
window.kwbState = state;
