'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('questions', 'position', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.sequelize.query(`
      WITH ranked AS (
        SELECT question_id,
               ROW_NUMBER() OVER (PARTITION BY set_id ORDER BY question_id) AS position
        FROM questions
      )
      UPDATE questions q
      SET position = ranked.position
      FROM ranked
      WHERE q.question_id = ranked.question_id
    `);
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('questions', 'position');
  },
};
