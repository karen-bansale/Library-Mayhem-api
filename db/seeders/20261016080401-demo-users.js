'use strict';

module.exports = {
  async up(queryInterface) {
    const users = [
      ['2099-0001', 'host_admin', 'Alex Rivera', 'alex.rivera@library.test', 'host'],
      ['2099-0002', 'player_one', 'Jordan Santos', 'jordan.santos@library.test', 'player'],
      ['2099-0003', 'player_two', 'Taylor Cruz', 'taylor.cruz@library.test', 'player'],
      ['2099-0004', 'player_three', 'Morgan Reyes', 'morgan.reyes@library.test', 'player'],
      ['2099-0005', 'player_four', 'Casey Mendoza', 'casey.mendoza@library.test', 'player']
    ];

    for (const [schoolId, username, fullName, email, role] of users) {
      await queryInterface.sequelize.query(`
        INSERT INTO users
          (school_id, username, full_name, email, password_hash, role, created_at)
        SELECT
          :schoolId, :username, :fullName, :email,
          'hashed_password_123', :role, CURRENT_TIMESTAMP
        WHERE NOT EXISTS (
          SELECT 1
          FROM users
          WHERE school_id = :schoolId
             OR username = :username
             OR email = :email
        )
      `, {
        replacements: { schoolId, username, fullName, email, role }
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      school_id: ['2099-0001', '2099-0002', '2099-0003', '2099-0004', '2099-0005']
    }, {});
  }
};