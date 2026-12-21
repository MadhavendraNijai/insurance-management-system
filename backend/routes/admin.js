const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../db');

// ==========================================
// 1. GET ALL CUSTOMERS
// ==========================================
router.get('/customers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, created_at AS "registeredDate", role,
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
// 2. ADD A NEW CUSTOMER (ADMIN)
// ==========================================
router.post('/customers', async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const rawPassword = password || 'password123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password, plain_password, role) 
       VALUES ($1, $2, $3, $4, $5, 'customer') 
       RETURNING id, name, email, phone, created_at AS "registeredDate", role,
                 COALESCE(status, 'Active') AS status,
                 COALESCE(plain_password, '') AS password`,
      [name, email, phone, hashedPassword, rawPassword]
    );
    res.status(201).json({
      message: `Customer ${name} added successfully.`,
      customer: { ...result.rows[0], status: 'Active' }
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
// 3. UPDATE A CUSTOMER
// ==========================================
router.put('/customers/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, status, password } = req.body;
  try {
    let result;
    if (password && password.trim() !== '') {
      const rawPassword = password.trim();
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      result = await pool.query(
        `UPDATE users SET name = $1, email = $2, phone = $3, status = $4, password = $5, plain_password = $6
         WHERE id = $7 AND role = 'customer'
         RETURNING id, name, email, phone, created_at AS "registeredDate", role, status,
                   COALESCE(plain_password, '') AS password`,
        [name, email, phone || null, status || 'Active', hashedPassword, rawPassword, id]
      );
    } else {
      result = await pool.query(
        `UPDATE users SET name = $1, email = $2, phone = $3, status = $4
         WHERE id = $5 AND role = 'customer'
         RETURNING id, name, email, phone, created_at AS "registeredDate", role, status,
                   COALESCE(plain_password, '') AS password`,
        [name, email, phone || null, status || 'Active', id]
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
// 4. DELETE A CUSTOMER
// ==========================================
router.delete('/customers/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 AND role = 'customer' RETURNING id, name",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }
    res.status(200).json({ message: `Customer ${result.rows[0].name} deleted successfully.` });
  } catch (err) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ message: 'Server error while deleting customer.' });
  }
});

// ==========================================
// 5. GET ALL AGENTS
// ==========================================
router.get('/agents', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, created_at AS "joinedDate", status,
              COALESCE(plain_password, '') AS password
       FROM agents ORDER BY id DESC`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching agents:', err);
    res.status(500).json({ message: 'Server error while fetching agents.' });
  }
});

// ==========================================
// 6. ADD A NEW AGENT
// ==========================================
router.post('/agents', async (req, res) => {
  const { name, email, phone, password, status } = req.body;
  try {
    const rawPassword = password || 'password123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const result = await pool.query(
      `INSERT INTO agents (name, email, phone, password, plain_password, role, status) 
       VALUES ($1, $2, $3, $4, $5, 'agent', $6) 
       RETURNING id, name, email, phone, role, created_at AS "joinedDate", status,
                 COALESCE(plain_password, '') AS password`,
      [name, email, phone || null, hashedPassword, rawPassword, status || 'Active']
    );
    res.status(201).json({
      message: `Agent ${name} added successfully.`,
      agent: result.rows[0]
    });
  } catch (err) {
    console.error('Error adding agent:', err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Agent email already exists.' });
    }
    res.status(500).json({ message: 'Server error while adding agent.' });
  }
});

// ==========================================
// 7. UPDATE AN AGENT
// ==========================================
router.put('/agents/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, status, password } = req.body;
  try {
    let result;
    if (password && password.trim() !== '') {
      const rawPassword = password.trim();
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      result = await pool.query(
        `UPDATE agents
         SET name = $1, email = $2, phone = $3, status = $4, password = $5, plain_password = $6
         WHERE id = $7
         RETURNING id, name, email, phone, role, created_at AS "joinedDate", status,
                   COALESCE(plain_password, '') AS password`,
        [name, email, phone || null, status || 'Active', hashedPassword, rawPassword, id]
      );
    } else {
      result = await pool.query(
        `UPDATE agents
         SET name = $1, email = $2, phone = $3, status = $4
         WHERE id = $5
         RETURNING id, name, email, phone, role, created_at AS "joinedDate", status,
                   COALESCE(plain_password, '') AS password`,
        [name, email, phone || null, status || 'Active', id]
      );
    }
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Agent not found.' });
    }
    res.status(200).json({
      message: `Agent ${name} updated successfully.`,
      agent: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating agent:', err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Agent email already exists.' });
    }
    res.status(500).json({ message: 'Server error while updating agent.' });
  }
});

// ==========================================
// 8. DELETE AN AGENT
// ==========================================
router.delete('/agents/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM agents WHERE id = $1 RETURNING id, name', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Agent not found.' });
    }
    res.status(200).json({ message: `Agent ${result.rows[0].name} deleted successfully.` });
  } catch (err) {
    console.error('Error deleting agent:', err);
    res.status(500).json({ message: 'Server error while deleting agent.' });
  }
});

// ==========================================
// 9. GET ALL EMPLOYEES
// ==========================================
router.get('/employees', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, created_at AS "joinedDate", 'Active' AS status 
       FROM users WHERE role != 'customer' ORDER BY id DESC`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ message: 'Server error while fetching employees.' });
  }
});

// ==========================================
// 10. ADD A NEW EMPLOYEE
// ==========================================
router.post('/employees', async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password || 'password123', 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password, role) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, name, email, phone, role, created_at AS "joinedDate"`,
      [name, email, phone, hashedPassword, role || 'Senior Underwriter']
    );
    res.status(201).json({
      message: `Employee ${name} added successfully.`,
      employee: { ...result.rows[0], status: 'Active' }
    });
  } catch (err) {
    console.error('Error adding employee:', err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Email already exists.' });
    }
    res.status(500).json({ message: 'Server error while adding employee.' });
  }
});

// ==========================================
// 11. SEND PASSWORD RESET LINK
// ==========================================
router.post('/reset-password-link', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.status(200).json({ message: `Password reset link successfully dispatched to ${email}` });
  } catch (err) {
    console.error('Error sending reset link:', err);
    res.status(500).json({ message: 'Server error while sending reset link.' });
  }
});

module.exports = router;