'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.addConstraint('players', {
      fields: ['session_id', 'nickname'],
      type: 'unique',
      name: 'uq_player_nickname',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('players', 'uq_player_nickname');
  },
};
