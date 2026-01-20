const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Global error logging to understand why the backend stops
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection in backend:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception in backend:', error);
});

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import database
const db = require('./models');

// Import routes
const usersRoutes = require('./routes/users');
const locationsRoutes = require('./routes/locations');
const tasksRoutes = require('./routes/tasks');
const transitionsRoutes = require('./routes/transitions');
const emailRoutes = require('./routes/email');
const adminRoutes = require('./routes/admin');
const programsRoutes = require('./routes/programs');

// Use routes
app.use('/api/users', usersRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/transitions', transitionsRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/programs', programsRoutes);

// Simple healthcheck route for deployment verification
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Sync database and start server
db.sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error during database sync:', err);
    process.exit(1);
  });

module.exports = app;
