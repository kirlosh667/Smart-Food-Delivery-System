const { Client } = require('pg');

async function testConnection(user, pwd) {
  const client = new Client({
    user: user,
    password: pwd,
    host: 'localhost',
    port: 5432,
    database: 'postgres'
  });
  try {
    await client.connect();
    console.log(`✅ SUCCESS: user="${user}", password="${pwd}"`);
    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ FAILED: user="${user}", password="${pwd}" — ${err.message}`);
    return false;
  }
}

async function run() {
  const users = ['postgres', 'kirlo', 'root', 'admin'];
  const pwds = ['', 'postgres', 'password', 'admin'];
  for (const user of users) {
    for (const pwd of pwds) {
      if (await testConnection(user, pwd)) return;
    }
  }
}

run();
