const { Question, Choice } = require('../models');

function findById(id, options = {}) {
  return Question.findByPk(id, options);
}

function findBySetPosition(setId, position, options = {}) {
  return Question.findOne({
    where: { set_id: setId, position },
    include: [{ model: Choice, as: 'choices' }],
    ...options,
  });
}

async function countBySet(setId, transaction) {
  return Question.count({ where: { set_id: setId }, transaction });
}

function findAllBySet(setId, options = {}) {
  return Question.findAll({
    where: { set_id: setId },
    order: [['position', 'ASC'], ['question_id', 'ASC']],
    include: [{ model: Choice, as: 'choices' }],
    ...options,
  });
}

async function nextPosition(setId, transaction) {
  const last = await Question.findOne({
    where: { set_id: setId },
    order: [['position', 'DESC']],
    transaction,
  });
  return last ? Number(last.position) + 1 : 1;
}

function create(data, transaction) {
  return Question.create(data, { transaction });
}

function update(question, changes, transaction) {
  return question.update(changes, { transaction });
}

function remove(question, transaction) {
  return question.destroy({ transaction });
}

async function renumber(setId, transaction) {
  const questions = await findAllBySet(setId, { transaction });
  for (let i = 0; i < questions.length; i += 1) {
    await questions[i].update({ position: i + 1 }, { transaction });
  }
}

module.exports = { findById, findBySetPosition, countBySet, findAllBySet, nextPosition, create, update, remove, renumber };
