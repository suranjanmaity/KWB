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

  // Check if seeded
  const locCount = db.prepare('SELECT COUNT(*) as count FROM locations').get().count;
  if (locCount === 0) {
    console.log('🌱 Seeding Kaam Wale Bhaiya database with Odisha data...');

    // 1. Locations
    const insertLoc = db.prepare(`
      INSERT INTO locations (id, city_name, city_name_odia, city_name_hindi, state, is_active, pincodes, popular_areas, partner_count, average_eta_minutes)
      VALUES (@id, @city_name, @city_name_odia, @city_name_hindi, @state, @is_active, @pincodes, @popular_areas, @partner_count, @average_eta_minutes)
    `);
    const insertManyLocs = db.transaction((locs) => {
      for (const loc of locs) insertLoc.run(loc);
    });
    insertManyLocs(seedData.locations);

    // 2. Categories
    const insertCat = db.prepare(`
      INSERT INTO categories (id, slug, name, name_odia, name_hindi, tagline, icon, discount_badge, sort_order)
      VALUES (@id, @slug, @name, @name_odia, @name_hindi, @tagline, @icon, @discount_badge, @sort_order)
    `);
    const insertManyCats = db.transaction((cats) => {
      for (const cat of cats) insertCat.run(cat);
    });
    insertManyCats(seedData.categories);

    // 3. Services
    const insertSrv = db.prepare(`
      INSERT INTO services (id, category_id, slug, name, name_odia, name_hindi, price, original_price, duration_minutes, rating, review_count, warranty_days, badge, short_description, inclusions, exclusions, image_url, is_active)
      VALUES (@id, @category_id, @slug, @name, @name_odia, @name_hindi, @price, @original_price, @duration_minutes, @rating, @review_count, @warranty_days, @badge, @short_description, @inclusions, @exclusions, @image_url, @is_active)
    `);
    const insertManySrvs = db.transaction((srvs) => {
      for (const srv of srvs) insertSrv.run(srv);
    });
    insertManySrvs(seedData.services);

    // 4. Technicians
    const insertTech = db.prepare(`
      INSERT INTO technicians (id, name, phone, city_id, specialty, rating, jobs_completed, photo_url, police_verified, is_available, languages)
      VALUES (@id, @name, @phone, @city_id, @specialty, @rating, @jobs_completed, @photo_url, @police_verified, @is_available, @languages)
    `);
    const insertManyTechs = db.transaction((techs) => {
      for (const tech of techs) insertTech.run(tech);
    });
    insertManyTechs(seedData.technicians);

    // 5. Coupons
    const insertCpn = db.prepare(`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, description, is_active)
      VALUES (@code, @discount_type, @discount_value, @min_order_amount, @max_discount, @description, @is_active)
    `);
    const insertManyCpns = db.transaction((cpns) => {
      for (const cpn of cpns) insertCpn.run(cpn);
    });
    insertManyCpns(seedData.coupons);

    // 6. Bookings
    const insertBkg = db.prepare(`
      INSERT INTO bookings (id, customer_name, customer_phone, customer_email, city_id, locality, pincode, address_line, landmark, alternate_phone, scheduled_date, time_slot, items, subtotal, discount_amount, safety_fee, tax_amount, total_amount, coupon_code, status, payment_method, payment_status, assigned_technician_id, safety_otp, notes, created_at, updated_at)
      VALUES (@id, @customer_name, @customer_phone, @customer_email, @city_id, @locality, @pincode, @address_line, @landmark, @alternate_phone, @scheduled_date, @time_slot, @items, @subtotal, @discount_amount, @safety_fee, @tax_amount, @total_amount, @coupon_code, @status, @payment_method, @payment_status, @assigned_technician_id, @safety_otp, @notes, @created_at, @updated_at)
    `);
    const insertManyBkgs = db.transaction((bkgs) => {
      for (const bkg of bkgs) insertBkg.run(bkg);
    });
    insertManyBkgs(seedData.initialBookings);

    // 7. Reviews
    const insertRev = db.prepare(`
      INSERT INTO reviews (id, booking_id, customer_name, city, service_name, rating, comment, verified_customer)
      VALUES (@id, @booking_id, @customer_name, @city, @service_name, @rating, @comment, @verified_customer)
    `);
    const insertManyRevs = db.transaction((revs) => {
      for (const rev of revs) insertRev.run(rev);
    });
    insertManyRevs(seedData.reviews);

    // 8. Queries
    const insertQry = db.prepare(`
      INSERT INTO queries (id, name, phone, city, service_needed, query_type, message, status, created_at)
      VALUES (@id, @name, @phone, @city, @service_needed, @query_type, @message, @status, @created_at)
    `);
    const insertManyQrys = db.transaction((qrys) => {
      for (const qry of qrys) insertQry.run(qry);
    });
    insertManyQrys(seedData.queries);

    console.log('✅ Database seeded successfully with Odisha home services data!');
  }
}

initDb();

module.exports = db;
