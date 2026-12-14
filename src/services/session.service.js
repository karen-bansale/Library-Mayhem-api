const questionSetRepository = require('../repositories/question-set.repository');
const sessionRepository = require('../repositories/session.repository');
const questionRepository = require('../repositories/question.repository');
const choiceRepository = require('../repositories/choice.repository');
const playerRepository = require('../repositories/player.repository');
const answerRepository = require('../repositories/answer.repository');
const { sequelize } = require('../models');
const { notFound, forbidden, conflict, badRequest } = require('../errors/app-error');
const { constraintOf } = require('../errors/db-errors');

const SESSION_CODE_CONSTRAINT = 'game_sessions_session_code_key';

function randomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function pointsFor(question, isCorrect, elapsedMs) {
  if (!isCorrect) return 0;
  const limitMs = Math.max(1, Number(question.time_limit_seconds || 15) * 1000);
  const elapsed = Math.max(0, Number(elapsedMs) || 0);
  if (elapsed > limitMs) return 0;
  const remainingRatio = Math.max(0, 1 - Math.min(elapsed, limitMs) / limitMs);
  return 100 + Math.round(900 * remainingRatio);
}

async function create(questionSetId, user) {
  const questionSet = await questionSetRepository.findById(questionSetId);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${questionSetId}.`);
  const mayUse = questionSet.host_id === user.user_id || user.role === 'ADMIN';
  if (!mayUse) throw forbidden('This question set belongs to another host.');

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      return await sessionRepository.create({ set_id: questionSet.set_id, host_id: user.user_id, session_code: randomCode() });
    } catch (error) {
      if (constraintOf(error) !== SESSION_CODE_CONSTRAINT) throw error;
    }
  }
  throw new Error('Could not find a free session code after 5 attempts.');
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', 'Session not found.');
  return session;
}

async function changeStatus(code, status, user, currentPosition) {
  const session = await findOrFail(code);
  if (session.host_id !== user.user_id && user.role !== 'ADMIN') throw forbidden('Only the session host can change its status.');

  if (currentPosition !== undefined) {
    const questionCount = await questionRepository.countBySet(session.set_id);
    if (questionCount === 0) throw conflict('NO_MORE_QUESTIONS', 'This game has no questions.');

    const nextPosition = Number(session.current_position || 0) + 1;
    if (session.status !== 'RUNNING') throw conflict('NOT_RUNNING', 'The game must be RUNNING before changing questions.');
    if (currentPosition !== nextPosition) throw conflict('NOT_NEXT_QUESTION', 'You can only advance to the next question.');
    if (nextPosition > questionCount) throw conflict('NO_MORE_QUESTIONS', 'There are no more questions in this game.');

    session.current_position = nextPosition;
    session.question_started_at = new Date();
  } else if (status === 'RUNNING') {
    if (session.status === 'CLOSED' || session.status === 'FINISHED') throw conflict('SESSION_CLOSED', 'A closed game cannot be reopened.');
    if (session.status !== 'LOBBY' && session.status !== 'RUNNING') throw conflict('INVALID_STATUS_TRANSITION', 'Cannot start this session.');

    if (session.status !== 'RUNNING') {
      session.status = 'RUNNING';
      session.current_position = 1;
      session.question_started_at = new Date();
      if (!session.started_at) session.started_at = new Date();
    }
  }

  if (status && status !== 'RUNNING') {
    if (session.status === 'CLOSED' && status === 'RUNNING') throw conflict('SESSION_CLOSED', 'A closed game cannot be reopened.');
    if (session.status !== 'LOBBY' && status === 'LOBBY') throw conflict('INVALID_STATUS_TRANSITION', 'Cannot change session status back to LOBBY.');
    session.status = status;
    if (status === 'CLOSED' || status === 'FINISHED') {
      session.ended_at = new Date();
    }
  }

  await session.save();
  return session;
}

async function getCurrentQuestion(code) {
  const session = await findOrFail(code);
  if (Number(session.current_position) < 1) throw conflict('GAME_NOT_RUNNING', 'The game is not at a current question.');
  const question = await questionRepository.findBySetPosition(session.set_id, session.current_position);
  if (!question) throw notFound('QUESTION_NOT_FOUND', 'No question is available at the current position.');

  return {
    id: question.question_id,
    position: question.position,
    question_text: question.question_text,
    time_limit_seconds: question.time_limit_seconds,
    choices: (question.choices || []).map((choice) => ({
      id: choice.choice_id,
      label: choice.choice_label,
      text: choice.choice_text,
    })),
  };
}

async function submitAnswer(code, choiceId, elapsedMs, user) {
  return sequelize.transaction(async (transaction) => {
    const session = await sessionRepository.findByCode(code, { transaction });
    if (!session) throw notFound('SESSION_NOT_FOUND', 'Session not found.');
    if (session.status !== 'RUNNING') throw conflict('GAME_NOT_RUNNING', 'The game is not running.');

    const player = await playerRepository.findSeat(session.session_id, user.user_id);
    if (!player) throw forbidden('You are not seated in this game.', 'NOT_SEATED');

    const question = await questionRepository.findBySetPosition(session.set_id, session.current_position, { transaction });
    if (!question) throw conflict('NO_CURRENT_QUESTION', 'There is no current question.');

    const choice = await choiceRepository.findById(choiceId, transaction);
    if (!choice || choice.question_id !== question.question_id) throw badRequest('CHOICE_NOT_IN_QUESTION', 'Choice does not belong to the current question.');

    const existing = await answerRepository.findByPlayerAndQuestion(player.player_id, question.question_id, transaction);
    if (existing) throw conflict('ALREADY_ANSWERED', 'This player already answered the current question.');

    let elapsed = elapsedMs;
    if (elapsed === undefined && session.question_started_at) {
      elapsed = Math.max(0, Date.now() - new Date(session.question_started_at).getTime());
    }
    if (elapsed === undefined) elapsed = 0;

    const isCorrect = choice.choice_id === question.correct_choice_id;
    const points = pointsFor(question, isCorrect, elapsed);

    await answerRepository.create({
      player_id: player.player_id,
      question_id: question.question_id,
      submitted_choice_id: choice.choice_id,
      is_correct: isCorrect,
      response_time_sec: Number((elapsed / 1000).toFixed(2)),
      stars_earned: points,
    }, transaction);

    await playerRepository.incrementScore(player, points, transaction);

   const questionCount = await questionRepository.countBySet(session.set_id, transaction);
    if (Number(session.current_position) >= questionCount) {
      await playerRepository.setFinished(player, new Date(), transaction);
    }

    return {
      is_correct: isCorrect,
      stars_earned: points,
      score: Number(player.score) + points,
      finished: Number(session.current_position) >= questionCount,
    };
  });
}

async function leaderboard(code, limit = 10) {
  const session = await findOrFail(code);
  const players = await playerRepository.leaderboard(session.session_id, limit);
  return players.map((player, index) => ({
    rank: index + 1,
    player_id: player.player_id,
    nickname: player.nickname,
    score: Number(player.score),
    completed: Boolean(player.finished_at),
  }));
}

module.exports = { create, findOrFail, changeStatus, getCurrentQuestion, submitAnswer, leaderboard, pointsFor };
