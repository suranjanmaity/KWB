// Standalone Database Setup & Seed Script (Supabase Postgres or Local SQLite)
require('dotenv').config();
const db = require('./database');

async function main() {
  try {
    console.log(`🔌 Connecting to ${db.isPostgres() ? 'Supabase PostgreSQL' : 'Local SQLite'}...`);
    await db.initDb();

    const locCount = await db.queryOne('SELECT COUNT(*) as count FROM locations');
    const srvCount = await db.queryOne('SELECT COUNT(*) as count FROM services');
    const cabCount = await db.queryOne('SELECT COUNT(*) as count FROM cab_vehicles');
    const packerCount = await db.queryOne('SELECT COUNT(*) as count FROM packer_items');

    console.log('📊 Database Verification Summary:');
    console.log(`   - Locations:     ${locCount.count}`);
    console.log(`   - Services:      ${srvCount.count}`);
    console.log(`   - Cab Vehicles:  ${cabCount.count}`);
    console.log(`   - Packer Items:  ${packerCount.count}`);

    await db.closeDb();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    await db.closeDb();
    process.exit(1);
  }
}

main();
