// Shared rules for ?page, ?limit, ?sort, ?order, and ?search on list endpoints.
const { query } = require('express-validator');

const pageRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a whole number from 1').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1 to 50').toInt(),
];

// sort may only name a column on this list, so nobody can sort by password_hash
// or inject SQL through the URL.
function sortRules(columns) {
  return [
    query('sort').optional().isIn(columns).withMessage(`sort must be one of: ${columns.join(', ')}`),
    query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
  ];
}

const searchRules = [
  query('search').optional().isString().withMessage('search must be text').trim().isLength({ max: 100 }).withMessage('search must be at most 100 characters'),
];

module.exports = { pageRules, sortRules, searchRules };
