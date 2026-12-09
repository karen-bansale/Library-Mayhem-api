const { body, param } = require('express-validator');

const idParam = param('id').isInt({ min: 1 }).withMessage('id must be a positive whole number').toInt();
const idParamNested = param('id').isInt({ min: 1 }).withMessage('id must be a positive whole number').toInt();
const questionIdParam = param('questionId').isInt({ min: 1 }).withMessage('questionId must be a positive whole number').toInt();

const title = () => body('title').exists().withMessage('title is required').bail().isString().withMessage('title must be text').bail().trim().isLength({ min: 3, max: 255 }).withMessage('title must be 3 to 255 characters long');

const description = () => body('description').optional({ values: 'null' }).isString().withMessage('description must be text').bail().trim().isLength({ max: 255 }).withMessage('description must be at most 255 characters long');

const questionText = () => body('question_text').exists().withMessage('question_text is required').bail().isString().withMessage('question_text must be text').bail().trim().isLength({ min: 1, max: 1000 }).withMessage('question_text must be 1 to 1000 characters');

const timeLimit = () => body('time_limit_seconds').optional().isInt({ min: 5, max: 300 }).withMessage('time_limit_seconds must be from 5 to 300').toInt();

const choicesRule = () => body('choices').optional().isArray({ min: 1 }).withMessage('choices must be a non-empty array').custom((choices) => {
  for (const choice of choices) {
    if (!choice || typeof choice !== 'object') throw new Error('each choice must be an object');
    const text = choice.choice_text ?? choice.text;
    if (typeof text !== 'string' || !text.trim()) throw new Error('choice_text is required for every choice');
  }
  return true;
});

const includeRule = require('express-validator').query('include').optional().isIn(['questions']).withMessage('include must be questions');

const createRules = [title(), description()];

const updateRules = [
  idParam,
  title().optional(),
  description().optional(),
  body().custom((value) => {
    const sent = Object.keys(value || {});
    if (!sent.some((key) => ['title', 'description'].includes(key))) throw new Error('send at least one of: title, description');
    return true;
  }),
];

const questionCreateRules = [idParamNested, questionText(), timeLimit(), choicesRule().exists().withMessage('choices is required')];
const questionUpdateRules = [idParamNested, questionIdParam, questionText().optional(), timeLimit(), choicesRule(), body().custom((value) => {
  const sent = Object.keys(value || {});
  if (!sent.some((key) => ['question_text', 'time_limit_seconds', 'choices'].includes(key))) {
    throw new Error('send at least one of: question_text, time_limit_seconds, choices');
  }
  return true;
})];

module.exports = {
  idParam,
  createRules,
  updateRules,
  nestedSetParam: idParamNested,
  questionCreateRules,
  questionUpdateRules,
  nestedQuestionParam: [idParamNested, questionIdParam],
  includeRule,
};
