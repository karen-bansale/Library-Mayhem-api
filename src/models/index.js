// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

// I-load ang User model rito
const User = require('./user')(sequelize, DataTypes);

// Kung may mga associations ka pa sa hinaharap, ilagay rito:
// User.hasMany(...);

module.exports = { sequelize, Sequelize, DataTypes, User };