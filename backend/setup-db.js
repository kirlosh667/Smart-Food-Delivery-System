const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/db');

async function setup() {
  console.log('🔄 Starting Database Initialization...');
  
  try {
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const seedPath = path.join(__dirname, 'database', 'seed.sql');
    
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    
    console.log('📜 Running Schema...');
    // Split by semicolons is naive but usually works for simple schemas. 
    // PostgreSQL can also handle the whole block if passed correctly.
    await pool.query(schemaSql);
    console.log('✅ Schema Applied.');
    
    console.log('🌱 Seeding Data...');
    await pool.query(seedSql);
    console.log('✅ Seed Data Applied.');
    
    console.log('🚀 Database is ready!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Setup Failed:', err.message);
    process.exit(1);
  }
}

setup();
