const { Player } = require('../models');

function findSeat(sessionId, userId) {
  return Player.findOne({ where: { session_id: sessionId, user_id: userId } });
}

function countBySession(sessionId) {
  return Player.count({ where: { session_id: sessionId } });
}

function create(data) {
  return Player.create(data);
}

function listBySession(sessionId) {
  return Player.findAll({
    attributes: ['nickname', 'score'],
    where: { session_id: sessionId },
    order: [['joined_at', 'ASC']],
  });
}

function leaderboard(sessionId, limit) {
  return Player.findAll({
    attributes: ['player_id', 'nickname', 'score', 'finished_at'],
    where: { session_id: sessionId },
    order: [['score', 'DESC'], ['player_id', 'ASC']],
    limit,
  });
}

function incrementScore(player, points, transaction) {
  return player.increment('score', { by: points, transaction });
}

async function setFinished(player, finishedAt, transaction) {
  return player.update({ finished_at: finishedAt }, { transaction });
}

module.exports = { findSeat, countBySession, create, listBySession, leaderboard, incrementScore, setFinished };
