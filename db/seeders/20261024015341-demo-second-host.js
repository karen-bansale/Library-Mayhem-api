'use strict';

module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;

    await db.query(`
      INSERT INTO users
        (school_id, username, full_name, email, password_hash, role, created_at)
      SELECT
        '2099-0076',
        'second_host',
        'Second Host',
        'second.host@library.test',
        :passwordHash,
        'admin',
        CURRENT_TIMESTAMP
      WHERE NOT EXISTS (
        SELECT 1
        FROM users
        WHERE school_id = '2099-0076'
           OR username = 'second_host'
           OR email = 'second.host@library.test'
      )
    `, {
      replacements: {
        passwordHash:
          '$2b$10$B8QjVmsz.4kX8uHF3JmBaO6JcDLTqCqVbH8jV4QxS4ZB8wJmXf1O'
      }
    });
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;

    await db.query(`
      DELETE FROM users
      WHERE school_id = '2099-0076'
         OR username = 'second_host'
    `);
  }
};