const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../db');

// ==========================================
// CUSTOMER REGISTRATION ROUTE
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ message: 'User with this email already exists.' });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await pool.query(
      `INSERT INTO users (name, email, password, plain_password, phone, address, role) 
       VALUES ($1, $2, $3, $4, $5, $6, 'customer') 
       RETURNING id, name, email, role, phone, address`,
      [name, email, hashedPassword, password, phone || null, address || null]
    );

    return res.status(201).json({
      message: 'Customer registered successfully!',
      user: newUser.rows[0]
    });

  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
});

// ==========================================
// CUSTOMER LOGIN ROUTE
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Account not found. Please register first.' });
    }

    const user = userResult.rows[0];

    if (user.role !== 'customer') {
      return res.status(403).json({ message: 'Access denied. Customers only.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.status(200).json({
      message: 'Login successful!',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

// ==========================================
// 1. FETCH ALL CUSTOMERS
// ==========================================
router.get('/agent/customers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, created_at AS registered_date, role,
              COALESCE(status, 'Active') AS status,
              COALESCE(plain_password, '') AS password
       FROM users WHERE role = 'customer' ORDER BY id DESC`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).json({ message: 'Server error while fetching customers.' });
  }
});

// ==========================================
// 2. ADD A NEW CUSTOMER (AGENT)
// ==========================================
router.post('/agent/customers', async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password, plain_password, role) 
       VALUES ($1, $2, $3, $4, $5, 'customer') 
       RETURNING id, name, email, phone, created_at AS registered_date, role,
                 COALESCE(status, 'Active') AS status,
                 COALESCE(plain_password, '') AS password`,
      [name, email, phone, hashedPassword, password]
    );

    res.status(201).json({
      message: `Customer ${name} added successfully.`,
      customer: result.rows[0]
    });
  } catch (err) {
    console.error('Error adding customer:', err);
    if (err.code === '23505') { 
      return res.status(400).json({ message: 'Email already exists.' });
    }
    res.status(500).json({ message: 'Server error while adding customer.' });
  }
});

// ==========================================
// 3. UPDATE CUSTOMER DETAILS
// ==========================================
router.put('/agent/customers/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, password } = req.body;

  try {
    let result;
    if (password && password.trim() !== '') {
      const rawPassword = password.trim();
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      result = await pool.query(
        `UPDATE users SET name = $1, email = $2, phone = $3, password = $4, plain_password = $5
         WHERE id = $6 AND role = 'customer' 
         RETURNING id, name, email, phone, created_at AS registered_date, role,
                   COALESCE(status, 'Active') AS status,
                   COALESCE(plain_password, '') AS password`,
        [name, email, phone, hashedPassword, rawPassword, id]
      );
    } else {
      result = await pool.query(
        `UPDATE users SET name = $1, email = $2, phone = $3 
         WHERE id = $4 AND role = 'customer' 
         RETURNING id, name, email, phone, created_at AS registered_date, role,
                   COALESCE(status, 'Active') AS status,
                   COALESCE(plain_password, '') AS password`,
        [name, email, phone, id]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    res.status(200).json({
      message: `Customer ${name} updated successfully.`,
      customer: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating customer:', err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Email already exists.' });
    }
    res.status(500).json({ message: 'Server error while updating customer.' });
  }
});

// ==========================================
// 4. DELETE CUSTOMER
// ==========================================
router.delete('/agent/customers/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM users WHERE id = $1 AND role = 'customer' RETURNING id", [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    res.status(200).json({ message: 'Customer deleted successfully.' });
  } catch (err) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ message: 'Server error while deleting customer.' });
  }
});

// Export the router so server.js can load it successfully
module.exports = router;

// ==========================================
// AGENT LOGIN ROUTE
// ==========================================
router.post('/agent/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Query the agents table by email
    const agentResult = await pool.query('SELECT * FROM agents WHERE email = $1', [email]);
    
    if (agentResult.rows.length === 0) {
      return res.status(401).json({ message: 'Account not found. Please ensure your email is registered by an admin.' });
    }

    const agent = agentResult.rows[0];

    // Support both hashed passwords and plain-text test passwords
    let isMatch = false;
    if (agent.password && agent.password.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, agent.password);
    } else {
      isMatch = (password === agent.password);
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.status(200).json({
      message: 'Agent login successful!',
      token: 'sample-agent-jwt-token',
      role: 'agent',
      agent: {
        id: agent.id,
        name: agent.name,
        email: agent.email,
        role: agent.role || 'agent'
      }
    });

  } catch (error) {
    console.error('Agent Login Error:', error);
    return res.status(500).json({ message: 'Server error during agent login.' });
  }
});

module.exports = router;


// ==========================================
// VERIFY AGENT ROUTE (For Dashboard Session)
// ==========================================
router.get('/verify-agent', async (req, res) => {
  try {
    return res.status(200).json({ message: 'Agent session valid.' });
  } catch (error) {
    console.error('Verify Agent Error:', error);
    return res.status(500).json({ message: 'Server error during verification.' });
  }
});

// Export router once at the very end
module.exports = router;


// ==========================================
// CREATE A NEW POLICY (ADMIN)
// ==========================================
router.post('/admin/policies', async (req, res) => {
  const { id, title, category, premium, coverage, badge, badgeColor, features } = req.body;
  
  try {
    if (!id || !title || !category || !premium || !coverage) {
      return res.status(400).json({ message: 'Missing required policy fields.' });
    }

    const result = await pool.query(
      `INSERT INTO policies (id, title, category, premium, coverage, badge, badge_color, features) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [id, title, category.toUpperCase(), premium, coverage, badge || 'NEW', badgeColor || 'bg-rose-950/80 text-rose-400 border-rose-800/50', features || []]
    );

    res.status(201).json({
      message: `Policy ${title} created successfully!`,
      policy: result.rows[0]
    });
  } catch (err) {
    console.error('Error creating policy:', err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Policy ID already exists.' });
    }
    res.status(500).json({ message: 'Server error while creating policy.' });
  }
});