'use strict';

const authService = require('../services/auth.service');
const tokenUtil = require('../security/token');

function publicUser(user) {
  if (!user) return null;

  const result = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  delete result.password_hash;
  delete result.password;
  return result;
}

async function register(req, res, next) {
  try {
    const user = await authService.register(req.body);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await authService.login(req.body);
    const token = tokenUtil.issue(user);

    return res.status(200).json({
      token,
      token_type: 'Bearer',
      expires_in: 3600,
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  return res.status(200).json({ user: publicUser(req.user) });
}

module.exports = { register, login, me };