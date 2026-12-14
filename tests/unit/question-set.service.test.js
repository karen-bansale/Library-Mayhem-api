jest.mock('../../src/repositories/question-set.repository', () => ({ findById: jest.fn(), isUsed: jest.fn() }));
jest.mock('../../src/repositories/question.repository', () => ({ create: jest.fn() }));
jest.mock('../../src/repositories/choice.repository', () => ({}));
jest.mock('../../src/models', () => ({
  sequelize: { transaction: jest.fn((callback) => callback({})) },
  Question: {},
  Choice: {}
}));

const questionSetRepository = require('../../src/repositories/question-set.repository');
const questionRepository = require('../../src/repositories/question.repository');
const { createQuestion } = require('../../src/services/question-set.service');

beforeEach(() => jest.clearAllMocks());

test('rejects a question with two correct choices as a 400 error', async () => {
  questionSetRepository.findById.mockResolvedValue({ set_id: 4, host_id: 12 });
  questionSetRepository.isUsed.mockResolvedValue(false);

  await expect(createQuestion(4, {
    question_text: 'Which choices are marked correct?',
    choices: [
      { choice_text: 'First', is_correct: true },
      { choice_text: 'Second', is_correct: true }
    ]
  }, { user_id: 12 })).rejects.toMatchObject({
    statusCode: 400,
    code: 'EXACTLY_ONE_CORRECT_CHOICE'
  });
  expect(questionRepository.create).not.toHaveBeenCalled();
});
