// Kaam Wale Bhaiya API Client
const API_BASE = '/api';

const api = {
  // 0. Authentication & Employee Management
  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`);
    return res.json();
  },

  async register(data) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async login(data) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async logout() {
    const res = await fetch(`${API_BASE}/auth/logout`, { method: 'POST' });
    return res.json();
  },

  async changePassword(data) {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async forgotPassword(data) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async requestPhoneOnlyResetSupport(data) {
    const res = await fetch(`${API_BASE}/auth/forgot-password/support`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async resetPassword(data) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async adminResetUserPassword(data) {
    const res = await fetch(`${API_BASE}/auth/admin/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getEmployees() {
    const res = await fetch(`${API_BASE}/auth/employees`);
    return res.json();
  },

  async createEmployee(data) {
    const res = await fetch(`${API_BASE}/auth/employees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateEmployee(id, data) {
    const res = await fetch(`${API_BASE}/auth/employees/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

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

  async getMyBookings() {
    const res = await fetch(`${API_BASE}/bookings/mine`);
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

  // 8. Travel Cab Services
  async getCabCategories() {
    const res = await fetch(`${API_BASE}/cabs/categories`);
    return res.json();
  },

  async getCabVehicles(locationId, categoryId) {
    const params = new URLSearchParams();
    if (locationId) params.append('location_id', locationId);
    if (categoryId) params.append('category_id', categoryId);
    const res = await fetch(`${API_BASE}/cabs/vehicles?${params.toString()}`);
    return res.json();
  },

  async calculateCabFare(pickupLocationId, dropLocationId, categoryId) {
    const res = await fetch(`${API_BASE}/cabs/fare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pickup_location_id: pickupLocationId,
        drop_location_id: dropLocationId,
        category_id: categoryId
      })
    });
    return res.json();
  },

  // 9. Packers & Movers
  async getPackerItems() {
    const res = await fetch(`${API_BASE}/packers/items`);
    return res.json();
  },

  async calculatePackerEstimate(fromLocationId, toLocationText, items, routeDetails = {}) {
    const res = await fetch(`${API_BASE}/packers/estimate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from_location_id: fromLocationId,
        from_pincode: routeDetails.from_pincode || '',
        from_area: routeDetails.from_area || '',
        to_location: toLocationText,
        to_pincode: routeDetails.to_pincode || '',
        to_area: routeDetails.to_area || '',
        items
      })
    });
    return res.json();
  },

  // 10. Home Appliance Service Request (with phone GPS coordinates)
  async submitApplianceRequest(requestData) {
    const res = await fetch(`${API_BASE}/appliance-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    });
    return res.json();
  },

  // 11. Admin Analytics
  async getAdminMetrics() {
    const res = await fetch(`${API_BASE}/admin/metrics`);
    return res.json();
  }
};

window.kwbApi = api;
