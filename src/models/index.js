'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');

const env = process.env.NODE_ENV || 'development';
const databaseConfig = require('../config/database');
const configs = databaseConfig.configs || databaseConfig;
const dbConfig = configs[env];

if (!dbConfig) {
  throw new Error(`Missing database config for NODE_ENV=${env}`);
}

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

fs.readdirSync(__dirname)
  .filter((file) => file !== 'index.js' && file.endsWith('.js'))
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

Object.values(db).forEach((model) => {
  if (model.associate) {
    model.associate(db);
  }
});

if (db.User && db.QuestionSet) {
  db.User.hasMany(db.QuestionSet, { foreignKey: 'host_id', as: 'questionSets' });
  db.QuestionSet.belongsTo(db.User, { foreignKey: 'host_id', as: 'host' });
}

if (db.Session && db.User) {
  db.User.hasMany(db.Session, { foreignKey: 'host_id', as: 'sessions' });
  db.Session.belongsTo(db.User, { foreignKey: 'host_id', as: 'host' });
}

if (db.Session && db.QuestionSet) {
  db.QuestionSet.hasMany(db.Session, { foreignKey: 'set_id', as: 'sessions' });
  db.Session.belongsTo(db.QuestionSet, { foreignKey: 'set_id', as: 'questionSet' });
}

if (db.Session && db.Player) {
  db.Session.hasMany(db.Player, { foreignKey: 'session_id', as: 'players' });
  db.Player.belongsTo(db.Session, { foreignKey: 'session_id', as: 'session' });
}

if (db.Player && db.User) {
  db.User.hasMany(db.Player, { foreignKey: 'user_id', as: 'players' });
  db.Player.belongsTo(db.User, { foreignKey: 'user_id', as: 'user' });
}

if (db.QuestionSet && db.Question) {
  db.QuestionSet.hasMany(db.Question, { foreignKey: 'set_id', as: 'questions' });
  db.Question.belongsTo(db.QuestionSet, { foreignKey: 'set_id', as: 'questionSet' });
}

if (db.Question && db.Choice) {
  db.Question.hasMany(db.Choice, { foreignKey: 'question_id', as: 'choices' });
  db.Choice.belongsTo(db.Question, { foreignKey: 'question_id', as: 'question' });
}

if (db.Player && db.Answer) {
  db.Player.hasMany(db.Answer, { foreignKey: 'player_id', as: 'answers' });
  db.Answer.belongsTo(db.Player, { foreignKey: 'player_id', as: 'player' });
}

if (db.Question && db.Answer) {
  db.Question.hasMany(db.Answer, { foreignKey: 'question_id', as: 'answers' });
  db.Answer.belongsTo(db.Question, { foreignKey: 'question_id', as: 'question' });
}

if (db.Choice && db.Answer) {
  db.Answer.belongsTo(db.Choice, { foreignKey: 'submitted_choice_id', as: 'submittedChoice' });
}

module.exports = db;