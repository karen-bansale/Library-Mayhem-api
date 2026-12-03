const { validationResult } = require('express-validator');
const AppError = require('../errors/app-error'); 

module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    
    console.log("EXPRESS-VALIDATOR ERRORS:", errors.array());
    
    const message = errors.array().map(err => err.msg).join(', ');
    
    const ErrorConstructor = typeof AppError === 'function' ? AppError : AppError.AppError;
    
    const err = new ErrorConstructor(message || "Validation failed", 400);
    err.status = 400;
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    
    return next(err);
  }
  next();
};