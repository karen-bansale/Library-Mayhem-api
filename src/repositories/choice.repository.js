const { Choice } = require('../models');

function findAllByQuestion(questionId, transaction) {
  return Choice.findAll({
    where: { question_id: questionId },
    order: [['choice_id', 'ASC']],
    transaction,
  });
}

function findById(choiceId, transaction) {
  return Choice.findByPk(choiceId, { transaction });
}

function create(data, transaction) {
  return Choice.create(data, { transaction });
}

async function replace(questionId, choices, transaction) {
  await Choice.destroy({ where: { question_id: questionId }, transaction });
  return Choice.bulkCreate(
    choices.map((choice) => ({ ...choice, question_id: questionId })),
    { transaction, returning: true }
  );
}

module.exports = { findAllByQuestion, findById, create, replace };
