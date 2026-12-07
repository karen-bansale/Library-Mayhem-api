'use strict';

const tokenUtil = require('../security/token');
const { User } = require('../models');

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authorization token is required'
        }
      });
    }

    const token = header.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token' }
      });
    }

    const decoded = tokenUtil.verify(token);
    const userId = decoded.sub || decoded.userId || decoded.user_id || decoded.id;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token' }
      });
    }

    const user = await User.findByPk(Number(userId));

    if (!user) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'User no longer exists' }
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid or expired token'
      }
    });
  }
}

function requireRole(...allowedRoles) {
  const normalizedAllowedRoles = allowedRoles.map((role) => String(role).toUpperCase());

  return (req, res, next) => {
    const currentRole = String(req.user?.role || '').toUpperCase();

    if (!req.user || !normalizedAllowedRoles.includes(currentRole)) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions'
        }
      });
    }

    return next();
  };
}

module.exports = authenticate;
module.exports.authenticate = authenticate;
module.exports.requireRole = requireRole;