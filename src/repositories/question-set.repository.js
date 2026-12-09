const { Op } = require('sequelize');
const { QuestionSet, Session, Question, Choice } = require('../models');
const { toOffset } = require('../utils/paginate');

async function findPage({ hostId = null, search = '', sort = 'set_id', order = 'asc', page = 1, limit = 10 }) {
  const where = {};

  if (hostId !== null) where.host_id = hostId;
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const paging = toOffset({ page, limit });
  return QuestionSet.findAndCountAll({
    where,
    order: [[sort, String(order).toUpperCase()]],
    limit: paging.limit,
    offset: paging.offset
  });
}

function findAll() {
  return QuestionSet.findAll({ order: [['set_id', 'ASC']] });
}

function findAllByHost(hostId) {
  return QuestionSet.findAll({ where: { host_id: hostId }, order: [['set_id', 'ASC']] });
}

function findById(id, options = {}) {
  return QuestionSet.findByPk(id, options);
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes, transaction) {
  return questionSet.update(changes, { transaction });
}

function remove(questionSet, transaction) {
  return questionSet.destroy({ transaction });
}

function isUsed(setId, transaction) {
  return Session.count({ where: { set_id: setId }, transaction }).then((count) => count > 0);
}

module.exports = { findPage, findAll, findAllByHost, findById, create, update, remove, isUsed };
