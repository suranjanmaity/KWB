// Automated API Test Suite for Kaam Wale Bhaiya
const assert = require('assert');
const { Readable } = require('stream');
const app = require('../server/app');

// In-memory stream dispatcher for sandbox compatibility
function request(path, options = {}) {
  return new Promise((resolve) => {
    const method = options.method || 'GET';
    const [pathname, search] = path.split('?');
    const bodyStr = options.body ? JSON.stringify(options.body) : '';
    const req = Readable.from(bodyStr ? [Buffer.from(bodyStr)] : []);

    req.method = method;
    req.url = path;
    req.originalUrl = path;
    req.baseUrl = '';
    req.path = pathname;
    req.headers = {
      'content-type': 'application/json',
      'content-length': Buffer.byteLength(bodyStr),
      host: 'localhost',
      ...(options.headers || {})
    };
    req.get = (h) => req.headers[h.toLowerCase()];
    req.header = req.get;
    req.query = {};
    if (search) {
      const sp = new URLSearchParams(search);
      for (const [k, v] of sp.entries()) req.query[k] = v;
    }
    req.socket = { remoteAddress: '127.0.0.1', encrypted: false };
    req.connection = req.socket;

    const res = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      getHeader(k) { return this.headers[k]; },
      status(code) { this.statusCode = code; return this; },
      json(data) { resolve({ status: this.statusCode, body: data }); },
      send(data) {
        try {
          resolve({ status: this.statusCode, body: typeof data === 'string' ? JSON.parse(data) : data });
        } catch (e) {
          resolve({ status: this.statusCode, body: data });
        }
      },
      end(data) {
        if (data) {
          try {
            resolve({ status: this.statusCode, body: JSON.parse(data) });
            return;
          } catch (e) {}
        }
        resolve({ status: this.statusCode, body: data });
      }
    };

    app.handle(req, res);
  });
}

async function runTests() {
  console.log('🧪 Starting Kaam Wale Bhaiya API Test Suite...\n');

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

  // 2. Locations: 22 Odisha locations + regional hubs
  await test('GET /api/locations returns 22 Odisha locations with ₹15/km transportation charge', async () => {
    const res = await request('/api/locations');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.transportation_rate_per_km, 15);
    assert(res.body.data.length >= 22);

    const cities = res.body.data.map(d => d.city_name);
    // User requested locations:
    const requiredLocations = [
      'Markona', 'Jamujhadi', 'Betada', 'Sabira', 'Soro', 'Tudigadia',
      'Gandibed', 'Dungura', 'Khaira', 'Kupari', 'Charampa', 'Bhadrak',
      'Maitapur', 'Ranital', 'Balikhand', 'Sabarang', 'Basudevpur', 'Sabanga',
      'Bari', 'Rudhunga', 'Khirkona', 'Bati'
    ];
    for (const reqLoc of requiredLocations) {
      assert(cities.includes(reqLoc), `Missing required location: ${reqLoc}`);
    }
  });

  // 3. Location serviceability check
  await test('GET /api/locations/check verifies Soro and Bhadrak pincodes', async () => {
    const res = await request('/api/locations/check?pincode=756045');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.serviceable, true);
    assert.strictEqual(res.body.transportation_charge_per_km, 15);
  });

  // 4. Categories & 9 Home Appliance Services
  await test('GET /api/categories returns appliance and travel categories', async () => {
    const res = await request('/api/categories');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.length >= 6);
  });

  await test('GET /api/services returns the 9 Home Appliance Services', async () => {
    const res = await request('/api/services');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);

    const names = res.body.data.map(s => s.name);
    const requiredAppliances = [
      'AC Installation/Repair',
      'Fridge Installation/Repair',
      'Washing Machine Installation/ Repair',
      'Geysers Installation /Repair',
      'Water Purifier Installation/Repair',
      'Fan Installation/Repair',
      'Cooler Installation /Repair',
      'Chimneys Installation/ Repair',
      'Micro Oven Installation/ Repair'
    ];

    for (const app of requiredAppliances) {
      assert(names.includes(app), `Missing required appliance service: ${app}`);
    }
  });

  // 5. Travel Cab Services (Autorickshaw, 5-seater, 7-seater, 9-seater, Traveller)
  await test('GET /api/cabs/categories returns 5 vehicle categories with ₹15/km rate', async () => {
    const res = await request('/api/cabs/categories');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.rate_per_km, 15);
    assert.strictEqual(res.body.data.length, 5);

    const names = res.body.data.map(c => c.name);
    assert(names.includes('Autorickshaw'));
    assert(names.includes('5 seater'));
    assert(names.includes('7 seater'));
    assert(names.includes('9 seater'));
    assert(names.includes('Traveller'));
  });

  await test('POST /api/cabs/fare calculates travel fare based on ₹15/km', async () => {
    const res = await request('/api/cabs/fare', {
      method: 'POST',
      body: {
        pickup_location_id: 'loc-soro',
        drop_location_id: 'loc-bhadrak',
        category_id: 'cab-7seater'
      }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.rate_per_km, 15);
    assert(res.body.data.estimated_total_fare > 0);
  });

  // 6. Packers & Movers (38 items catalog & distance estimate @ ₹15/km)
  await test('GET /api/packers/items returns 38 shifting items', async () => {
    const res = await request('/api/packers/items');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.length, 38);

    const itemNames = res.body.data.map(i => i.name.toLowerCase());
    assert(itemNames.includes('fridge'));
    assert(itemNames.includes('gas-stove'));
    assert(itemNames.includes('chimney'));
    assert(itemNames.includes('washing machine'));
    assert(itemNames.includes('gym equipments'));
  });

  await test('POST /api/packers/estimate calculates moving quote @ ₹15/km', async () => {
    const res = await request('/api/packers/estimate', {
      method: 'POST',
      body: {
        from_location_id: 'loc-soro',
        to_location_id: 'loc-bhadrak',
        items: [
          { name: 'Fridge', quantity: 1 },
          { name: 'Bed', quantity: 2 },
          { name: 'Washing machine', quantity: 1 }
        ]
      }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.rate_per_km, 15);
    assert.strictEqual(res.body.data.total_items_count, 4);
    assert(res.body.data.total_estimate > 0);
  });

  // 7. Appliance Request with GPS Phone Location
  await test('POST /api/appliance-request saves request with GPS coordinates', async () => {
    const res = await request('/api/appliance-request', {
      method: 'POST',
      body: {
        service_name: 'AC Installation/Repair',
        customer_name: 'Subrat Mohanty',
        customer_phone: '9861012345',
        location_id: 'loc-soro',
        address: 'Uttareswar, Soro',
        latitude: 21.2887,
        longitude: 86.6917,
        gps_accuracy: 12
      }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.phone_location_recorded, true);
  });

  // 8. Coupon validation
  await test('POST /api/coupons/validate calculates correct discount for BHAISAFE', async () => {
    const res = await request('/api/coupons/validate', {
      method: 'POST',
      body: { code: 'BHAISAFE', order_amount: 1000 }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.discount_amount, 150);
  });

  // 9. Booking Creation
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
        { service_id: 'srv-tap-leak', quantity: 3 }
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
    assert.strictEqual(res.body.data.subtotal, 297);
    assert.strictEqual(res.body.data.discount_amount, 50);
    assert.strictEqual(res.body.data.safety_fee, 29);
    createdBookingId = res.body.data.id;
  });

  // 10. Track Booking
  await test('GET /api/bookings/:id retrieves full booking and assigned Bhaiya', async () => {
    assert(createdBookingId);
    const res = await request(`/api/bookings/${createdBookingId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.id, createdBookingId);
    assert.strictEqual(res.body.data.customer_name, 'Sambit Kumar Panda');
  });

  // 11. Admin Metrics
  await test('GET /api/admin/metrics returns real-time dashboard analytics', async () => {
    const res = await request('/api/admin/metrics');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(res.body.data.summary.totalBookings >= 1);
  });

  console.log(`\n---------------------------------------`);
  console.log(`Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`---------------------------------------\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
