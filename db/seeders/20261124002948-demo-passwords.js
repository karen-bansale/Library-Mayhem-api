'use strict';
require('dotenv').config();
const { hash } = require('../../src/security/password');

module.exports = {
  up: async (queryInterface) => {
    const hashedPassword = await hash('LibraryPass123!');

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hashedPassword },
      { password_hash: null }
    );
  },

  down: async (queryInterface) => {
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: null },
      {}
    );
  }
};