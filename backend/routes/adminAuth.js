const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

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

module.exports = router;