'use strict';

const express = require('express');
const { sequelize } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    await sequelize.authenticate();

    return res.status(200).json({
      status: 'ok',
      database: 'up'
    });
  } catch (error) {
    console.error('HEALTH DATABASE ERROR:', error);

    return res.status(503).json({
      status: 'degraded',
      database: 'down'
    });
  }
});

module.exports = router;