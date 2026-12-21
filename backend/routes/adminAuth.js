const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

// Dedicated Admin Login Endpoint
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Verify admin hardcoded or database credentials
    if (username === 'Madhavendra' && password === 'Madhu@03') {
      const token = jwt.sign(
        { id: 999, name: 'Madhavendra', role: 'admin' },
        process.env.JWT_SECRET || 'your_jwt_secret',
        { expiresIn: '1d' }
      );

      return res.status(200).json({
        message: 'Admin login successful',
        token,
        role: 'admin'
      });
    }

    return res.status(401).json({ message: 'Invalid admin credentials.' });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ message: 'Server error during admin login.' });
  }
});

// Verify Admin JWT Session
router.get('/verify', verifyToken, authorizeRoles('admin'), (req, res) => {
  return res.status(200).json({
    valid: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      role: req.user.role
    }
  });
});

module.exports = router;