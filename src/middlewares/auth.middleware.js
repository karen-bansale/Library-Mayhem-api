const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Access token is missing' }
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'your_jwt_secret_key';
    const decoded = jwt.verify(token, secret);
    
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'User no longer exists' }
      });
    }

    req.user = user; 
    next();
  } catch (error) {
    return res.status(403).json({
      error: { code: 'FORBIDDEN_TOKEN', message: 'Invalid or expired token' }
    });
  }
}

module.exports = { authenticateToken };