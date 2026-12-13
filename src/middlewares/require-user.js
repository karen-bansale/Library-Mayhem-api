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
      const allowed = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

      if (!allowed.some((entry) => role === String(entry).toUpperCase())) {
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