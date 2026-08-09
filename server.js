const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const quotesRouter = require('./routes/quotes');
const favoritesRouter = require('./routes/favorites');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection Setup
const MONGODB_URI = process.env.MONGODB_URI;

if (MONGODB_URI) {
  console.log('Attempting connection to MongoDB Atlas...');
  mongoose
    .connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000 // 10s timeout
    })
    .then(() => {
      console.log('Successfully connected to MongoDB Atlas database.');
    })
    .catch((err) => {
      console.error('MongoDB Atlas connection failure:', err.message);
      console.warn('Verify MongoDB Atlas Network Access (0.0.0.0/0) and credentials in Render Environment Variables.');
    });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection runtime error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected.');
  });
} else {
  console.warn('Warning: MONGODB_URI environment variable is not defined.');
  console.warn('Application running without database persistence. Set MONGODB_URI to enable Favorites API.');
}

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const readyStateMap = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbState = readyStateMap[mongoose.connection.readyState] || 'unknown';

  return res.status(200).json({
    status: 'OK',
    message: 'Quote Generator API is running',
    database: dbState,
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/quote', quotesRouter);
app.use('/api/favorites', favoritesRouter);

// Fallback to index.html for single page application routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    message: 'Internal server error'
  });
});

// Start Server
const server = app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`Quote Generator Server listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Local URL: http://localhost:${PORT}`);
  console.log(`=================================================`);
});

module.exports = { app, server };
