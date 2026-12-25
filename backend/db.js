const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL;
const isLocalDbUrl = databaseUrl && /localhost|127\.0\.0\.1/i.test(databaseUrl);

const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ...(isLocalDbUrl ? {} : { ssl: { rejectUnauthorized: false } }),
    })
  : new Pool({
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'Madhu@03',
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'policynest',
    });

// Test the connection immediately when server starts
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ DATABASE CONNECTION FAILED:', err.message);
  } else {
    console.log('✅ DATABASE CONNECTED SUCCESSFULLY at:', res.rows[0].now);
  }
});

module.exports = pool;