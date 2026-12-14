// Loads .env once and fails fast when a required key is missing.
require('dotenv').config({ quiet: true });
require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';
const localDatabaseKeys = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const required = ['HUB_API_KEY', 'JWT_SECRET', 'CORS_ORIGINS'];

if (!process.env.DATABASE_URL) {
  required.push(...localDatabaseKeys);
}

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required .env keys: ${missing.join(', ')}. ` +
      'Copy .env.example to .env and fill in your own values.'
  );
}

const corsOrigins = String(process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const databaseName = process.env.DB_NAME || 'Library_Mayhem';

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  corsOrigins,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  jwtSecret: process.env.JWT_SECRET,
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  db: {
    url: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: nodeEnv === 'test' ? `${databaseName}_test` : databaseName,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  }
};
