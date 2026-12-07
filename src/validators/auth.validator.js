'use strict';

const { body } = require('express-validator');

const registerRules = [
  body('school_id')
    .exists({ checkFalsy: true })
    .withMessage('school_id is required')
    .isString()
    .withMessage('school_id must be a string')
    .trim(),

  body('username')
    .optional({ checkFalsy: true })
    .isString()
    .withMessage('username must be a string')
    .trim()
    .notEmpty()
    .withMessage('username cannot be empty'),

  body('full_name')
    .exists({ checkFalsy: true })
    .withMessage('full_name is required')
    .isString()
    .withMessage('full_name must be a string')
    .trim(),

  body('email')
    .exists({ checkFalsy: true })
    .withMessage('email is required')
    .isEmail()
    .withMessage('email must be a valid email address')
    .trim(),

  body('password')
    .exists({ checkFalsy: true })
    .withMessage('password is required')
    .isLength({ min: 8, max: 72 })
    .withMessage('password must be between 8 and 72 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('password must contain at least one letter and one number')
];

const loginRules = [
  body('school_id')
    .exists({ checkFalsy: true })
    .withMessage('school_id is required')
    .isString()
    .withMessage('school_id must be a string')
    .trim()
    .notEmpty()
    .withMessage('school_id cannot be empty'),

  body('password')
    .exists({ checkFalsy: true })
    .withMessage('password is required')
    .isString()
    .withMessage('password must be a string')
];

const roleRules = [
  body('role')
    .exists({ checkFalsy: true })
    .withMessage('role is required')
    .isIn(['PLAYER', 'HOST', 'ADMIN'])
    .withMessage('role must be PLAYER, HOST, or ADMIN')
];

module.exports = {
  registerRules,
  loginRules,
  roleRules
};