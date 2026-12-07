'use strict';

const resultsRepository = require('../repositories/results.repository');

function rankPlayers(players) {
  const rankByPlayer = new Map();
  const completed = players
    .filter((player) => player.completed)
    .slice()
    .sort((left, right) => Number(right.score) - Number(left.score));

  let rank = 0;
  let previousScore = null;

  completed.forEach((player, index) => {
    const score = Number(player.score);

    if (previousScore === null || score !== previousScore) {
      rank = index + 1;
      previousScore = score;
    }

    rankByPlayer.set(player, rank);
  });

  return players.map((player) => ({
    ...player,
    score: Number(player.score),
    completed: Boolean(player.completed),
    rank: player.completed ? rankByPlayer.get(player) ?? null : null
  }));
}

async function findAll(since = null) {
  const games = await resultsRepository.findFinishedGames(since);

  return (games || []).map((game) => ({
    session_code: String(game.session_code),
    ended_at: game.ended_at,
    game: String(game.game || game.session_code),
    podium: rankPlayers(game.players || game.podium || [])
  }));
}

module.exports = {
  rankPlayers,
  findAll,
  findFinishedGames: findAll
};