'use strict';

module.exports = function requireResultsKey(req, res, next) {
  const provided =
    req.get('X-Hub-Key') ||
    req.get('x-hub-key') ||
    req.get('Authorization');

  const authorization =
    typeof provided === 'string' &&
    provided.toLowerCase().startsWith('bearer ')
      ? provided.slice(7).trim()
      : provided;

  const expected =
    process.env.HUB_KEY ||
    process.env.HUB_API_KEY ||
    process.env.RESULTS_KEY ||
    'dev-hub-key';

  if (!authorization || authorization.trim() !== expected.trim()) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'A valid Hub key is required'
      }
    });
  }

  return next();
};