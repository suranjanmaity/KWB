// Admin & Operations Dashboard Logic
const admin = {
  currentFilterCity: '',
  currentFilterStatus: '',

  async init() {
    await this.loadMetrics();
    await this.loadBookings();
    await this.loadQueries();
  },

  async loadMetrics() {
    try {
      const res = await window.kwbApi.getAdminMetrics();
      if (res.success && res.data) {
        const { summary, cityBreakdown } = res.data;

        const totalBookingsEl = document.getElementById('kpi-total-bookings');
        const activeJobsEl = document.getElementById('kpi-active-jobs');
        const revenueEl = document.getElementById('kpi-revenue');
        const pendingQueriesEl = document.getElementById('kpi-pending-queries');
        const activeTechsEl = document.getElementById('kpi-active-techs');

        if (totalBookingsEl) totalBookingsEl.textContent = summary.totalBookings;
        if (activeJobsEl) activeJobsEl.textContent = summary.activeBookings;
        if (revenueEl) revenueEl.textContent = `₹${summary.totalRevenue.toLocaleString('en-IN')}`;
        if (pendingQueriesEl) pendingQueriesEl.textContent = summary.pendingQueries;
        if (activeTechsEl) activeTechsEl.textContent = summary.activeTechnicians;

        // Render City Breakdown
        const cityGrid = document.getElementById('admin-city-breakdown-grid');
        if (cityGrid && cityBreakdown) {
          cityGrid.innerHTML = cityBreakdown.map(c => `
            <div class="city-breakdown-card">
              <div class="city-card-name">${c.city_name}</div>
              <div class="city-card-odia">${c.city_name_odia}</div>
              <div class="city-card-stats">
                <span>📦 ${c.booking_count} bookings</span>
                <span style="color:#059669;">₹${Math.round(c.revenue).toLocaleString('en-IN')}</span>
              </div>
            </div>
          `).join('');
        }
      }
    } catch (e) {
      console.error('Error loading metrics:', e);
    }
  },

  async loadBookings() {
    const tableBody = document.getElementById('admin-bookings-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem;">Loading bookings...</td></tr>`;

    try {
      const filters = {};
      if (this.currentFilterCity) filters.city_id = this.currentFilterCity;
      if (this.currentFilterStatus) filters.status = this.currentFilterStatus;

      const res = await window.kwbApi.getBookings(filters);
      if (res.success && res.data) {
        if (res.data.length === 0) {
          tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem; color:var(--text-muted);">No bookings match this filter.</td></tr>`;
          return;
        }

        tableBody.innerHTML = res.data.map(b => `
          <tr>
            <td>
              <strong><a href="/track?id=${b.id}" target="_blank" style="color:var(--accent-blue);">${b.id}</a></strong>
              <div style="font-size:0.75rem; color:var(--text-muted);">${b.scheduled_date} (${b.time_slot})</div>
            </td>
            <td>
              <div><strong>${b.customer_name}</strong></div>
              <div style="font-size:0.8rem; color:var(--text-muted);">${b.customer_phone}</div>
            </td>
            <td>
              <div>${b.city_name || 'Odisha'}</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">${b.locality}</div>
            </td>
            <td>
              <div style="font-size:0.85rem;">${(b.items || []).map(i => `${i.name} (×${i.quantity})`).join(', ')}</div>
            </td>
            <td>
              <strong>₹${b.total_amount}</strong>
              <div style="font-size:0.72rem; color:var(--text-muted);">${b.payment_method === 'online_upi' ? 'Online UPI' : 'Pay After'}</div>
            </td>
            <td>
              <div style="font-size:0.85rem;">${b.technician_name ? `👨‍🔧 ${b.technician_name}` : '<span style="color:#DC2626;">Unassigned</span>'}</div>
              <div style="font-size:0.75rem; font-family:monospace; color:#B45309;">OTP: ${b.safety_otp}</div>
            </td>
            <td>
              <span class="status-badge ${b.status}">${b.status}</span>
            </td>
            <td>
              <select class="form-select" style="font-size:0.78rem; padding:0.35rem;" onchange="kwbAdmin.handleStatusChange('${b.id}', this.value)">
                <option value="">Update Status...</option>
                <option value="confirmed">Confirmed</option>
                <option value="assigned">Assigned</option>
                <option value="en_route">En Route</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </td>
          </tr>
        `).join('');
      }
    } catch (e) {
      tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem; color:red;">Failed to load bookings.</td></tr>`;
    }
  },

  async handleStatusChange(bookingId, newStatus) {
    if (!newStatus) return;
    try {
      const res = await window.kwbApi.updateBookingStatus(bookingId, { status: newStatus });
      if (res.success) {
        window.kwbComponents.showToast(`Updated ${bookingId} to ${newStatus}`);
        await this.loadMetrics();
        await this.loadBookings();
      } else {
        window.kwbComponents.showToast(res.message || 'Error updating status', 'error');
      }
    } catch (e) {
      window.kwbComponents.showToast('Network error updating status', 'error');
    }
  },

  async loadQueries() {
    const queriesList = document.getElementById('admin-queries-list');
    if (!queriesList) return;

    try {
      const res = await window.kwbApi.getQueries();
      if (res.success && res.data) {
        if (res.data.length === 0) {
          queriesList.innerHTML = `<div style="padding:1.5rem; text-align:center; color:var(--text-muted);">No queries reported.</div>`;
          return;
        }

        queriesList.innerHTML = res.data.map(q => `
          <div style="background:#FFFFFF; border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:1.25rem; display:flex; justify-content:space-between; align-items:center; gap:1rem;">
            <div>
              <div class="flex items-center gap-2">
                <strong>${q.name}</strong> • <span>📞 <a href="tel:${q.phone}">${q.phone}</a></span>
                <span class="badge ${q.query_type === 'emergency_callback' ? 'badge-red' : 'badge-amber'}">${q.query_type.replace('_', ' ')}</span>
                <span class="badge badge-blue">${q.city}</span>
              </div>
              <p style="margin-top:0.4rem; font-size:0.9rem; color:var(--text-main);">${q.message}</p>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">Received: ${q.created_at}</div>
            </div>
            <div class="flex items-center gap-2">
              <span class="status-badge ${q.status}">${q.status}</span>
              <button class="btn btn-outline btn-sm" onclick="kwbAdmin.updateQueryStatus('${q.id}', 'resolved')">Resolve</button>
            </div>
          </div>
        `).join('');
      }
    } catch (e) {
      console.error('Error loading queries:', e);
    }
  },

  async updateQueryStatus(queryId, status) {
    try {
      const res = await window.kwbApi.updateQueryStatus(queryId, status);
      if (res.success) {
        window.kwbComponents.showToast(`Query marked as ${status}`);
        await this.loadMetrics();
        await this.loadQueries();
      }
    } catch (e) {
      window.kwbComponents.showToast('Error updating query', 'error');
    }
  },

  filterCity(cityId) {
    this.currentFilterCity = cityId;
    this.loadBookings();
  },

  filterStatus(status) {
    this.currentFilterStatus = status;
    this.loadBookings();
  }
};

window.kwbAdmin = admin;
