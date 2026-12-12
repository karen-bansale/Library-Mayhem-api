'use strict';

const { sequelize } = require('../models');

async function findFinishedGames(since = null) {
  const replacements = {};
  let sinceFilter = '';

  if (since) {
    sinceFilter = 'AND gs.ended_at >= :since';
    replacements.since = since;
  }

  const rows = await sequelize.query(
    `
      SELECT
        gs.session_id,
        gs.session_code,
        gs.ended_at,
        u.school_id,
        p.nickname,
        p.score,
        p.finished_at
      FROM game_sessions gs
      JOIN players p ON p.session_id = gs.session_id
      JOIN users u ON u.user_id = p.user_id
      WHERE gs.status IN ('FINISHED', 'CLOSED')
        AND gs.ended_at IS NOT NULL
        ${sinceFilter}
      ORDER BY gs.ended_at DESC, p.score DESC
    `,
    {
      replacements,
      type: sequelize.QueryTypes.SELECT
    }
  );

  const games = new Map();

  for (const row of rows) {
    if (!games.has(row.session_id)) {
      games.set(row.session_id, {
        session_code: String(row.session_code),
        ended_at: row.ended_at,
        players: []
      });
    }

    games.get(row.session_id).players.push({
      school_id: String(row.school_id),
      nickname: String(row.nickname),
      score: Number(row.score),
      completed: row.finished_at !== null
    });
  }

  return Array.from(games.values());
}

module.exports = {
  findFinishedGames,
  findFinishedAfter: findFinishedGames,
  findAll: findFinishedGames
};