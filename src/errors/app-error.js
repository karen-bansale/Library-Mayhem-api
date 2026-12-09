// An error the client is allowed to see. It carries the HTTP status, a code
// and a message for people to read.
'use strict';

class AppError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function badRequest(code, message, details) {
  return new AppError(400, code, message, details);
}

function unauthorized(message, code = 'UNAUTHORIZED') {
  return new AppError(401, code, message);
}

function forbidden(message, code = 'FORBIDDEN') {
  return new AppError(403, code, message);
}

function notFound(code, message) {
  return new AppError(404, code, message);
}

function conflict(code, message) {
  return new AppError(409, code, message);
}

module.exports = AppError;
module.exports.AppError = AppError;
module.exports.badRequest = badRequest;
module.exports.unauthorized = unauthorized;
module.exports.forbidden = forbidden;
module.exports.notFound = notFound;
module.exports.conflict = conflict;