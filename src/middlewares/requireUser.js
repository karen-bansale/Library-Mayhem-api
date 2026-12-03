// src/middleware/requireUser.js
const jwt = require('jsonwebtoken');

function requireUser(allowedRoles = []) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Missing or invalid token' });
    }
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        id: decoded.id || decoded.userId || decoded.sub,
        school_id: decoded.school_id,
        full_name: decoded.full_name,
        email: decoded.email,
        role: decoded.role,
      };
      if (roles.length > 0 && !roles.includes(req.user.role)) {
        return res.status(403).json({ code: 'FORBIDDEN', message: 'You do not have permission' });
      }
      return next();
    } catch (err) {
      return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Invalid or expired token' });
    }
  };
}

module.exports = requireUser;