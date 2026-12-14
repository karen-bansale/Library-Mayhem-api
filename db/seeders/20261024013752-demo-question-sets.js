'use strict';

module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;

    const [hosts] = await db.query(
      `SELECT user_id
       FROM users
       WHERE role IN ('admin', 'host')
       ORDER BY user_id
       LIMIT 1`
    );

    if (!hosts.length) {
      throw new Error('Cannot seed questions: no admin or host found');
    }

    const hostId = hosts[0].user_id;

    await db.query(`
      INSERT INTO question_sets
        (host_id, title, subject, created_at, updated_at)
      SELECT
        :hostId,
        'Library Mayhem Demo Set',
        'Library Science',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      WHERE NOT EXISTS (
        SELECT 1
        FROM question_sets
        WHERE title = 'Library Mayhem Demo Set'
      )
    `, {
      replacements: { hostId }
    });

    const [sets] = await db.query(
      `SELECT set_id
       FROM question_sets
       WHERE title = 'Library Mayhem Demo Set'
       LIMIT 1`
    );

    if (!sets.length) {
      throw new Error('Question set was not created');
    }

    const setId = sets[0].set_id;

    const questions = [
      ['What is the Dewey Decimal System used for?', ['Book classification', 'Audio mixing', 'Database backup', 'Network routing'], 0],
      ['Which item is commonly found in a library catalog?', ['ISBN', 'VIN', 'MAC address', 'DNS record'], 0],
      ['What is the main purpose of a library?', ['Access to information', 'Vehicle storage', 'Food production', 'Manufacturing'], 0]
    ];

    for (let index = 0; index < questions.length; index += 1) {
      const [questionText, choices, correctIndex] = questions[index];
      const position = index + 1;

      await db.query(`
        INSERT INTO questions
          (set_id, question_text, time_limit_seconds, position, correct_choice_id, created_at)
        SELECT
          :setId, :questionText, 15, :position, NULL, CURRENT_TIMESTAMP
        WHERE NOT EXISTS (
          SELECT 1
          FROM questions
          WHERE set_id = :setId
            AND question_text = :questionText
        )
      `, {
        replacements: { setId, questionText, position }
      });

      const [questionRows] = await db.query(
        `SELECT question_id
         FROM questions
         WHERE set_id = :setId
           AND question_text = :questionText
         LIMIT 1`,
        {
          replacements: { setId, questionText }
        }
      );

      const questionId = questionRows[0].question_id;

      await db.query(
        'UPDATE questions SET position = :position WHERE question_id = :questionId',
        { replacements: { position, questionId } }
      );

      let correctChoiceId = null;

      for (let index = 0; index < choices.length; index++) {
        const choiceLabel = String.fromCharCode(65 + index);
        const choiceText = choices[index];

        await db.query(`
          INSERT INTO choices
            (question_id, choice_label, choice_text)
          SELECT
            :questionId, :choiceLabel, :choiceText
          WHERE NOT EXISTS (
            SELECT 1
            FROM choices
            WHERE question_id = :questionId
              AND choice_label = :choiceLabel
          )
        `, {
          replacements: {
            questionId,
            choiceLabel,
            choiceText
          }
        });

        const [choiceRows] = await db.query(
          `SELECT choice_id
           FROM choices
           WHERE question_id = :questionId
             AND choice_label = :choiceLabel
           LIMIT 1`,
          {
            replacements: {
              questionId,
              choiceLabel
            }
          }
        );

        if (index === correctIndex) {
          correctChoiceId = choiceRows[0].choice_id;
        }
      }

      await db.query(
        `UPDATE questions
         SET correct_choice_id = :correctChoiceId
         WHERE question_id = :questionId`,
        {
          replacements: { correctChoiceId, questionId }
        }
      );
    }
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;

    await db.query(`
      DELETE FROM choices
      WHERE question_id IN (
        SELECT question_id
        FROM questions
        WHERE set_id IN (
          SELECT set_id
          FROM question_sets
          WHERE title = 'Library Mayhem Demo Set'
        )
      )
    `);

    await db.query(`
      DELETE FROM questions
      WHERE set_id IN (
        SELECT set_id
        FROM question_sets
        WHERE title = 'Library Mayhem Demo Set'
      )
    `);

    await db.query(
      "DELETE FROM question_sets WHERE title = 'Library Mayhem Demo Set'"
    );
  }
};
