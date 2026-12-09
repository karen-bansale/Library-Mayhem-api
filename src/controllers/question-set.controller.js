const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

function choiceToJson(choice, correctChoiceId) {
  return {
    id: choice.choice_id,
    label: choice.choice_label,
    text: choice.choice_text,
    is_correct: choice.choice_id === correctChoiceId,
  };
}

function questionToJson(question) {
  return {
    id: question.question_id,
    set_id: question.set_id,
    question_text: question.question_text,
    time_limit_seconds: question.time_limit_seconds,
    position: question.position,
    correct_choice_id: question.correct_choice_id,
    choices: Array.isArray(question.choices) ? question.choices.map((choice) => choiceToJson(choice, question.correct_choice_id)) : undefined,
  };
}

// What a client is allowed to see of a question set.
function toJson(questionSet) {
  const json = {
    id: questionSet.set_id,
    title: questionSet.title,
    description: questionSet.description,
    host_id: questionSet.host_id,
    cover_url: questionSet.cover_url || null,
    created_at: questionSet.created_at,
  };
  if (Array.isArray(questionSet.questions)) {
    json.questions = questionSet.questions.map(questionToJson);
  }
  return json;
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const page = query.page || 1;
  const limit = query.limit || 10;
  const result = await questionSetService.list(req.user, { ...query, page, limit });

  return res.status(200).json(
    envelope(result.rows.map(toJson), result.count, { page, limit })
  );
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const query = matchedData(req, { locations: ['query'] });
  const questionSet = await questionSetService.get(id, req.user, query);
  res.status(200).json(toJson(questionSet));
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req);
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

async function listQuestions(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questions = await questionSetService.listQuestions(id, req.user);
  res.status(200).json(questions.map(questionToJson));
}

async function createQuestion(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionSetService.createQuestion(id, data, req.user);
  res.status(201).json(questionToJson(question));
}

async function updateQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const question = await questionSetService.updateQuestion(id, questionId, changes, req.user);
  res.status(200).json(questionToJson(question));
}

async function removeQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionSetService.removeQuestion(id, questionId, req.user);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.uploadCover(id, req.file, req.user);
  res.status(200).json(toJson(questionSet));
}

module.exports = { list, get, create, update, remove, listQuestions, createQuestion, updateQuestion, removeQuestion, uploadCover };