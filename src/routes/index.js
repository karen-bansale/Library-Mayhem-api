// The single place that maps URLs to route files.
const { Router } = require('express');
const authRoutes = require('./auth.routes');

const router = Router();

// Hub Contract endpoints
router.use(require('./docs.routes'));
router.use('/health', require('./health.routes'));
router.use('/game-info', require('./game-info.routes'));
router.use('/results', require('./results.routes'));
router.use('/users', require('./user.routes')); 
router.use('/auth', authRoutes);

module.exports = router;
