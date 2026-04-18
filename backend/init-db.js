const { Client } = require('pg');
require('dotenv').config();

async function init() {
  const config = {
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'postgres'
  };

  const client = new Client(config);
  try {
    await client.connect();
    console.log('Connected to default postgres database.');
    
    // Check if food_delivery exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname='food_delivery'");
    if (res.rowCount === 0) {
      console.log('Creating database food_delivery...');
      await client.query('CREATE DATABASE food_delivery');
      console.log('Database created.');
    } else {
      console.log('Database food_delivery already exists.');
    }
    
    await client.end();
  } catch (err) {
    console.error('Error initializing database:', err.message);
    process.exit(1);
  }
}

init();
