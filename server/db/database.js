// SQLite Database Initialization & Helper for Kaam Wale Bhaiya
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const seedData = require('../seeds/seedData');

const dbPath = path.resolve(__dirname, 'kwb.sqlite');
const schemaPath = path.resolve(__dirname, 'schema.sql');

// Open or create SQLite DB
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  // Safe column migration for existing database files
  const locColumns = db.prepare("PRAGMA table_info(locations)").all().map(c => c.name);
  if (!locColumns.includes('transportation_charge_per_km')) {
    try { db.exec("ALTER TABLE locations ADD COLUMN transportation_charge_per_km REAL DEFAULT 15"); } catch (e) {}
  }
  if (!locColumns.includes('latitude')) {
    try { db.exec("ALTER TABLE locations ADD COLUMN latitude REAL"); } catch (e) {}
  }
  if (!locColumns.includes('longitude')) {
    try { db.exec("ALTER TABLE locations ADD COLUMN longitude REAL"); } catch (e) {}
  }

  // 1. Upsert Locations
  const upsertLoc = db.prepare(`
    INSERT INTO locations (id, city_name, city_name_odia, city_name_hindi, state, is_active, pincodes, popular_areas, partner_count, average_eta_minutes, transportation_charge_per_km, latitude, longitude)
    VALUES (@id, @city_name, @city_name_odia, @city_name_hindi, @state, @is_active, @pincodes, @popular_areas, @partner_count, @average_eta_minutes, @transportation_charge_per_km, @latitude, @longitude)
    ON CONFLICT(id) DO UPDATE SET
      city_name = excluded.city_name,
      city_name_odia = excluded.city_name_odia,
      city_name_hindi = excluded.city_name_hindi,
      pincodes = excluded.pincodes,
      popular_areas = excluded.popular_areas,
      partner_count = excluded.partner_count,
      average_eta_minutes = excluded.average_eta_minutes,
      transportation_charge_per_km = excluded.transportation_charge_per_km,
      latitude = excluded.latitude,
      longitude = excluded.longitude
  `);
  const upsertManyLocs = db.transaction((locs) => {
    for (const loc of locs) upsertLoc.run(loc);
  });
  upsertManyLocs(seedData.locations);

  // 2. Upsert Categories
  const upsertCat = db.prepare(`
    INSERT INTO categories (id, slug, name, name_odia, name_hindi, tagline, icon, discount_badge, sort_order)
    VALUES (@id, @slug, @name, @name_odia, @name_hindi, @tagline, @icon, @discount_badge, @sort_order)
    ON CONFLICT(id) DO UPDATE SET
      slug = excluded.slug,
      name = excluded.name,
      name_odia = excluded.name_odia,
      name_hindi = excluded.name_hindi,
      tagline = excluded.tagline,
      icon = excluded.icon,
      discount_badge = excluded.discount_badge,
      sort_order = excluded.sort_order
  `);
  const upsertManyCats = db.transaction((cats) => {
    for (const cat of cats) upsertCat.run(cat);
  });
  upsertManyCats(seedData.categories);

  // 3. Upsert Services
  const upsertSrv = db.prepare(`
    INSERT INTO services (id, category_id, slug, name, name_odia, name_hindi, price, original_price, duration_minutes, rating, review_count, warranty_days, badge, short_description, inclusions, exclusions, image_url, is_active)
    VALUES (@id, @category_id, @slug, @name, @name_odia, @name_hindi, @price, @original_price, @duration_minutes, @rating, @review_count, @warranty_days, @badge, @short_description, @inclusions, @exclusions, @image_url, @is_active)
    ON CONFLICT(id) DO UPDATE SET
      category_id = excluded.category_id,
      slug = excluded.slug,
      name = excluded.name,
      name_odia = excluded.name_odia,
      name_hindi = excluded.name_hindi,
      price = excluded.price,
      original_price = excluded.original_price,
      duration_minutes = excluded.duration_minutes,
      rating = excluded.rating,
      review_count = excluded.review_count,
      warranty_days = excluded.warranty_days,
      badge = excluded.badge,
      short_description = excluded.short_description,
      inclusions = excluded.inclusions,
      exclusions = excluded.exclusions,
      image_url = excluded.image_url,
      is_active = excluded.is_active
  `);
  const upsertManySrvs = db.transaction((srvs) => {
    for (const srv of srvs) upsertSrv.run(srv);
  });
  upsertManySrvs(seedData.services);

  // 4. Seed Cab Vehicles
  const cabCount = db.prepare('SELECT COUNT(*) as count FROM cab_vehicles').get().count;
  if (cabCount === 0 && seedData.cabVehicles && seedData.cabVehicles.length > 0) {
    const insertCab = db.prepare(`
      INSERT INTO cab_vehicles (id, category_id, vehicle_model, vehicle_number, location_id, location_name, seating_capacity, rate_per_km, base_fare, driver_name, driver_phone, driver_rating, photo_url, is_available)
      VALUES (@id, @category_id, @vehicle_model, @vehicle_number, @location_id, @location_name, @seating_capacity, @rate_per_km, @base_fare, @driver_name, @driver_phone, @driver_rating, @photo_url, @is_available)
      ON CONFLICT(id) DO NOTHING
    `);
    const insertManyCabs = db.transaction((cabs) => {
      for (const cab of cabs) insertCab.run(cab);
    });
    insertManyCabs(seedData.cabVehicles);
  }

  // 5. Seed Packer Items
  const packerCount = db.prepare('SELECT COUNT(*) as count FROM packer_items').get().count;
  if (packerCount === 0 && seedData.packerItems && seedData.packerItems.length > 0) {
    const insertPacker = db.prepare(`
      INSERT INTO packer_items (id, name, name_odia, category, volume_cft, approx_weight_kg, icon)
      VALUES (@id, @name, @name_odia, @category, @volume_cft, @approx_weight_kg, @icon)
      ON CONFLICT(id) DO NOTHING
    `);
    const insertManyPackers = db.transaction((items) => {
      for (const item of items) insertPacker.run(item);
    });
    insertManyPackers(seedData.packerItems);
  }

  // 6. Technicians (if empty)
  const techCount = db.prepare('SELECT COUNT(*) as count FROM technicians').get().count;
  if (techCount === 0) {
    const insertTech = db.prepare(`
      INSERT INTO technicians (id, name, phone, city_id, specialty, rating, jobs_completed, photo_url, police_verified, is_available, languages)
      VALUES (@id, @name, @phone, @city_id, @specialty, @rating, @jobs_completed, @photo_url, @police_verified, @is_available, @languages)
      ON CONFLICT(id) DO NOTHING
    `);
    const insertManyTechs = db.transaction((techs) => {
      for (const tech of techs) insertTech.run(tech);
    });
    insertManyTechs(seedData.technicians);
  }

  // 7. Coupons (if empty)
  const cpnCount = db.prepare('SELECT COUNT(*) as count FROM coupons').get().count;
  if (cpnCount === 0) {
    const insertCpn = db.prepare(`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, description, is_active)
      VALUES (@code, @discount_type, @discount_value, @min_order_amount, @max_discount, @description, @is_active)
      ON CONFLICT(code) DO NOTHING
    `);
    const insertManyCpns = db.transaction((cpns) => {
      for (const cpn of cpns) insertCpn.run(cpn);
    });
    insertManyCpns(seedData.coupons);
  }

  console.log('✅ Kaam Wale Bhaiya database updated with 22 Odisha locations, 9 home appliances, travel cabs, and packers & movers catalog.');
}

initDb();

module.exports = db;
