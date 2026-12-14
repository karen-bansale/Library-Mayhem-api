jest.mock('../../src/repositories/question-set.repository', () => ({}));
jest.mock('../../src/repositories/session.repository', () => ({ findByCode: jest.fn() }));
jest.mock('../../src/repositories/question.repository', () => ({}));
jest.mock('../../src/repositories/choice.repository', () => ({}));
jest.mock('../../src/repositories/player.repository', () => ({ findSeat: jest.fn() }));
jest.mock('../../src/repositories/answer.repository', () => ({ create: jest.fn() }));
jest.mock('../../src/models', () => ({
  sequelize: { transaction: jest.fn((callback) => callback({})) }
}));

const sessionRepository = require('../../src/repositories/session.repository');
const playerRepository = require('../../src/repositories/player.repository');
const answerRepository = require('../../src/repositories/answer.repository');
const { submitAnswer, pointsFor } = require('../../src/services/session.service');

beforeEach(() => jest.clearAllMocks());

test('refuses an answer from a player who is not seated without recording it', async () => {
  sessionRepository.findByCode.mockResolvedValue({ session_id: 7, status: 'RUNNING' });
  playerRepository.findSeat.mockResolvedValue(null);
  const record = answerRepository.create;

  await expect(submitAnswer('123456', 42, 0, { user_id: 9 })).rejects.toMatchObject({
    statusCode: 403,
    code: 'NOT_SEATED'
  });
  expect(record).not.toHaveBeenCalled();
});

describe('pointsFor', () => {
  const question = { time_limit_seconds: 10 };

  test('awards full points at 0 ms', () => {
    expect(pointsFor(question, true, 0)).toBe(1000);
  });

  test('awards half-way points at 5000 ms', () => {
    expect(pointsFor(question, true, 5000)).toBe(550);
  });

  test('awards minimum points at the time limit', () => {
    expect(pointsFor(question, true, 10000)).toBe(100);
  });

  test('awards no points 1 ms after the time limit', () => {
    expect(pointsFor(question, true, 10001)).toBe(0);
  });

  test('awards no points for a wrong answer', () => {
    expect(pointsFor(question, false, 0)).toBe(0);
  });
});
