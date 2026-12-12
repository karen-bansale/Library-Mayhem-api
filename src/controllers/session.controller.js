const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

function toJson(session) {
  return {
    id: session.session_id,
    session_id: session.session_id,
    code: session.session_code,
    join_code: session.session_code,
    status: session.status,
    host_id: session.host_id,
    set_id: session.set_id,
    created_at: session.created_at,
    started_at: session.started_at,
    ended_at: session.ended_at,
    current_position: session.current_position,
    question_started_at: session.question_started_at,
  };
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const setId = data.set_id ?? data.question_set_id;
  const session = await sessionService.create(setId, req.user);

  res.status(201).json(toJson(session));
}

async function get(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.findOrFail(code);

  res.status(200).json(toJson(session));
}

async function changeStatus(req, res) {
  const data = matchedData(req);
  const session = await sessionService.changeStatus(data.code, data.status, req.user, data.current_position);

  res.status(200).json(toJson(session));
}

async function getQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const question = await sessionService.getCurrentQuestion(code);

  res.status(200).json(question);
}

async function answer(req, res) {
  const data = matchedData(req);
  const elapsedMs = data.elapsed_ms !== undefined ? data.elapsed_ms : data.elapsedMs;
  const result = await sessionService.submitAnswer(data.code, data.choice_id, elapsedMs, req.user);

  res.status(201).json(result);
}

async function getLeaderboard(req, res) {
  const data = matchedData(req);
  const leaderboard = await sessionService.leaderboard(data.code, data.limit || 10);

  res.status(200).json(leaderboard);
}

module.exports = { create, get, changeStatus, getQuestion, answer, getLeaderboard };