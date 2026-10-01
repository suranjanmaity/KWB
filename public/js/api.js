// Kaam Wale Bhaiya API Client
const API_BASE = '/api';

const api = {
  // 1. Locations
  async getLocations() {
    const res = await fetch(`${API_BASE}/locations`);
    return res.json();
  },

  async checkServiceability(pincode, cityId) {
    const params = new URLSearchParams();
    if (pincode) params.append('pincode', pincode);
    if (cityId) params.append('city_id', cityId);
    const res = await fetch(`${API_BASE}/locations/check?${params.toString()}`);
    return res.json();
  },

  // 2. Categories & Services
  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  async getServices(categoryId, searchQuery, limit) {
    const params = new URLSearchParams();
    if (categoryId) params.append('category_id', categoryId);
    if (searchQuery) params.append('q', searchQuery);
    if (limit) params.append('limit', limit);
    const res = await fetch(`${API_BASE}/services?${params.toString()}`);
    return res.json();
  },

  async getServiceDetails(identifier) {
    const res = await fetch(`${API_BASE}/services/${identifier}`);
    return res.json();
  },

  // 3. Coupons
  async getCoupons() {
    const res = await fetch(`${API_BASE}/coupons`);
    return res.json();
  },

  async validateCoupon(code, orderAmount) {
    const res = await fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, order_amount: orderAmount })
    });
    return res.json();
  },

  // 4. Technicians / Bhaiyas
  async getTechnicians(cityId) {
    const url = cityId ? `${API_BASE}/technicians?city_id=${cityId}` : `${API_BASE}/technicians`;
    const res = await fetch(url);
    return res.json();
  },

  // 5. Bookings
  async createBooking(bookingData) {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    return res.json();
  },

  async getBooking(bookingId) {
    const res = await fetch(`${API_BASE}/bookings/${bookingId}`);
    return res.json();
  },

  async searchBookingsByPhone(phone) {
    const res = await fetch(`${API_BASE}/bookings/search?phone=${encodeURIComponent(phone)}`);
    return res.json();
  },

  async getBookings(filters = {}) {
    const params = new URLSearchParams(filters);
    const res = await fetch(`${API_BASE}/bookings?${params.toString()}`);
    return res.json();
  },

  async updateBookingStatus(id, updateData) {
    const res = await fetch(`${API_BASE}/bookings/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    return res.json();
  },

  // 6. Queries & Emergency Callback
  async submitQuery(queryData) {
    const res = await fetch(`${API_BASE}/queries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(queryData)
    });
    return res.json();
  },

  async getQueries(status, city) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (city) params.append('city', city);
    const res = await fetch(`${API_BASE}/queries?${params.toString()}`);
    return res.json();
  },

  async updateQueryStatus(id, status) {
    const res = await fetch(`${API_BASE}/queries/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // 7. Customer Reviews
  async getReviews(city) {
    const url = city ? `${API_BASE}/reviews?city=${encodeURIComponent(city)}` : `${API_BASE}/reviews`;
    const res = await fetch(url);
    return res.json();
  },

  async submitReview(reviewData) {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    return res.json();
  },

  // 8. Admin Analytics
  async getAdminMetrics() {
    const res = await fetch(`${API_BASE}/admin/metrics`);
    return res.json();
  }
};

window.kwbApi = api;
