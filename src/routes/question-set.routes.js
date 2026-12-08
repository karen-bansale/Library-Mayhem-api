const { Router } = require('express');
const controller = require('../controllers/question-set.controller');
const rules = require('../validators/question-set.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const { pageRules, sortRules, searchRules } = require('../validators/list.validator');

const router = Router();
router.use(requireUser('HOST', 'ADMIN'));
router.get(
  '/',
  ...pageRules,
  ...sortRules(['set_id', 'title', 'created_at']),
  ...searchRules,
  validate,
  controller.list
);
router.post('/', rules.createRules, validate, controller.create);
router.get('/:id', rules.idParam, validate, controller.get);
router.patch('/:id', rules.updateRules, validate, controller.update);
router.delete('/:id', rules.idParam, validate, controller.remove);

module.exports = router;
