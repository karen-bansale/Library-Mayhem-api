// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const routes = require('./routes'); // General routes (tulad ng /users)
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const authRoutes = require('./routes/auth.routes'); // Auth routes

const app = express();

app.use(express.json());

// 1. I-mount ang Auth routes sa ilalim ng /api/v1/auth (para maging /api/v1/auth/login, /api/v1/auth/me, etc.)
app.use('/api/v1/auth', authRoutes);

// 2. I-mount ang general routes sa ilalim ng /api/v1 (para gumana ang /api/v1/users)
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;