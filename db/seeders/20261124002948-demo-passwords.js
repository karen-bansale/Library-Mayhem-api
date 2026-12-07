'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const hashedPassword = await bcrypt.hash('LibraryPass123!', 10);

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hashedPassword },
      {
        school_id: [
          '2099-0001',
          '2099-0002',
          '2099-0003',
          '2099-0004',
          '2099-0005',
          '2099-0076'
        ]
      }
    );
  },

  async down() {
    // Huwag baguhin ang passwords; seeder undo lamang ang dapat alisin.
  }
};