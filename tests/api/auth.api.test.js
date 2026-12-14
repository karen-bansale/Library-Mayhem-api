const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

const account = () => {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return {
    school_id: `t${id}`,
    username: `test-${id}`,
    full_name: 'HTTP Test Account',
    email: `http-${id}@example.test`,
    password: 'TestPass123!'
  };
};

test('registers a new account and returns its public data', async () => {
  const user = account();
  const res = await request(app).post('/api/v1/auth/register').send(user);
  expect(res.status).toBe(201);
  expect(res.body.user.school_id).toBe(user.school_id);
  expect(res.body.user.password_hash).toBeUndefined();
});

test('rejects invalid registration with a coded 400', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({ school_id: `bad-${Date.now()}` });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_ERROR');
});

test('duplicate registration answers a coded 409', async () => {
  const user = account();
  expect((await request(app).post('/api/v1/auth/register').send(user)).status).toBe(201);
  const res = await request(app).post('/api/v1/auth/register').send(user);
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('CONFLICT');
});

test('login failure and missing identity answer coded 401 errors', async () => {
  const login = await request(app).post('/api/v1/auth/login').send({ school_id: `absent-${Date.now()}`, password: 'WrongPass123!' });
  expect(login.status).toBe(401);
  expect(login.body.error.code).toBe('INVALID_CREDENTIALS');

  const me = await request(app).get('/api/v1/auth/me');
  expect(me.status).toBe(401);
  expect(me.body.error.code).toBe('UNAUTHORIZED');
});
