const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'Madhu@03', 
  host: 'localhost',
  port: 5432,
  database: 'policynest'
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