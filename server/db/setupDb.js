// Standalone PostgreSQL Database Setup & Seed Script
require('dotenv').config();
const db = require('./database');

async function main() {
  try {
    const cfg = db.getPostgresConfig();
    const target = cfg.host || 'DATABASE_URL';
    console.log(`🔌 Connecting to PostgreSQL (${target})...`);
    await db.initDb();

    const locCount = await db.queryOne('SELECT COUNT(*) as count FROM public.locations');
    const srvCount = await db.queryOne('SELECT COUNT(*) as count FROM public.services');
    const cabCount = await db.queryOne('SELECT COUNT(*) as count FROM public.cab_vehicles');
    const packerCount = await db.queryOne('SELECT COUNT(*) as count FROM public.packer_items');

    console.log('📊 PostgreSQL Verification Summary:');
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
