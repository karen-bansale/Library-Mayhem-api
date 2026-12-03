// src/middlewares/require-user.js
function requireUser(req, res, next) {
  if (!req.user && !req.account) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required'
      }
    });
  }
  next();
}

module.exports = requireUser;