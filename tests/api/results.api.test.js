const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('results returns finished games with a valid Hub key', async () => {
  const res = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(200);
  expect(res.body.results.length).toBeGreaterThan(0);
  expect(res.body.results[0].podium.length).toBeGreaterThanOrEqual(3);
});

test('results rejects a missing Hub key with a coded 401', async () => {
  const res = await request(app).get('/api/v1/results');
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('UNAUTHORIZED');
});

test('results rejects an invalid since value with a coded 400', async () => {
  const res = await request(app).get('/api/v1/results').query({ since: `invalid-${Date.now()}` }).set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('INVALID_SINCE');
});
