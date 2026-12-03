const { User } = require('../models');
const bcrypt = require('bcrypt');
const tokenUtil = require('../security/token');

async function register(data) {
  const existingUser = await User.findOne({
    where: {
      [require('sequelize').Op.or]: [
        { school_id: data.school_id },
        { email: data.email }
      ]
    }
  });

  if (existingUser) {
    const error = new Error('School ID or Email is already registered');
    error.statusCode = 409;
    error.code = 'CONFLICT';
    throw error;
  }

  const saltRounds = 10;
  const password_hash = await bcrypt.hash(data.password, saltRounds);

  const user = await User.create({
    school_id: data.school_id,
    username: data.school_id,
    full_name: data.full_name,
    email: data.email,
    password_hash,
    role: 'PLAYER',
  });

  return user;
}

async function login(credentials) {
  const schoolId = credentials.school_id || credentials.username;
  const password = credentials.password;

  if (!schoolId || !password) {
    const error = new Error('School ID and password are required');
    error.statusCode = 400;
    error.code = 'MISSING_CREDENTIALS';
    throw error;
  }

  const user = await User.scope('withPassword').findOne({ where: { school_id: schoolId } });
  if (!user || !user.password_hash) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // 👇 Gamitin ang tokenUtil.issue para tugma sa token.verify at token.js mo
  const token = tokenUtil.issue(user);
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';

  return {
    token,
    token_type: 'Bearer',
    expires_in: expiresIn,
    user
  };
}

module.exports = { register, login };