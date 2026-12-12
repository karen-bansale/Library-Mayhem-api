const { Answer } = require('../models');

function findByPlayerAndQuestion(playerId, questionId, transaction) {
  return Answer.findOne({
    where: { player_id: playerId, question_id: questionId },
    transaction,
  });
}

function create(data, transaction) {
  return Answer.create(data, { transaction });
}

module.exports = { findByPlayerAndQuestion, create };
