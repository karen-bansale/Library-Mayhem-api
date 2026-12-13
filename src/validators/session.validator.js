const { body, param, query } = require('express-validator');

const codeParam = () => param('code').matches(/^[1-9][0-9]{5}$/).withMessage('the join code must be six digits');

const createRules = [
  body('set_id').custom((value, { req }) => {
    if (req.body.set_id === undefined && req.body.question_set_id === undefined) {
      throw new Error('set_id is required');
    }
    return true;
  }).bail(),
  body('set_id').optional().isInt({ min: 1 }).withMessage('set_id must be a positive whole number').toInt(),
  body('question_set_id').optional().isInt({ min: 1 }).withMessage('question_set_id must be a positive whole number').toInt(),
];

const statusRules = [
  codeParam(),
  body('status').optional().isIn(['RUNNING', 'CLOSED', 'FINISHED', 'LOBBY']).withMessage('status must be RUNNING or CLOSED or FINISHED or LOBBY'),
  body('current_position').optional().isInt({ min: 1 }).withMessage('current_position must be a positive whole number').toInt(),
];

const joinRules = [
  codeParam(),
  body('nickname').exists().withMessage('nickname is required').bail().isString().withMessage('nickname must be text').bail().trim().isLength({ min: 2, max: 24 }).withMessage('nickname must be 2 to 24 characters long'),
];

const answerRules = [
  codeParam(),
  body('choice_id').exists().withMessage('choice_id is required').bail().isInt({ min: 1 }).withMessage('choice_id must be a positive whole number').toInt(),
  body('elapsed_ms').optional().isInt({ min: 0 }).withMessage('elapsed_ms must be zero or a positive whole number').toInt(),
  body('elapsedMs').optional().isInt({ min: 0 }).withMessage('elapsedMs must be zero or a positive whole number').toInt(),
];

const leaderboardRules = [
  codeParam(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
];

const codeRules = [codeParam()];

module.exports = { codeRules, createRules, statusRules, joinRules, answerRules, leaderboardRules };
