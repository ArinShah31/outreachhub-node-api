const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Attach workspaceId safely (this is the CORRECT way)
app.use((req, res, next) => {
  const db = req.app.locals.db;
  if (!db) return next();

  db.collection('workspaces').findOne({})
    .then(workspace => {
      if (workspace?._id) {
        req.workspaceId = workspace._id;
      }
      next();
    })
    .catch(() => next()); // ignore error, just continue
});

// Routes — ONLY UNCOMMENT ONE BY ONE WHEN THE FILE EXISTS
app.use('/api/users', require('./routes/user'));
app.use('/api/contacts', require('./routes/contact'));
// app.use('/api/messages', require('./routes/message'));
// app.use('/api/campaigns', require('./routes/campaign'));
// app.use('/api/workspaces', require('./routes/workspace'));

// 404 handler (safe version)
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

module.exports = app;