// Automated API Test Suite for Kaam Wale Bhaiya
const assert = require('assert');
const http = require('http');
const app = require('../server/app');

const PORT = 3999;
let server;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const reqOptions = {
      hostname: 'localhost',
      port: PORT,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Kaam Wale Bhaiya API Test Suite...\n');

  server = app.listen(PORT);
  let failed = 0;
  let passed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}`);
      failed++;
    }
  }

  // 1. Health check
  await test('GET /api/health returns 200 and ok status', async () => {
    const res = await request('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'ok');
  });

  // 2. Locations
  await test('GET /api/locations returns Odisha cities including Bhubaneswar, Balasore, Bhadrak, Cuttack', async () => {
    const res = await request('/api/locations');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.length >= 4);
    const cities = res.body.data.map(d => d.city_name);
    assert(cities.includes('Bhubaneswar'));
    assert(cities.some(c => c.includes('Balasore')));
    assert(cities.includes('Bhadrak'));
    assert(cities.includes('Cuttack'));
  });

  // 3. Location serviceability check
  await test('GET /api/locations/check verifies Patia Bhubaneswar pincode', async () => {
    const res = await request('/api/locations/check?pincode=751024');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.serviceable, true);
    assert.strictEqual(res.body.city, 'Bhubaneswar');
  });

  // 4. Categories & Services
  await test('GET /api/categories returns all categories with service counts', async () => {
    const res = await request('/api/categories');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.length >= 6);
  });

  await test('GET /api/services?category_id=cat-ac-repair returns AC services', async () => {
    const res = await request('/api/services?category_id=cat-ac-repair');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.length >= 2);
    assert(res.body.data.some(s => s.name.includes('AC')));
  });

  // 5. Coupon validation
  await test('POST /api/coupons/validate calculates correct discount for BHAISAFE', async () => {
    const res = await request('/api/coupons/validate', {
      method: 'POST',
      body: { code: 'BHAISAFE', order_amount: 1000 }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.discount_amount, 150); // 15% of 1000
  });

  // 6. Booking Creation & Assignment
  let createdBookingId = '';
  await test('POST /api/bookings creates an Odisha booking with safety OTP and assigned Bhaiya', async () => {
    const bookingPayload = {
      customer_name: 'Sambit Kumar Panda',
      customer_phone: '9861998877',
      customer_email: 'sambit@gmail.com',
      city_id: 'loc-balasore',
      locality: 'OT Road, Balasore',
      pincode: '756001',
      address_line: 'Plot 105, Near FM College Chhak',
      landmark: 'Next to SBI ATM',
      scheduled_date: '2026-10-05',
      time_slot: '09:00 AM - 11:00 AM',
      items: [
        { service_id: 'srv-tap-leakage', quantity: 3 }
      ],
      coupon_code: 'ODISHA50',
      payment_method: 'pay_after_service'
    };

    const res = await request('/api/bookings', {
      method: 'POST',
      body: bookingPayload
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.id.startsWith('KWB-BLS-'));
    assert(res.body.data.safety_otp.length === 4);
    assert.strictEqual(res.body.data.subtotal, 297); // 99 * 3
    assert.strictEqual(res.body.data.discount_amount, 50); // flat 50
    assert.strictEqual(res.body.data.safety_fee, 29);
    createdBookingId = res.body.data.id;
  });

  // 7. Track Booking
  await test('GET /api/bookings/:id retrieves full booking and assigned Bhaiya', async () => {
    assert(createdBookingId);
    const res = await request(`/api/bookings/${createdBookingId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.id, createdBookingId);
    assert.strictEqual(res.body.data.customer_name, 'Sambit Kumar Panda');
    assert(res.body.data.technician !== null);
  });

  // 8. Update Booking Status
  await test('PATCH /api/bookings/:id/status updates status to en_route', async () => {
    const res = await request(`/api/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      body: { status: 'en_route', notes: 'Bhaiya is on bike with toolkit' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.status, 'en_route');
  });

  // 9. Customer Query / 15-min Emergency Callback
  await test('POST /api/queries submits 15-min emergency callback', async () => {
    const res = await request('/api/queries', {
      method: 'POST',
      body: {
        name: 'Madhusmita Biswal',
        phone: '9437123456',
        city: 'Bhadrak',
        service_needed: 'Emergency Short Circuit',
        query_type: 'emergency_callback',
        message: 'Main switchboard sparking in Charampa home, please call immediately.'
      }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert(res.body.message.includes('15 minutes'));
  });

  // 10. Admin Metrics
  await test('GET /api/admin/metrics returns real-time dashboard analytics', async () => {
    const res = await request('/api/admin/metrics');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.summary.totalBookings >= 4);
    assert(res.body.data.cityBreakdown.length >= 4);
  });

  server.close();

  console.log(`\n---------------------------------------`);
  console.log(`Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`---------------------------------------\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  if (server) server.close();
  process.exit(1);
});
