'use strict';

module.exports = (error, req, res, next) => {
  console.error('SERVER ERROR:', error);

  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: {
        code: 'CONFLICT',
        message: 'That value is already in use'
      }
    });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      error: {
        code: error.code || 'ERROR',
        message: error.message
      }
    });
  }

  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Unexpected server error'
    }
  });
};