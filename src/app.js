'use strict';

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const gameInfoRoutes = require('./routes/game-info.routes');
const resultsRoutes = require('./routes/results.routes');
const healthRoutes = require('./routes/health.routes');
const errorHandler = require('./middlewares/error-handler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = String(process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  }
}));

app.use('/api/v1/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/api/v1/users', userRoutes);
app.use('/users', userRoutes);

app.use('/api/v1/game-info', gameInfoRoutes);
app.use('/game-info', gameInfoRoutes);

app.use('/api/v1/results', resultsRoutes);
app.use('/results', resultsRoutes);

app.use('/api/v1/health', healthRoutes);
app.use('/health', healthRoutes);

app.use((req, res) => {
  return res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`
    }
  });
});

app.use(errorHandler);

module.exports = app;