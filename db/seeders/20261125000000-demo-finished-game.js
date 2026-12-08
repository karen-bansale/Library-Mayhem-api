'use strict';

module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;

    const [hosts] = await db.query(
      'SELECT user_id FROM users ORDER BY user_id LIMIT 1'
    );

    const [sets] = await db.query(
      'SELECT set_id FROM question_sets ORDER BY set_id LIMIT 1'
    );

    if (!hosts.length || !sets.length) {
      throw new Error('Users or question sets missing');
    }

    const hostId = hosts[0].user_id;
    const setId = sets[0].set_id;

    await db.query(`
      INSERT INTO game_sessions
        (set_id, host_id, session_code, status, shift_timer_seconds,
         chaos_meter, started_at, ended_at, created_at)
      SELECT
        :setId, :hostId, '418263', 'FINISHED', 600, 0,
        '2026-10-09 01:00:00+00',
        '2026-10-09 01:12:00+00',
        CURRENT_TIMESTAMP
      WHERE NOT EXISTS (
        SELECT 1
        FROM game_sessions
        WHERE session_code = '418263'
      )
    `, {
      replacements: { setId, hostId }
    });

    const [sessions] = await db.query(
      "SELECT session_id FROM game_sessions WHERE session_code = '418263'"
    );

    const sessionId = sessions[0].session_id;

    const [users] = await db.query(
      `SELECT user_id
       FROM users
       WHERE user_id <> :hostId
       ORDER BY user_id
       LIMIT 3`,
      {
        replacements: { hostId }
      }
    );

    if (users.length < 3) {
      throw new Error('At least three non-host users are required');
    }

    const scores = [300, 250, 200];

    for (let index = 0; index < users.length; index++) {
      await db.query(`
        INSERT INTO players
          (session_id, user_id, nickname, score, joined_at, finished_at)
        SELECT
          :sessionId,
          :userId,
          :nickname,
          :score,
          '2026-10-09 01:01:00+00',
          '2026-10-09 01:11:00+00'
        WHERE NOT EXISTS (
          SELECT 1
          FROM players
          WHERE session_id = :sessionId
            AND user_id = :userId
        )
      `, {
        replacements: {
          sessionId,
          userId: users[index].user_id,
          nickname: `CompletedPlayer${index + 1}`,
          score: scores[index]
        }
      });

      await db.query(
        `UPDATE players
         SET nickname = :nickname,
             score = :score,
             finished_at = '2026-10-09 01:11:00+00'
         WHERE session_id = :sessionId
           AND user_id = :userId`,
        {
          replacements: {
            sessionId,
            userId: users[index].user_id,
            nickname: `CompletedPlayer${index + 1}`,
            score: scores[index]
          }
        }
      );
    }

    const [players] = await db.query(
      `SELECT player_id
       FROM players
       WHERE session_id = :sessionId
       ORDER BY player_id`,
      {
        replacements: { sessionId }
      }
    );

    const [questions] = await db.query(
      `SELECT question_id, correct_choice_id
       FROM questions
       WHERE set_id = :setId
       ORDER BY question_id`,
      {
        replacements: { setId }
      }
    );

    for (const player of players) {
      for (const question of questions) {
        if (!question.correct_choice_id) {
          continue;
        }

        await db.query(`
          INSERT INTO answers
            (
              player_id,
              question_id,
              submitted_choice_id,
              is_correct,
              response_time_sec,
              stars_earned,
              answered_at
            )
          SELECT
            :playerId,
            :questionId,
            :submittedChoiceId,
            true,
            8,
            100,
            '2026-10-09 01:11:00+00'
          WHERE NOT EXISTS (
            SELECT 1
            FROM answers
            WHERE player_id = :playerId
              AND question_id = :questionId
          )
        `, {
          replacements: {
            playerId: player.player_id,
            questionId: question.question_id,
            submittedChoiceId: question.correct_choice_id
          }
        });
      }
    }
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;

    await db.query(`
      DELETE FROM answers
      WHERE player_id IN (
        SELECT player_id
        FROM players
        WHERE session_id IN (
          SELECT session_id
          FROM game_sessions
          WHERE session_code = '418263'
        )
      )
    `);

    await db.query(`
      DELETE FROM players
      WHERE session_id IN (
        SELECT session_id
        FROM game_sessions
        WHERE session_code = '418263'
      )
    `);

    await db.query(
      "DELETE FROM game_sessions WHERE session_code = '418263'"
    );
  }
};