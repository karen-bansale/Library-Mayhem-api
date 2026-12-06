require('dotenv').config();

function fromDatabaseUrl(databaseUrl, overrides = {}) {
  if (!databaseUrl) return null;

  const url = new URL(databaseUrl);

  return {
    database: decodeURIComponent(url.pathname.slice(1)),
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    host: url.hostname,
    port: Number(url.port || 5432),
    ...overrides
  };
}

const common = {
  username: process.env.DB_USERNAME || process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  dialect: 'postgres',
  logging: false,
  seederStorage: 'sequelize',
  dialectOptions: {
    connectTimeout: 3000
  },
  pool: {
    acquire: 3000,
    idle: 10000,
    max: 5
  }
};

const productionUrlConfig = fromDatabaseUrl(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  seederStorage: 'sequelize',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
});

module.exports = {
  development: {
    ...common,
    database: process.env.DB_NAME || 'Library_Mayhem'
  },
  test: {
    ...common,
    database: process.env.DB_TEST_NAME || 'Library_Mayhem'
  },
  production: productionUrlConfig || {
    ...common,
    database: process.env.DB_NAME || 'Library_Mayhem'
  }
};