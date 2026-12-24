require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const adminAuthRoutes = require('./routes/adminAuth');
const claimsRoutes = require('./routes/claims');
const policiesRoutes = require('./routes/policies');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin-auth', adminAuthRoutes);
app.use('/api/claims', claimsRoutes);
app.use('/api/policies', policiesRoutes);

// Simple root test route to verify server status in browser
app.get('/', (req, res) => {
  res.send('PolicyNest Backend Server is running successfully!');
});

// Port configuration
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;