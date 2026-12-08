'use strict';

module.exports = function mapConstraintError(error) {
  if (
    error?.name === 'SequelizeUniqueConstraintError' ||
    error?.code === '23505'
  ) {
    const fields = error.fields || {};

    if (fields.school_id) {
      return {
        status: 409,
        message: 'School ID is already registered'
      };
    }

    if (fields.username) {
      return {
        status: 409,
        message: 'Username is already registered'
      };
    }

    return {
      status: 409,
      message: 'Account already exists'
    };
  }

  return null;
};