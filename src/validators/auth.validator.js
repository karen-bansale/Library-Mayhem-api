// src/validators/auth.validator.js
const { body, validationResult } = require('express-validator');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        errors: errors.array().map((e) => ({
          field: e.path,
          message: e.msg,
        })),
      },
    });
  }
  return next();
}

const registerRules = [
  body('school_id')
    .trim()
    .notEmpty().withMessage('school_id is required'),

  // Tanggapin alinman sa full_name o name kung sakaling iyon ang ipinadala ng test
  body('full_name')
    .optional()
    .trim(),

  body('name')
    .optional()
    .trim(),

  body('email')
    .trim()
    .notEmpty().withMessage('email is required')
    .isEmail().withMessage('email must be valid'),

  body('password')
    .notEmpty().withMessage('password is required')
    .isLength({ min: 6 }).withMessage('password must be at least 6 characters'),

  body('role')
    .optional()
];

const loginRules = [
  body('school_id')
    .optional()
    .trim(),

  body('email')
    .optional()
    .trim(),

  body('password')
    .notEmpty().withMessage('password is required'),

  body().custom((value) => {
    if (!value.school_id && !value.email) {
      throw new Error('school_id or email is required');
    }
    return true;
  }),
];

module.exports = { registerRules, loginRules, validate };