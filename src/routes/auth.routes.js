'use strict';

const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const {
  registerRules,
  loginRules
} = require('../validators/auth.validator');

router.post(
  '/register',
  registerRules,
  validate,
  authController.register
);

router.post(
  '/login',
  loginRules,
  validate,
  authController.login
);

router.get('/me', authenticate, authController.me);

module.exports = router;