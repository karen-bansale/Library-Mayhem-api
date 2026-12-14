'use strict';

const helmet = require('helmet');
const env = require('./config/env');
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const gameInfoRoutes = require('./routes/game-info.routes');
const resultsRoutes = require('./routes/results.routes');
const healthRoutes = require('./routes/health.routes');
const docsRoutes = require('./routes/docs.routes');
const errorHandler = require('./middlewares/error-handler');
const questionSetRoutes = require('./routes/question-set.routes');
const sessionRoutes = require('./routes/session.routes');
const currentUser = require('./middlewares/current-user');

const app = express();

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, done) => done(null, !origin || env.corsOrigins.includes(origin)),
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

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
app.use('/api/v1', docsRoutes);

app.use('/api/v1/question-set', questionSetRoutes);
app.use('/question-set', questionSetRoutes);

app.use('/api/v1/session', sessionRoutes);
app.use('/session', sessionRoutes);

app.use('/api/v1/question-sets', currentUser, questionSetRoutes);
app.use('/question-sets', currentUser, questionSetRoutes);

app.use('/api/v1/sessions', currentUser, sessionRoutes);
app.use('/sessions', currentUser, sessionRoutes);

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
