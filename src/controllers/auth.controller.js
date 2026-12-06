'use strict';

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function register(req, res, next) {
  try {
    const schoolId = String(req.body.school_id || '').trim();
    const username = String(req.body.username || schoolId).trim();
    const fullName = String(req.body.full_name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!schoolId || !username || !fullName || !email || !password) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Required fields are missing'
        }
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      school_id: schoolId,
      username,
      full_name: fullName,
      email,
      password_hash: passwordHash,
      role: 'PLAYER'
    });

    const user = newUser.toJSON();
    delete user.password_hash;

    return res.status(201).json({ user });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const schoolId = String(req.body.school_id || '').trim();
    const password = String(req.body.password || '');

    if (!schoolId || !password) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'school_id and password are required'
        }
      });
    }

    const user = await User.scope('withPassword').findOne({
      where: { school_id: schoolId }
    });

    if (!user) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials'
        }
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials'
        }
      });
    }

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    const result = user.toJSON();
    delete result.password_hash;

    return res.status(200).json({
      token,
      user: result
    });
  } catch (error) {
    return next(error);
  }
}

async function me(req, res) {
  const user = req.user.toJSON();
  delete user.password_hash;

  return res.status(200).json({ user });
}

module.exports = {
  register,
  login,
  me
};