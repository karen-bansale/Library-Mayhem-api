'use strict';

const express = require('express');
const gameInfo = require('../config/game-info');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json(gameInfo);
});

module.exports = router;