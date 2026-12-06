// Loads .env once and fails fast when a required key is missing.
require('dotenv').config({ quiet: true });
require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';
const localDatabaseKeys = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const required = ['HUB_API_KEY', 'JWT_SECRET', 'CORS_ORIGINS'];

if (nodeEnv === 'production') {
  if (!process.env.DATABASE_URL) {
    required.push(...localDatabaseKeys);
  }
} else {
  required.push(...localDatabaseKeys);
}

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required .env keys: ${missing.join(', ')}. ` +
      'Copy .env.example to .env and fill in your own values.'
  );
}

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  jwtSecret: process.env.JWT_SECRET,
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  }
};