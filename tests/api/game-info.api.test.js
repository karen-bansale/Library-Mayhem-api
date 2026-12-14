const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('game-info returns the configured game identity', async () => {
  const res = await request(app).get('/api/v1/game-info');
  expect(res.status).toBe(200);
  expect(res.body.slug).toBe('library-mayhem');
  expect(res.body.name).toBeTruthy();
});

test('unknown game-info path answers a coded 404', async () => {
  const res = await request(app).get(`/api/v1/game-info/missing-${Date.now()}`);
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe('NOT_FOUND');
});
