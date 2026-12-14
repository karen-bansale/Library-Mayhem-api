const { app, request, bearer } = require('../setup/helpers');
const { sequelize, User } = require('../../src/models');
const token = require('../../src/security/token');

afterAll(() => sequelize.close());

async function createAdminToken() {
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const registration = await request(app).post('/api/v1/auth/register').send({
    school_id: `a${suffix}`,
    username: `admin-test-${suffix}`,
    full_name: 'HTTP Admin Test',
    email: `admin-${suffix}@example.test`,
    password: 'AdminPass123!'
  });
  if (registration.status !== 201) throw new Error(`admin fixture registration answered ${registration.status}`);
  const user = await User.findByPk(registration.body.user.user_id);
  user.role = 'ADMIN';
  await user.save();
  return token.issue(user);
}

test('signed-in account can read its own public profile', async () => {
  const res = await request(app).get('/api/v1/users/me').set('Authorization', await bearer('2099-0001'));
  expect(res.status).toBe(200);
  expect(res.body.user.school_id).toBe('2099-0001');
  expect(res.body.user.password_hash).toBeUndefined();
});

test('users endpoints reject missing authentication and insufficient roles', async () => {
  const unauthenticated = await request(app).get('/api/v1/users/me');
  expect(unauthenticated.status).toBe(401);
  expect(unauthenticated.body.error.code).toBe('UNAUTHORIZED');

  const forbidden = await request(app).get('/api/v1/users').set('Authorization', await bearer('2099-0001'));
  expect(forbidden.status).toBe(403);
  expect(forbidden.body.error.code).toBe('FORBIDDEN');
});

test('admin lists users and gets a coded 404 for an unknown user ID', async () => {
  const auth = `Bearer ${await createAdminToken()}`;
  const list = await request(app).get('/api/v1/users').set('Authorization', auth);
  expect(list.status).toBe(200);
  expect(list.body.users.length).toBeGreaterThan(0);

  const missing = await request(app).get('/api/v1/users/987654321').set('Authorization', auth);
  expect(missing.status).toBe(404);
  expect(missing.body.error.code).toBe('NOT_FOUND');
});

test('admin cannot change its own role and receives a coded 409', async () => {
  const auth = `Bearer ${await createAdminToken()}`;
  const me = await request(app).get('/api/v1/users/me').set('Authorization', auth);
  expect(me.status).toBe(200);

  const res = await request(app).patch(`/api/v1/users/${me.body.user.user_id}/role`).set('Authorization', auth).send({ role: 'PLAYER' });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('CONFLICT');
});

test('admin role update rejects an invalid role with a coded 400', async () => {
  const auth = `Bearer ${await createAdminToken()}`;
  const res = await request(app).patch(`/api/v1/users/${Date.now()}/role`).set('Authorization', auth).send({ role: 'INVALID' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_ERROR');
});
