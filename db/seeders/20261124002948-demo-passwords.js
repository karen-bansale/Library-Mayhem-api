'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const hashedPassword = await bcrypt.hash('LibraryPass123!', 10);

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hashedPassword },
      { password_hash: null }
    );
  },

  async down() {
    // Huwag baguhin ang passwords; seeder undo lamang ang dapat alisin.
  }
};