'use strict';

module.exports = function requireUser(requiredRole) {
  return function requireUserMiddleware(req, res, next) {
    const user = req.user || req.account;

    if (!user) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Unauthorized'
        }
      });
    }

    if (requiredRole) {
      const role = String(user.role || '').toUpperCase();

      if (role !== String(requiredRole).toUpperCase()) {
        return res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Insufficient permissions'
          }
        });
      }
    }

    return next();
  };
};