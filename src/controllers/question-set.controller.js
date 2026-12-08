const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

// What a client is allowed to see of a question set.
function toJson(questionSet) {
  return {
    id: questionSet.set_id,
    title: questionSet.title,
    description: questionSet.description,
    host_id: questionSet.host_id,
    created_at: questionSet.created_at,
  };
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
  const { id } = matchedData(req);
  const questionSet = await questionSetService.get(id, req.user);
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

module.exports = { list, get, create, update, remove };