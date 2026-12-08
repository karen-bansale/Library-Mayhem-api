'use strict';

const { User } = require('../models');

async function listUsers(req, res) {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['user_id', 'ASC']]
    });

    return res.status(200).json({ users });
  } catch (error) {
    console.error('List users error:', error);

    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to list users'
      }
    });
  }
}

async function getUser(req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!user) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Get user error:', error);

    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to get user'
      }
    });
  }
}

async function updateRole(req, res) {
  try {
    if (Number(req.params.id) === Number(req.user.user_id)) {
      return res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'An account cannot change its own role'
        }
      });
    }

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    user.role = req.body.role;
    await user.save();

    const result = user.toJSON();
    delete result.password_hash;

    return res.status(200).json({ user: result });
  } catch (error) {
    console.error('Update role error:', error);

    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Unable to update role'
      }
    });
  }
}

async function me(req, res) {
  const result = req.user.toJSON();
  delete result.password_hash;
  delete result.password;

  return res.status(200).json({ user: result });
}

module.exports = {
  listUsers,
  getUser,
  updateRole,
  me
};