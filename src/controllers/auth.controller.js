const { matchedData } = require('express-validator');
const AuthService = require('../services/auth.service');

function sanitizeUser(user) {
  if (!user) return null;
  const userJson = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  delete userJson.password_hash;
  return userJson;
}

class AuthController {
  // POST /auth/register -> 201 { user }
  async register(req, res, next) {
    try {
      const data = matchedData(req);
      const user = await AuthService.register(data);
      
      return res.status(201).json({
       user: sanitizeUser(user),
      });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      return res.status(statusCode).json({
        error: {
          code: error.code || 'INTERNAL_ERROR',
          message: error.message || 'Something went wrong on the server.'
        }
      });
    }
  }

  // POST /auth/login -> 200 { token, token_type, expires_in, user }
  async login(req, res, next) {
    try {
      const { school_id, password } = matchedData(req);
      const { token, user } = await AuthService.login({ school_id, password });
      
      return res.status(200).json({
        token,
        token_type: 'Bearer',
        expires_in: process.env.JWT_EXPIRES_IN || '1h',
        user: sanitizeUser(user),
      });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      return res.status(statusCode).json({
        error: {
          code: error.code || 'INTERNAL_ERROR',
          message: error.message || 'Something went wrong on the server.'
        }
      });
    }
  }

  // GET /auth/me -> 200 { user }
  async me(req, res, next) {
    try {
      return res.status(200).json({
        user: sanitizeUser(req.account || req.user),
      });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      return res.status(statusCode).json({
        error: {
          code: error.code || 'INTERNAL_ERROR',
          message: error.message || 'Something went wrong on the server.'
        }
      });
    }
  }
}

module.exports = new AuthController();