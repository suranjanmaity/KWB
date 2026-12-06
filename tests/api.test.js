// Automated API & PostgreSQL Test Suite for Kaam Wale Bhaiya
const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { Readable } = require('stream');

const app = require('../server/app');
const db = require('../server/db/database');
const authCrypto = require('../server/utils/authCrypto');
const { parseCookies } = require('../server/middleware/auth');
const { createRateLimiter } = require('../server/middleware/rateLimit');

// In-memory stream dispatcher for Express 5 route testing
function request(reqPath, options = {}) {
  return new Promise((resolve) => {
    const method = options.method || 'GET';
    const [pathname, search] = reqPath.split('?');
    const bodyStr = options.body ? JSON.stringify(options.body) : '';
    const req = Readable.from(bodyStr ? [Buffer.from(bodyStr)] : []);

    req.method = method;
    req.url = reqPath;
    req.originalUrl = reqPath;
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
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      getHeader(k) { return this.headers[k.toLowerCase()]; },
      removeHeader(k) { delete this.headers[k.toLowerCase()]; },
      status(code) { this.statusCode = code; return this; },
      redirect(codeOrUrl, maybeUrl) {
        if (typeof codeOrUrl === 'number') {
          this.statusCode = codeOrUrl;
          this.headers.location = maybeUrl;
        } else {
          this.statusCode = 302;
          this.headers.location = codeOrUrl;
        }
        resolve({ status: this.statusCode, headers: this.headers, body: null });
      },
      json(data) { resolve({ status: this.statusCode, headers: this.headers, body: data }); },
      send(data) {
        try {
          resolve({ status: this.statusCode, headers: this.headers, body: typeof data === 'string' ? JSON.parse(data) : data });
        } catch (e) {
          resolve({ status: this.statusCode, headers: this.headers, body: data });
        }
      },
      end(data) {
        if (data) {
          try {
            resolve({ status: this.statusCode, headers: this.headers, body: JSON.parse(data) });
            return;
          } catch (e) {}
        }
        resolve({ status: this.statusCode, headers: this.headers, body: data });
      }
    };

    app.handle(req, res);
  });
}

async function runTests() {
  console.log('🧪 Starting Kaam Wale Bhaiya PostgreSQL Test Suite...\n');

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

  // 1. Strict Postgres configuration & SSL guard
  await test('PostgreSQL config fails fast without credentials and handles special chars & SSL', async () => {
    const prevEnv = {
      SUPABASE_DB_HOST: process.env.SUPABASE_DB_HOST,
      SUPABASE_DB_PORT: process.env.SUPABASE_DB_PORT,
      SUPABASE_DB_NAME: process.env.SUPABASE_DB_NAME,
      SUPABASE_DB_USER: process.env.SUPABASE_DB_USER,
      SUPABASE_DB_PASSWORD: process.env.SUPABASE_DB_PASSWORD,
      DATABASE_URL: process.env.DATABASE_URL,
      DB_SSL: process.env.DB_SSL
    };

    try {
      delete process.env.SUPABASE_DB_HOST;
      delete process.env.SUPABASE_DB_PORT;
      delete process.env.SUPABASE_DB_NAME;
      delete process.env.SUPABASE_DB_USER;
      delete process.env.DATABASE_URL;
      delete process.env.DB_SSL;

      process.env.SUPABASE_DB_PASSWORD = '';
      assert.throws(() => db.getPostgresConfig(), /SUPABASE_DB_PASSWORD/);

      delete process.env.SUPABASE_DB_PASSWORD;
      assert.throws(() => db.getPostgresConfig(), /SUPABASE_DB_PASSWORD/);

      process.env.SUPABASE_DB_PASSWORD = 'p@ss#word/123';
      const supaCfg = db.getPostgresConfig();
      assert.strictEqual(supaCfg.host, 'db.rrjghxwhdxazrzrvzevs.supabase.co');
      assert.strictEqual(supaCfg.port, 5432);
      assert.strictEqual(supaCfg.password, 'p@ss#word/123');
      assert.deepStrictEqual(supaCfg.ssl, { rejectUnauthorized: false });

      delete process.env.SUPABASE_DB_PASSWORD;
      process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/kwb_test';
      const localCfg = db.getPostgresConfig();
      assert.strictEqual(localCfg.ssl, false);
    } finally {
      for (const [k, v] of Object.entries(prevEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  // 2. Modular files, PostgreSQL schema, workflow, and JS syntax check
  await test('All modular page routes, Postgres schema, workflow, and JS syntax are valid', async () => {
    const requiredFiles = [
      'public/index.html',
      'public/pages/appliances.html',
      'public/pages/cabs.html',
      'public/pages/packers.html',
      'public/track.html',
      'public/support.html',
      'public/admin.html',
      'public/login.html',
      'server/middleware/auth.js',
      'server/controllers/authController.js',
      'server/utils/authCrypto.js',
      'server/utils/mailer.js',
      'server/db/schema.sql',
      'server/db/setupDb.js',
      '.github/workflows/deploy.yml'
    ];
    for (const rel of requiredFiles) {
      assert(fs.existsSync(path.resolve(__dirname, '..', rel)), `Missing file: ${rel}`);
    }

    const schemaContent = fs.readFileSync(path.resolve(__dirname, '../server/db/schema.sql'), 'utf8');
    assert(schemaContent.includes('ENABLE ROW LEVEL SECURITY'), 'schema.sql must enable RLS for Supabase');
    assert(schemaContent.includes('CREATE TABLE IF NOT EXISTS public.users'), 'schema.sql must define users table');
    assert(schemaContent.includes('CREATE TABLE IF NOT EXISTS public.user_sessions'), 'schema.sql must define user_sessions table');
    assert(schemaContent.includes('CREATE TABLE IF NOT EXISTS public.password_reset_otps'), 'schema.sql must define password_reset_otps table');

    const flattenKeys = (obj, prefix = '') =>
      Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === 'object' ? flattenKeys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
      );
    const enKeys = flattenKeys(JSON.parse(fs.readFileSync(path.resolve(__dirname, '../public/locales/en.json'), 'utf8'))).sort();
    for (const lang of ['or', 'hi']) {
      const langData = JSON.parse(fs.readFileSync(path.resolve(__dirname, `../public/locales/${lang}.json`), 'utf8'));
      assert.deepStrictEqual(flattenKeys(langData).sort(), enKeys, `Locale key mismatch in ${lang}.json`);
    }

    const jsDirs = [
      'public/js',
      'public/js/components',
      'public/js/features',
      'server',
      'server/controllers',
      'server/middleware',
      'server/utils',
      'server/routes',
      'server/db',
      'server/seeds'
    ];
    for (const dir of jsDirs) {
      const fullDir = path.resolve(__dirname, '..', dir);
      for (const entry of fs.readdirSync(fullDir)) {
        if (entry.endsWith('.js')) {
          const src = fs.readFileSync(path.join(fullDir, entry), 'utf8');
          new vm.Script(src, { filename: `${dir}/${entry}` });
        }
      }
    }
  });

  // 3. Password hashing, pepper, HMAC session cookies & rate limiting
  await test('Auth crypto uses hardened peppered scrypt-v2, HMAC session signing & rate limiting', async () => {
    const hash = authCrypto.hashPassword('Secret@123');
    assert(hash.startsWith('scrypt-v2$32768$8$1$'));
    assert.strictEqual(authCrypto.needsRehash(hash), false);
    assert.strictEqual(authCrypto.verifyPassword('Secret@123', hash), true);
    assert.strictEqual(authCrypto.verifyPassword('WrongPass1', hash), false);
    assert.strictEqual(authCrypto.normalizePhone('+91 98610-12345'), '9861012345');

    assert(authCrypto.validatePasswordStrength('123456') !== null);
    assert(authCrypto.validatePasswordStrength('abcdefgh') !== null);
    assert.strictEqual(authCrypto.validatePasswordStrength('Secret@123'), null);

    const rawTok = authCrypto.generateSessionToken();
    const signed = authCrypto.signSessionToken(rawTok);
    assert.strictEqual(authCrypto.verifySignedSessionCookie(signed), rawTok);
    assert.strictEqual(authCrypto.verifySignedSessionCookie(`${signed}tampered`), null);

    const tokHash = authCrypto.hashSessionToken(rawTok);
    assert.notStrictEqual(rawTok, tokHash);
    assert.strictEqual(tokHash.length, 64);

    const otp = authCrypto.generateNumericOtp();
    assert(/^\d{6}$/.test(otp));
    const otpHash = authCrypto.hashOtp('usr-1', otp);
    assert.strictEqual(authCrypto.verifyOtpHash('usr-1', otp, otpHash), true);
    assert.strictEqual(authCrypto.verifyOtpHash('usr-1', '000000', otpHash), false);
    assert.strictEqual(authCrypto.verifyOtpHash('usr-2', otp, otpHash), false);
    assert.strictEqual(authCrypto.maskEmail('admin@kaamwalebhaiya.in'), 'ad***@kaamwalebhaiya.in');

    const parsed = parseCookies('foo=bar; kwb_session=abc%2B123');
    assert.strictEqual(parsed.kwb_session, 'abc+123');

    const limiter = createRateLimiter({ windowMs: 60000, maxAttempts: 2, keyPrefix: 'test' });
    let blockedStatus = 0;
    for (let i = 0; i < 3; i++) {
      await new Promise((r) => {
        const req = { headers: {}, socket: { remoteAddress: '10.0.0.1' }, body: { identifier: 'user1' } };
        const res = {
          setHeader() {},
          status(code) { blockedStatus = code; return this; },
          json() { r(); }
        };
        limiter(req, res, r);
      });
    }
    assert.strictEqual(blockedStatus, 429);
  });

  const hasLiveDb = Boolean(
    (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()) ||
    (process.env.SUPABASE_DB_PASSWORD && process.env.SUPABASE_DB_PASSWORD.trim())
  );
  const runLiveDbTests = process.env.REQUIRE_LIVE_DB === 'true';

  if (!runLiveDbTests) {
    console.log('\nℹ️  Live PostgreSQL API integration tests skipped (run `REQUIRE_LIVE_DB=true npm test` or `npm run test:pg` to run against Postgres).');
  } else if (!hasLiveDb) {
    throw new Error('REQUIRE_LIVE_DB=true but neither DATABASE_URL nor SUPABASE_DB_PASSWORD is set.');
  } else {
    if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_PASSWORD.trim()) {
      process.env.ADMIN_PASSWORD = `${crypto.randomBytes(12).toString('hex')}A1`;
    }
    if (!process.env.EMPLOYEE_PASSWORD || !process.env.EMPLOYEE_PASSWORD.trim()) {
      process.env.EMPLOYEE_PASSWORD = `${crypto.randomBytes(12).toString('hex')}A1`;
    }
    // 3. Health check
    await test('GET /api/health returns 200 and postgresql status', async () => {
      const res = await request('/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.status, 'ok');
      assert.strictEqual(res.body.database, 'postgresql');
    });

    // 4. Locations: 22 Odisha locations + regional hubs
    await test('GET /api/locations returns 22 Odisha locations with ₹15/km transportation charge', async () => {
      const res = await request('/api/locations');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.transportation_rate_per_km, 15);
      assert(res.body.data.length >= 22);

      const cities = res.body.data.map(d => d.city_name);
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

    // 5. Location serviceability check
    await test('GET /api/locations/check verifies Soro pincode', async () => {
      const res = await request('/api/locations/check?pincode=756045');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.serviceable, true);
      assert.strictEqual(res.body.transportation_charge_per_km, 15);
    });

    // 6. Categories & 9 Home Appliance Services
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
      for (const appliance of requiredAppliances) {
        assert(names.includes(appliance), `Missing required appliance service: ${appliance}`);
      }
    });

    // 7. Travel Cab Services
    await test('GET /api/cabs/categories returns 5 vehicle categories with ₹15/km rate', async () => {
      const res = await request('/api/cabs/categories');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.rate_per_km, 15);
      assert.strictEqual(res.body.data.length, 5);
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

    // 8. Packers & Movers
    await test('GET /api/packers/items returns 38 shifting items', async () => {
      const res = await request('/api/packers/items');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.length, 38);
    });

    await test('POST /api/packers/estimate calculates Packing + Loading + Unloading quote with manual destination & pincode', async () => {
      const res = await request('/api/packers/estimate', {
        method: 'POST',
        body: {
          from_location_id: 'loc-soro',
          from_pincode: '756045',
          from_area: 'Uttareswar',
          to_location: 'Cuttack CDA Sector 6',
          to_pincode: '753014',
          to_area: 'Sector 6',
          items: [
            { name: 'Fridge', quantity: 1 },
            { name: 'Bed', quantity: 2 },
            { name: 'Washing machine', quantity: 1 }
          ]
        }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.from_pincode, '756045');
      assert.strictEqual(res.body.data.from_area, 'Uttareswar');
      assert.strictEqual(res.body.data.to_location, 'Cuttack CDA Sector 6');
      assert.strictEqual(res.body.data.to_pincode, '753014');
      assert.strictEqual(res.body.data.to_area, 'Sector 6');
      assert.strictEqual(res.body.data.transit_cost_pending, true);
      assert.strictEqual(res.body.data.estimate_breakdown, 'Packing + Loading + Unloading');
      assert.strictEqual(res.body.data.rate_per_km, 15);
      assert.strictEqual(res.body.data.total_items_count, 4);
      assert.strictEqual(res.body.data.total_estimate, res.body.data.base_handling_fee);
    });

    // 9. Appliance Request with GPS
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

    // 10. Coupon validation
    await test('POST /api/coupons/validate calculates correct discount for BHAISAFE', async () => {
      const res = await request('/api/coupons/validate', {
        method: 'POST',
        body: { code: 'BHAISAFE', order_amount: 1000 }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.discount_amount, 150);
    });

    // 11. Booking Creation & Tracking
    let createdBookingId = '';
    await test('POST /api/bookings creates an Odisha booking with safety OTP', async () => {
      const res = await request('/api/bookings', {
        method: 'POST',
        body: {
          customer_name: 'Sambit Kumar Panda',
          customer_phone: '9861998877',
          customer_email: 'sambit@gmail.com',
          city_id: 'loc-balasore',
          locality: 'OT Road, Balasore',
          pincode: '756001',
          address_line: 'Plot 105, Near FM College Chhak',
          scheduled_date: '2026-10-05',
          time_slot: '09:00 AM - 11:00 AM',
          items: [{ service_id: 'srv-tap-leak', quantity: 3 }],
          coupon_code: 'ODISHA50',
          payment_method: 'pay_after_service'
        }
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert(res.body.data.id.startsWith('KWB-BLS-'));
      assert.strictEqual(res.body.data.subtotal, 297);
      assert.strictEqual(res.body.data.discount_amount, 50);
      createdBookingId = res.body.data.id;
    });

    await test('Unauthenticated access to protected pages & APIs is blocked', async () => {
      const adminPage = await request('/admin');
      assert.strictEqual(adminPage.status, 302);
      assert(adminPage.headers.location.includes('/login'));

      const trackPage = await request('/track');
      assert.strictEqual(trackPage.status, 302);
      assert(trackPage.headers.location.includes('/login'));

      const supportPage = await request('/support');
      assert.strictEqual(supportPage.status, 200);

      const unauthQuery = await request('/api/queries', {
        method: 'POST',
        body: {
          name: 'Guest User',
          phone: '9861122334',
          city: 'Soro',
          message: 'Need callback about AC service'
        }
      });
      assert.strictEqual(unauthQuery.status, 201);

      const unauthMetrics = await request('/api/admin/metrics');
      assert.strictEqual(unauthMetrics.status, 401);

      const unauthBooking = await request(`/api/bookings/${createdBookingId}`);
      assert.strictEqual(unauthBooking.status, 401);
    });

    await test('Customer login allows own booking tracking and blocks admin & other customers', async () => {
      const regRes = await request('/api/auth/register', {
        method: 'POST',
        body: {
          full_name: 'Sambit Kumar Panda',
          phone: '9861998877',
          password: 'UserPass@123'
        }
      });
      assert.strictEqual(regRes.status, 201);
      const custCookie = regRes.headers['set-cookie'].split(';')[0];

      const ownRes = await request(`/api/bookings/${createdBookingId}`, {
        headers: { cookie: custCookie }
      });
      assert.strictEqual(ownRes.status, 200);
      assert.strictEqual(ownRes.body.data.id, createdBookingId);

      const custAdminRes = await request('/api/admin/metrics', {
        headers: { cookie: custCookie }
      });
      assert.strictEqual(custAdminRes.status, 403);

      const otherReg = await request('/api/auth/register', {
        method: 'POST',
        body: {
          full_name: 'Other Customer',
          phone: '9861777777',
          password: 'UserPass@123'
        }
      });
      const otherCookie = otherReg.headers['set-cookie'].split(';')[0];
      const forbiddenRes = await request(`/api/bookings/${createdBookingId}`, {
        headers: { cookie: otherCookie }
      });
      assert.strictEqual(forbiddenRes.status, 403);
    });

    // 12. Admin Login & Metrics
    await test('Admin login accesses /api/admin/metrics and manages staff accounts', async () => {
      const loginRes = await request('/api/auth/login', {
        method: 'POST',
        body: {
          identifier: process.env.ADMIN_EMAIL || 'admin@kaamwalebhaiya.in',
          password: process.env.ADMIN_PASSWORD,
          portal: 'employee'
        }
      });
      assert.strictEqual(loginRes.status, 200);
      const adminCookie = loginRes.headers['set-cookie'].split(';')[0];

      const res = await request('/api/admin/metrics', {
        headers: { cookie: adminCookie }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.data.summary.totalBookings >= 1);
    });

    // 13. Forgot Password (Email OTP + Phone-Only Support Fallback)
    await test('POST /api/auth/forgot-password & /reset-password work for email and phone-only accounts', async () => {
      const mailer = require('../server/utils/mailer');
      let capturedOtp = '';
      mailer.setTestSender(async ({ otp }) => {
        capturedOtp = otp;
      });

      try {
        const regEmailRes = await request('/api/auth/register', {
          method: 'POST',
          body: {
            full_name: 'Reset Email User',
            phone: '9861554433',
            email: 'resetuser@example.com',
            password: 'OldUserPass1'
          }
        });
        assert.strictEqual(regEmailRes.status, 201);

        const forgotRes = await request('/api/auth/forgot-password', {
          method: 'POST',
          body: { identifier: '9861554433', portal: 'customer' }
        });
        assert.strictEqual(forgotRes.status, 200);
        assert.strictEqual(forgotRes.body.delivery, 'email');
        assert(/^\d{6}$/.test(capturedOtp));

        const resetRes = await request('/api/auth/reset-password', {
          method: 'POST',
          body: {
            identifier: 'resetuser@example.com',
            portal: 'customer',
            otp: capturedOtp,
            new_password: 'NewUserPass2'
          }
        });
        assert.strictEqual(resetRes.status, 200);

        const loginNewRes = await request('/api/auth/login', {
          method: 'POST',
          body: { identifier: '9861554433', password: 'NewUserPass2', portal: 'customer' }
        });
        assert.strictEqual(loginNewRes.status, 200);

        // Phone-only user gets support fallback
        const phoneOnlyForgot = await request('/api/auth/forgot-password', {
          method: 'POST',
          body: { identifier: '9861998877', portal: 'customer' }
        });
        assert.strictEqual(phoneOnlyForgot.status, 200);
        assert.strictEqual(phoneOnlyForgot.body.delivery, 'support_fallback');
      } finally {
        mailer.setTestSender(null);
      }
    });

    await db.closeDb();
  }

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
