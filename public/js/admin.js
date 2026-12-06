// Admin & Operations Dashboard Logic
const admin = {
  currentFilterCity: '',
  currentFilterStatus: '',
  currentUser: null,

  async init() {
    try {
      const me = await window.kwbApi.getMe();
      if (!me.success || !me.authenticated || !me.user || !['employee', 'admin'].includes(me.user.role)) {
        window.location.href = '/login?role=employee&next=/admin';
        return;
      }
      this.currentUser = me.user;
      const badge = document.getElementById('admin-user-badge');
      if (badge) {
        badge.textContent = `👷 ${me.user.full_name} (${me.user.role.toUpperCase()})`;
        badge.classList.remove('hidden');
      }
    } catch (e) {
      window.location.href = '/login?role=employee&next=/admin';
      return;
    }

    await this.loadMetrics();
    await this.loadBookings();
    await this.loadQueries();
    if (this.currentUser && this.currentUser.role === 'admin') {
      await this.loadEmployees();
    }
  },

  async logout() {
    await window.kwbApi.logout();
    window.location.href = '/login?role=employee&next=/admin';
  },

  async loadEmployees() {
    const section = document.getElementById('admin-team-section');
    const list = document.getElementById('admin-employees-list');
    if (!section || !list) return;
    section.classList.remove('hidden');

    try {
      const res = await window.kwbApi.getEmployees();
      if (res.success && Array.isArray(res.data)) {
        list.innerHTML = res.data.map(emp => `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; padding:0.85rem; background:var(--bg-main); border:1px solid var(--border-subtle); border-radius:var(--radius-md);">
            <div>
              <strong>${emp.full_name}</strong>
              <span class="badge ${emp.role === 'admin' ? 'badge-amber' : 'badge-blue'}" style="margin-left:0.35rem;">${emp.role.toUpperCase()}</span>
              <span class="badge ${emp.is_active ? 'badge-green' : 'badge-red'}" style="margin-left:0.25rem;">${emp.is_active ? 'Active' : 'Inactive'}</span>
              <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">
                📞 ${emp.phone}${emp.email ? ` • ✉️ ${emp.email}` : ''}
              </div>
            </div>
            ${this.currentUser && this.currentUser.id !== emp.id ? `
              <button type="button" class="btn btn-outline btn-sm" onclick="kwbAdmin.toggleEmployeeActive('${emp.id}', ${!emp.is_active})">
                ${emp.is_active ? 'Deactivate' : 'Activate'}
              </button>
            ` : '<span style="font-size:0.75rem; color:var(--text-muted);">Current Session</span>'}
          </div>
        `).join('');
      }
    } catch (e) {
      console.error('Error loading employees:', e);
    }
  },

  async createEmployee(e) {
    e.preventDefault();
    const full_name = document.getElementById('emp-new-name').value.trim();
    const phone = document.getElementById('emp-new-phone').value.trim();
    const email = document.getElementById('emp-new-email').value.trim();
    const password = document.getElementById('emp-new-password').value;
    const role = document.getElementById('emp-new-role').value;

    try {
      const res = await window.kwbApi.createEmployee({ full_name, phone, email, password, role });
      if (res.success) {
        window.kwbComponents.showToast(res.message || 'Staff added', 'success');
        document.getElementById('admin-create-employee-form').reset();
        await this.loadEmployees();
      } else {
        window.kwbComponents.showToast(res.message || 'Failed adding staff', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error creating staff', 'error');
    }
  },

  async toggleEmployeeActive(empId, nextActive) {
    try {
      const res = await window.kwbApi.updateEmployee(empId, { is_active: nextActive });
      if (res.success) {
        window.kwbComponents.showToast(res.message || 'Updated staff account', 'success');
        await this.loadEmployees();
      } else {
        window.kwbComponents.showToast(res.message || 'Failed updating staff', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Error updating staff account', 'error');
    }
  },

  async changePassword(e) {
    e.preventDefault();
    const current_password = document.getElementById('staff-current-password').value;
    const new_password = document.getElementById('staff-new-password').value;
    try {
      const res = await window.kwbApi.changePassword({ current_password, new_password });
      if (res.success) {
        window.kwbComponents.showToast(res.message || 'Password updated!', 'success');
        document.getElementById('admin-change-password-form').reset();
      } else {
        window.kwbComponents.showToast(res.message || 'Password change failed', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error changing password', 'error');
    }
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

        queriesList.innerHTML = res.data.map(q => {
          const isPwdReset = q.query_type === 'password_reset';
          const badgeClass = q.query_type === 'emergency_callback' || isPwdReset ? 'badge-red' : 'badge-amber';
          const canAdminReset = isPwdReset && q.status !== 'resolved' && this.currentUser && this.currentUser.role === 'admin';
          return `
          <div style="background:#FFFFFF; border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:1.25rem; display:flex; flex-direction:column; gap:0.75rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <strong>${q.name}</strong> • <span>📞 <a href="tel:${q.phone}">${q.phone}</a></span>
                  <span class="badge ${badgeClass}">${q.query_type.replace('_', ' ')}</span>
                  <span class="badge badge-blue">${q.city}</span>
                </div>
                <p style="margin-top:0.4rem; font-size:0.9rem; color:var(--text-main);">${q.message}</p>
                <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">Received: ${q.created_at}</div>
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="status-badge ${q.status}">${q.status}</span>
                ${canAdminReset ? `<button type="button" class="btn btn-amber btn-sm" onclick="kwbAdmin.toggleCustomerResetForm('${q.id}')">🔑 Reset Password</button>` : ''}
                <button type="button" class="btn btn-outline btn-sm" onclick="kwbAdmin.updateQueryStatus('${q.id}', 'resolved')">Resolve</button>
              </div>
            </div>
            ${canAdminReset ? `
              <form id="reset-form-${q.id}" class="hidden" onsubmit="kwbAdmin.submitCustomerPasswordReset(event, '${q.id}', '${q.phone}')" style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center; padding-top:0.65rem; border-top:1px dashed var(--border-subtle);">
                <div class="password-input-wrap" style="max-width:260px;">
                  <input type="password" id="reset-pass-${q.id}" class="form-input" placeholder="Set temp password (8+ chars) *" minlength="8" required>
                  <button type="button" class="password-toggle-btn" onclick="kwbComponents.togglePasswordVisibility('reset-pass-${q.id}', this)" aria-label="Show password" aria-pressed="false" title="Show password">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Apply &amp; Resolve</button>
              </form>
            ` : ''}
          </div>
        `;
        }).join('');
      }
    } catch (e) {
      console.error('Error loading queries:', e);
    }
  },

  toggleCustomerResetForm(queryId) {
    const form = document.getElementById(`reset-form-${queryId}`);
    if (form) form.classList.toggle('hidden');
  },

  async submitCustomerPasswordReset(e, queryId, phone) {
    e.preventDefault();
    const passInput = document.getElementById(`reset-pass-${queryId}`);
    const new_password = passInput ? passInput.value : '';
    if (!new_password) return;
    try {
      const res = await window.kwbApi.adminResetUserPassword({ phone, new_password });
      if (res.success) {
        await window.kwbApi.updateQueryStatus(queryId, 'resolved');
        window.kwbComponents.showToast(res.message || 'User password reset!', 'success');
        await this.loadMetrics();
        await this.loadQueries();
      } else {
        window.kwbComponents.showToast(res.message || 'Could not reset password', 'error');
      }
    } catch (err) {
      window.kwbComponents.showToast('Network error resetting user password', 'error');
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
