'use strict';

const express = require('express');
const requireResultsKey = require('../middlewares/require-results-key');
const resultsService = require('../services/results.service');

const router = express.Router();

router.get(
  '/',
  requireResultsKey,
  async (req, res, next) => {
    try {
      let since = null;

      if (req.query.since) {
        const date = new Date(req.query.since);

        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            error: {
              code: 'INVALID_SINCE',
              message: 'since must be a valid date and time'
            }
          });
        }

        since = date.toISOString();
      }

      const games = await resultsService.findAll(since);

      const results = (games || []).map((game) => {
        const players = (game.players || game.podium || []).map((player) => ({
          school_id: String(player.school_id),
          nickname: String(player.nickname),
          score: Number(player.score),
          completed: Boolean(player.completed)
        }));

        return {
          game: 'library-mayhem',
          session_code: String(game.session_code).padStart(6, '0'),
          ended_at: new Date(game.ended_at).toISOString(),
          players,
          podium: game.podium || []
        };
      });

      return res.status(200).json({
        game: 'library-mayhem',
        generated_at: new Date().toISOString(),
        results
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;