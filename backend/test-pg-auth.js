const { Client } = require('pg');

async function testConnection(pwd) {
  const client = new Client({
    user: 'postgres',
    password: pwd,
    host: 'localhost',
    port: 5432,
    database: 'postgres'
  });
  try {
    await client.connect();
    console.log(`✅ Connection SUCCESS with password: "${pwd}"`);
    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ Connection FAILED with password: "${pwd}" — ${err.message}`);
    return false;
  }
}

async function run() {
  const pwds = ['postgres', '', 'root', 'admin', 'password'];
  for (const pwd of pwds) {
    if (await testConnection(pwd)) break;
  }
}

run();
