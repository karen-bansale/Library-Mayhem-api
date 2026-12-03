const express = require('express');
const router = express.Router();
const currentUser = require('../middlewares/current-user');
const { User } = require('../models'); // Siguraduhing tama ang model name (hal. User o Account)

// Middleware para i-check kung naka-login (401) at kung ADMIN (403)
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Not authorized' }
    });
  }
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Admin access required' }
    });
  }
  next();
};

// I-apply ang authentication at admin check sa lahat ng /users routes
router.use(currentUser, requireAdmin);

// GET /api/v1/users -> Listahan ng lahat ng accounts (200)
router.get('/', async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password', 'passwordHash'] }
    });
    res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/users/:id/role -> Promote/demote user (200), self-change (409)
router.patch('/:id/role', async (req, res, next) => {
  try {
    const targetId = String(req.params.id);
    const currentAdminId = String(req.user.user_id);

    // Bawal baguhin ng admin ang sarili niyang role -> 409 Conflict
    if (targetId === currentAdminId) {
      return res.status(409).json({
        error: {
          code: 'SELF_ROLE_CHANGE',
          message: 'Admins cannot change their own role'
        }
      });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'User not found' }
      });
    }

    const { role } = req.body;
    if (!['ADMIN', 'PLAYER'].includes(role)) {
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'Invalid role' }
      });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      user: {
        id: user.id,
        schoolId: user.schoolId,
        name: user.name,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;