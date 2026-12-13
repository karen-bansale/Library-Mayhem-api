const { pointsFor } = require('../../src/services/session.service');

const question = { time_limit_seconds: 10 };

test('incorrect answers earn no points', () => {
  expect(pointsFor(question, false, 0)).toBe(0);
});

test('fast correct answers earn the maximum 1000 points', () => {
  expect(pointsFor(question, true, 0)).toBe(1000);
});

test('correct answers earn fewer points as elapsed time approaches the limit', () => {
  expect(pointsFor(question, true, 5000)).toBe(550);
  expect(pointsFor(question, true, 10000)).toBe(100);
});
