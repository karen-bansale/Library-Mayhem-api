'use strict';

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    name: 'Library Mayhem',
    slug: 'library-mayhem',
    team: 'Library Mayhem Team',
    developer: 'Library Mayhem Development Team',
    description: 'A multiplayer library-themed game experience.',
    version: '1.0.0',
    api: '/api/v1',
    min_players: 2,
    max_players: 8
  });
});

module.exports = router;