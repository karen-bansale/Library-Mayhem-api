'use strict';

const resultsService = require('../services/results.service');

async function getResults(req, res) {
  const since = req.query.since;

  if (since && Number.isNaN(Date.parse(since))) {
    return res.status(400).json({
      error: {
        code: 'INVALID_SINCE',
        message: 'since must be a valid date'
      }
    });
  }

  const results = await resultsService.findFinishedGames(since);
  return res.status(200).json(results);
}

module.exports = {
  getResults
};