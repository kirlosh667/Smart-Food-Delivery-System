const { Client } = require('pg');

async function run() {
  const client = new Client({
    user: 'postgres',
    password: 'postgres',
    host: 'localhost',
    port: 5432,
    database: 'postgres'
  });
  await client.connect();
  const res = await client.query("SELECT 1 FROM pg_database WHERE datname='food_delivery'");
  if (res.rowCount === 0) {
    console.log('Database food_delivery DOES NOT EXIST. Creating...');
    await client.query('CREATE DATABASE food_delivery');
    console.log('Database food_delivery CREATED.');
  } else {
    console.log('Database food_delivery EXISTS.');
  }
  await client.end();
}

run();
