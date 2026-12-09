const fs = require('fs');
const path = require('path');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const choiceRepository = require('../repositories/choice.repository');
const { sequelize, Question, Choice } = require('../models');
const { notFound, forbidden, conflict, badRequest } = require('../errors/app-error');

function normalizeChoices(choices) {
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const normalized = choices.map((choice, index) => {
    const text = choice.choice_text ?? choice.text;
    const rawCorrect = choice.is_correct ?? choice.correct ?? choice.isCorrect;
    const isCorrect = rawCorrect === true || rawCorrect === 1 || rawCorrect === 'true';
    const label = String(choice.choice_label || choice.label || String.fromCharCode(65 + index)).trim().toUpperCase().slice(0, 1);
    return { choice_label: label, choice_text: String(text).trim(), is_correct: isCorrect };
  });
  if (normalized.filter((choice) => choice.is_correct).length !== 1) {
    throw badRequest('EXACTLY_ONE_CORRECT_CHOICE', 'A question must have exactly one correct choice.');
  }
  return normalized;
}

async function findOwnedSetInTransaction(id, user, transaction) {
  const questionSet = await questionSetRepository.findById(id, { transaction });
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  if (questionSet.host_id !== user.user_id) throw forbidden('This question set belongs to another host.', 'QUESTION_SET_OWNER_REQUIRED');
  return questionSet;
}

async function ensureNotFrozen(setId, transaction) {
  if (await questionSetRepository.isUsed(setId, transaction)) {
    throw conflict('QUESTION_SET_FROZEN', 'This question set is used by a game and cannot be changed.');
  }
}

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

function list(user, query = {}) {
  const hostId = String(user.role).toUpperCase() === 'ADMIN' ? null : user.user_id;
  return questionSetRepository.findPage({
    hostId,
    search: query.search || '',
    sort: query.sort || 'set_id',
    order: query.order || 'asc',
    page: query.page || 1,
    limit: query.limit || 10
  });
}

async function get(id, user, query = {}) {
  const options = {};
  if (query.include === 'questions') {
    options.include = [{ model: Question, as: 'questions', include: [{ model: Choice, as: 'choices' }] }];
  }
  const questionSet = await questionSetRepository.findById(id, options);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  if (!isOwner(questionSet, user) && !questionSet.is_public) throw forbidden('This question set belongs to another host.');
  return questionSet;
}

async function create(data, user) {
  return questionSetRepository.create({ ...data, host_id: user.user_id });
}

async function update(id, changes, user) {
  return sequelize.transaction(async (transaction) => {
    const questionSet = await questionSetRepository.findById(id, { transaction });
    if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
    if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
    await ensureNotFrozen(id, transaction);
    return questionSetRepository.update(questionSet, changes, transaction);
  });
}

async function remove(id, user) {
  return sequelize.transaction(async (transaction) => {
    const questionSet = await questionSetRepository.findById(id, { transaction });
    if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
    if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
    await ensureNotFrozen(id, transaction);
    await questionSetRepository.remove(questionSet, transaction);
  });
}

async function listQuestions(setId, user) {
  return sequelize.transaction(async (transaction) => {
    await findOwnedSetInTransaction(setId, user, transaction);
    return questionRepository.findAllBySet(setId, { transaction });
  });
}

async function createQuestion(setId, data, user) {
  return sequelize.transaction(async (transaction) => {
    await findOwnedSetInTransaction(setId, user, transaction);
    await ensureNotFrozen(setId, transaction);

    const choices = normalizeChoices(data.choices);
    if (!choices) throw badRequest('EXACTLY_ONE_CORRECT_CHOICE', 'choices is required and a question must have exactly one correct choice.');

    const position = await questionRepository.nextPosition(setId, transaction);
    const question = await questionRepository.create({
      set_id: setId,
      question_text: data.question_text,
      time_limit_seconds: data.time_limit_seconds || 15,
      position,
    }, transaction);

    const createdChoices = await choiceRepository.replace(
      question.question_id,
      choices.map(({ is_correct, ...choice }) => choice),
      transaction
    );
    const correct = createdChoices.find((choice, index) => choices[index].is_correct);
    await questionRepository.update(question, { correct_choice_id: correct.choice_id }, transaction);
    return questionRepository.findById(question.question_id, {
      transaction,
      include: [{ model: Choice, as: 'choices' }],
    });
  });
}

async function updateQuestion(setId, questionId, changes, user) {
  return sequelize.transaction(async (transaction) => {
    await findOwnedSetInTransaction(setId, user, transaction);
    await ensureNotFrozen(setId, transaction);

    const question = await questionRepository.findById(questionId, { transaction });
    if (!question || question.set_id !== setId) throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId}.`);

    const updates = {};
    if (changes.question_text !== undefined) updates.question_text = changes.question_text;
    if (changes.time_limit_seconds !== undefined) updates.time_limit_seconds = changes.time_limit_seconds;

    let choices = null;
    if (changes.choices !== undefined) {
      choices = normalizeChoices(changes.choices);
    }

    await questionRepository.update(question, updates, transaction);

    if (choices) {
      const createdChoices = await choiceRepository.replace(
        question.question_id,
        choices.map(({ is_correct, ...choice }) => choice),
        transaction
      );
      const correct = createdChoices.find((choice, index) => choices[index].is_correct);
      await questionRepository.update(question, { correct_choice_id: correct.choice_id }, transaction);
    } else {
      const existingChoices = await choiceRepository.findAllByQuestion(question.question_id, transaction);
      const correctCount = existingChoices.filter((choice) => choice.choice_id === question.correct_choice_id).length;
      if (correctCount !== 1) throw badRequest('EXACTLY_ONE_CORRECT_CHOICE', 'A question must have exactly one correct choice.');
    }

    return questionRepository.findById(question.question_id, {
      transaction,
      include: [{ model: Choice, as: 'choices' }],
    });
  });
}

async function removeQuestion(setId, questionId, user) {
  return sequelize.transaction(async (transaction) => {
    await findOwnedSetInTransaction(setId, user, transaction);
    await ensureNotFrozen(setId, transaction);

    const question = await questionRepository.findById(questionId, { transaction });
    if (!question || question.set_id !== setId) throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId}.`);
    await questionRepository.remove(question, transaction);
    await questionRepository.renumber(setId, transaction);
  });
}

async function uploadCover(setId, file, user) {
  if (!file) throw badRequest('COVER_REQUIRED', 'send one picture in the form field "cover"');

  let oldCoverUrl = null;
  const result = await sequelize.transaction(async (transaction) => {
    const questionSet = await findOwnedSetInTransaction(setId, user, transaction);
    await ensureNotFrozen(setId, transaction);

    oldCoverUrl = questionSet.cover_url;
    const coverUrl = `/uploads/covers/${file.filename}`;
    await questionSetRepository.update(questionSet, { cover_url: coverUrl }, transaction);
    return { ...questionSet.toJSON(), cover_url: coverUrl };
  });

  if (oldCoverUrl && oldCoverUrl.startsWith('/uploads/covers/')) {
    const oldFile = path.join(__dirname, '..', '..', oldCoverUrl.replace(/^\/uploads\//, 'uploads/'));
    try { await fs.promises.unlink(oldFile); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }

  return result;
}

module.exports = { list, get, create, update, remove, listQuestions, createQuestion, updateQuestion, removeQuestion, uploadCover };
