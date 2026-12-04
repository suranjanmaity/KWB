// Unified Database Adapter: Supabase Postgres (pg.Pool) with Local SQLite Fallback
const path = require('path');
const fs = require('fs');
const seedData = require('../seeds/seedData');

const hasEnvKey = (key) => Object.prototype.hasOwnProperty.call(process.env, key);

let pool = null;
let sqliteDb = null;
let initPromise = null;

function isPostgres() {
  if (process.env.DB_CLIENT === 'sqlite') return false;
  if (process.env.DB_CLIENT === 'postgres') return true;
  if (process.env.NODE_ENV === 'production') return true;
  if (hasEnvKey('DATABASE_URL') || hasEnvKey('SUPABASE_DB_PASSWORD')) return true;
  return false;
}

function getPostgresConfig() {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()) {
    return {
      connectionString: process.env.DATABASE_URL.trim(),
      ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
      max: parseInt(process.env.DB_POOL_MAX || '10', 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    };
  }

  const password = process.env.SUPABASE_DB_PASSWORD ? process.env.SUPABASE_DB_PASSWORD.trim() : '';
  if (!password) {
    throw new Error(
      'Database configuration error: SUPABASE_DB_PASSWORD (or DATABASE_URL) is missing or empty. Cannot connect to Supabase PostgreSQL.'
    );
  }

  return {
    host: process.env.SUPABASE_DB_HOST || 'db.rrjghxwhdxazrzrvzevs.supabase.co',
    port: parseInt(process.env.SUPABASE_DB_PORT || '5432', 10),
    database: process.env.SUPABASE_DB_NAME || 'postgres',
    user: process.env.SUPABASE_DB_USER || 'postgres',
    password,
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    max: parseInt(process.env.DB_POOL_MAX || '10', 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  };
}

// Convert SQLite `?` positional placeholders to PostgreSQL `$1, $2, ...`
function toPgParams(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function getClient() {
  if (isPostgres()) {
    if (!pool) {
      const { Pool } = require('pg');
      pool = new Pool(getPostgresConfig());
      pool.on('error', (err) => {
        console.error('Unexpected Postgres pool error:', err);
      });
    }
    return pool;
  }

  if (!sqliteDb) {
    const Database = require('better-sqlite3');
    const dbPath = process.env.DATABASE_PATH
      ? path.resolve(process.env.DATABASE_PATH)
      : path.resolve(__dirname, 'kwb.sqlite');
    sqliteDb = new Database(dbPath);
    sqliteDb.pragma('journal_mode = WAL');
    sqliteDb.pragma('foreign_keys = ON');
  }
  return sqliteDb;
}

async function queryAll(sql, params = []) {
  if (isPostgres()) {
    const pgPool = getClient();
    const res = await pgPool.query(toPgParams(sql), params);
    return res.rows;
  }
  return getClient().prepare(sql).all(...params);
}

async function queryOne(sql, params = []) {
  if (isPostgres()) {
    const rows = await queryAll(sql, params);
    return rows[0] || null;
  }
  return getClient().prepare(sql).get(...params) || null;
}

async function execute(sql, params = []) {
  if (isPostgres()) {
    const pgPool = getClient();
    const res = await pgPool.query(toPgParams(sql), params);
    return { changes: res.rowCount || 0 };
  }
  const info = getClient().prepare(sql).run(...params);
  return { changes: info.changes || 0 };
}

async function seedDatabase() {
  // 1. Upsert Locations
  const upsertLocSql = `
    INSERT INTO locations (id, city_name, city_name_odia, city_name_hindi, state, is_active, pincodes, popular_areas, partner_count, average_eta_minutes, transportation_charge_per_km, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      city_name = EXCLUDED.city_name,
      city_name_odia = EXCLUDED.city_name_odia,
      city_name_hindi = EXCLUDED.city_name_hindi,
      pincodes = EXCLUDED.pincodes,
      popular_areas = EXCLUDED.popular_areas,
      partner_count = EXCLUDED.partner_count,
      average_eta_minutes = EXCLUDED.average_eta_minutes,
      transportation_charge_per_km = EXCLUDED.transportation_charge_per_km,
      latitude = EXCLUDED.latitude,
      longitude = EXCLUDED.longitude
  `;
  for (const loc of seedData.locations) {
    await execute(upsertLocSql, [
      loc.id, loc.city_name, loc.city_name_odia, loc.city_name_hindi,
      loc.state, loc.is_active, loc.pincodes, loc.popular_areas,
      loc.partner_count, loc.average_eta_minutes,
      loc.transportation_charge_per_km || 15, loc.latitude || null, loc.longitude || null
    ]);
  }

  // 2. Upsert Categories
  const upsertCatSql = `
    INSERT INTO categories (id, slug, name, name_odia, name_hindi, tagline, icon, discount_badge, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug = EXCLUDED.slug,
      name = EXCLUDED.name,
      name_odia = EXCLUDED.name_odia,
      name_hindi = EXCLUDED.name_hindi,
      tagline = EXCLUDED.tagline,
      icon = EXCLUDED.icon,
      discount_badge = EXCLUDED.discount_badge,
      sort_order = EXCLUDED.sort_order
  `;
  for (const cat of seedData.categories) {
    await execute(upsertCatSql, [
      cat.id, cat.slug, cat.name, cat.name_odia, cat.name_hindi,
      cat.tagline, cat.icon, cat.discount_badge, cat.sort_order
    ]);
  }

  // 3. Upsert Services
  const upsertSrvSql = `
    INSERT INTO services (id, category_id, slug, name, name_odia, name_hindi, price, original_price, duration_minutes, rating, review_count, warranty_days, badge, short_description, inclusions, exclusions, image_url, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      category_id = EXCLUDED.category_id,
      slug = EXCLUDED.slug,
      name = EXCLUDED.name,
      name_odia = EXCLUDED.name_odia,
      name_hindi = EXCLUDED.name_hindi,
      price = EXCLUDED.price,
      original_price = EXCLUDED.original_price,
      duration_minutes = EXCLUDED.duration_minutes,
      rating = EXCLUDED.rating,
      review_count = EXCLUDED.review_count,
      warranty_days = EXCLUDED.warranty_days,
      badge = EXCLUDED.badge,
      short_description = EXCLUDED.short_description,
      inclusions = EXCLUDED.inclusions,
      exclusions = EXCLUDED.exclusions,
      image_url = EXCLUDED.image_url,
      is_active = EXCLUDED.is_active
  `;
  for (const srv of seedData.services) {
    await execute(upsertSrvSql, [
      srv.id, srv.category_id, srv.slug, srv.name, srv.name_odia, srv.name_hindi,
      srv.price, srv.original_price, srv.duration_minutes, srv.rating,
      srv.review_count, srv.warranty_days, srv.badge, srv.short_description,
      srv.inclusions, srv.exclusions, srv.image_url, srv.is_active
    ]);
  }

  // 4. Cab Vehicles (seed if empty)
  const cabRow = await queryOne('SELECT COUNT(*) as count FROM cab_vehicles');
  if (Number(cabRow.count) === 0 && seedData.cabVehicles) {
    const insertCabSql = `
      INSERT INTO cab_vehicles (id, category_id, vehicle_model, vehicle_number, location_id, location_name, seating_capacity, rate_per_km, base_fare, driver_name, driver_phone, driver_rating, photo_url, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `;
    for (const cab of seedData.cabVehicles) {
      await execute(insertCabSql, [
        cab.id, cab.category_id, cab.vehicle_model, cab.vehicle_number,
        cab.location_id, cab.location_name, cab.seating_capacity,
        cab.rate_per_km, cab.base_fare, cab.driver_name, cab.driver_phone,
        cab.driver_rating, cab.photo_url, cab.is_available
      ]);
    }
  }

  // 5. Packer Items (seed if empty)
  const packerRow = await queryOne('SELECT COUNT(*) as count FROM packer_items');
  if (Number(packerRow.count) === 0 && seedData.packerItems) {
    const insertPackerSql = `
      INSERT INTO packer_items (id, name, name_odia, category, volume_cft, approx_weight_kg, icon)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `;
    for (const item of seedData.packerItems) {
      await execute(insertPackerSql, [
        item.id, item.name, item.name_odia, item.category,
        item.volume_cft, item.approx_weight_kg, item.icon
      ]);
    }
  }

  // 6. Technicians (seed if empty)
  const techRow = await queryOne('SELECT COUNT(*) as count FROM technicians');
  if (Number(techRow.count) === 0 && seedData.technicians) {
    const insertTechSql = `
      INSERT INTO technicians (id, name, phone, city_id, specialty, rating, jobs_completed, photo_url, police_verified, is_available, languages)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `;
    for (const tech of seedData.technicians) {
      await execute(insertTechSql, [
        tech.id, tech.name, tech.phone, tech.city_id, tech.specialty,
        tech.rating, tech.jobs_completed, tech.photo_url, tech.police_verified,
        tech.is_available, tech.languages
      ]);
    }
  }

  // 7. Coupons (seed if empty)
  const cpnRow = await queryOne('SELECT COUNT(*) as count FROM coupons');
  if (Number(cpnRow.count) === 0 && seedData.coupons) {
    const insertCpnSql = `
      INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, description, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(code) DO NOTHING
    `;
    for (const cpn of seedData.coupons) {
      await execute(insertCpnSql, [
        cpn.code, cpn.discount_type, cpn.discount_value,
        cpn.min_order_amount, cpn.max_discount, cpn.description, cpn.is_active
      ]);
    }
  }

  // 8. Reviews (seed if empty)
  const revRow = await queryOne('SELECT COUNT(*) as count FROM reviews');
  if (Number(revRow.count) === 0 && seedData.reviews) {
    const insertRevSql = `
      INSERT INTO reviews (id, booking_id, customer_name, city, service_name, rating, comment, verified_customer)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `;
    for (const rev of seedData.reviews) {
      await execute(insertRevSql, [
        rev.id, rev.booking_id, rev.customer_name, rev.city,
        rev.service_name, rev.rating, rev.comment, rev.verified_customer
      ]);
    }
  }

  // 9. Initial Bookings (seed if empty)
  const bkgRow = await queryOne('SELECT COUNT(*) as count FROM bookings');
  if (Number(bkgRow.count) === 0 && seedData.initialBookings) {
    const insertBkgSql = `
      INSERT INTO bookings (id, customer_name, customer_phone, customer_email, city_id, locality, pincode, address_line, landmark, alternate_phone, scheduled_date, time_slot, items, subtotal, discount_amount, safety_fee, tax_amount, total_amount, coupon_code, status, payment_method, payment_status, assigned_technician_id, safety_otp, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `;
    for (const bkg of seedData.initialBookings) {
      await execute(insertBkgSql, [
        bkg.id, bkg.customer_name, bkg.customer_phone, bkg.customer_email,
        bkg.city_id, bkg.locality, bkg.pincode, bkg.address_line, bkg.landmark,
        bkg.alternate_phone, bkg.scheduled_date, bkg.time_slot, bkg.items,
        bkg.subtotal, bkg.discount_amount, bkg.safety_fee, bkg.tax_amount,
        bkg.total_amount, bkg.coupon_code, bkg.status, bkg.payment_method,
        bkg.payment_status, bkg.assigned_technician_id, bkg.safety_otp, bkg.notes
      ]);
    }
  }

  // 10. Initial Queries (seed if empty)
  const qryRow = await queryOne('SELECT COUNT(*) as count FROM queries');
  if (Number(qryRow.count) === 0 && seedData.queries) {
    const insertQrySql = `
      INSERT INTO queries (id, name, phone, city, service_needed, query_type, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `;
    for (const qry of seedData.queries) {
      await execute(insertQrySql, [
        qry.id, qry.name, qry.phone, qry.city, qry.service_needed,
        qry.query_type, qry.message, qry.status
      ]);
    }
  }
}

async function initDb() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (isPostgres()) {
      const schemaSql = fs.readFileSync(path.resolve(__dirname, 'schema.pg.sql'), 'utf8');
      const pgPool = getClient();
      await pgPool.query(schemaSql);
      await seedDatabase();
      console.log('✅ Supabase PostgreSQL schema & Odisha seed data initialized.');
    } else {
      const sqlite = getClient();
      const schemaSql = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
      sqlite.exec(schemaSql);

      // Safe column migration for local SQLite files
      const locColumns = sqlite.prepare('PRAGMA table_info(locations)').all().map(c => c.name);
      if (!locColumns.includes('transportation_charge_per_km')) {
        try { sqlite.exec('ALTER TABLE locations ADD COLUMN transportation_charge_per_km REAL DEFAULT 15'); } catch (e) {}
      }
      if (!locColumns.includes('latitude')) {
        try { sqlite.exec('ALTER TABLE locations ADD COLUMN latitude REAL'); } catch (e) {}
      }
      if (!locColumns.includes('longitude')) {
        try { sqlite.exec('ALTER TABLE locations ADD COLUMN longitude REAL'); } catch (e) {}
      }

      await seedDatabase();
      console.log('✅ Local SQLite database initialized (set SUPABASE_DB_PASSWORD or DATABASE_URL for Supabase Postgres).');
    }
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
  }
  initPromise = null;
}

module.exports = {
  isPostgres,
  getPostgresConfig,
  queryAll,
  queryOne,
  execute,
  initDb,
  closeDb
};
