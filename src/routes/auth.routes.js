const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { registerRules, loginRules } = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');

router.post('/register', registerRules, validate, AuthController.register);
router.post('/login', loginRules, validate, AuthController.login);

// Gamitin ang AuthController.me o i-check ang req.account / req.user
router.get('/me', currentUser, requireUser, AuthController.me);

module.exports = router;