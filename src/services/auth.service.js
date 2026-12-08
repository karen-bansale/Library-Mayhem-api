const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User } = require('../models');
const userRepository = require('../repositories/user.repository');

async function register(data) {
  const schoolId = String(data.school_id || '').trim();
  const username = String(data.username || schoolId).trim();
  const fullName = String(data.full_name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();

  const existingUser = await User.findOne({
    where: {
      [Op.or]: [
        { school_id: schoolId },
        { email }
      ]
    }
  });

  if (existingUser) {
    const error = new Error('School ID or Email is already registered');
    error.statusCode = 409;
    error.code = 'CONFLICT';
    throw error;
  }

  const hashedPassword = await bcrypt.hash(String(data.password || ''), 10);

  return userRepository.create({
    school_id: schoolId,
    username,
    full_name: fullName,
    email,
    password_hash: hashedPassword,
    role: 'PLAYER'
  });
}

async function login(data) {
  const user = await userRepository.findForLogin(String(data.school_id || '').trim());

  if (!user || !(await bcrypt.compare(String(data.password || ''), user.password_hash))) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  return user;
}

module.exports = { register, login };