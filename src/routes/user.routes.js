'use strict';

const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const authenticate = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const { roleRules } = require('../validators/auth.validator');

router.get(
  '/',
  authenticate,
  requireRole('ADMIN'),
  userController.listUsers
);

router.get(
  '/me',
  authenticate,
  userController.me
);

router.get(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  userController.getUser
);

router.patch(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  roleRules,
  validate,
  userController.updateRole
);

router.patch(
  '/:id/role',
  authenticate,
  requireRole('ADMIN'),
  roleRules,
  validate,
  userController.updateRole
);

module.exports = router;