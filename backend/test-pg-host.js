const { Client } = require('pg');

async function testConnection(host) {
  const client = new Client({
    user: 'postgres',
    password: 'postgres',
    host: host,
    port: 5432,
    database: 'postgres'
  });
  try {
    await client.connect();
    console.log(`✅ Connection SUCCESS with host: "${host}"`);
    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ Connection FAILED with host: "${host}" — ${err.message}`);
    return false;
  }
}

async function run() {
  const hosts = ['localhost', '127.0.0.1', '::1'];
  for (const host of hosts) {
    if (await testConnection(host)) break;
  }
}

run();
