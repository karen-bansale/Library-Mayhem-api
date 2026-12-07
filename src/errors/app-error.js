// An error the client is allowed to see. It carries the HTTP status, a code
// for programs to check and a message for people to read.
// Services throw these. The error handler turns them into the shared error JSON.
'use strict';

class AppError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

module.exports = AppError;
module.exports.AppError = AppError;