const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

const title = () => `HTTP Set ${Date.now()} ${Math.floor(Math.random() * 1e6)}`;

async function createSet(auth) {
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', auth).send({ title: title(), description: 'HTTP test data' });
  if (res.status !== 201) throw new Error(`question set setup answered ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body;
}

test('host creates and reads a question set', async () => {
  const auth = await bearer('2099-0001');
  const created = await createSet(auth);
  const res = await request(app).get(`/api/v1/question-sets/${created.id}`).set('Authorization', auth);
  expect(res.status).toBe(200);
  expect(res.body.id).toBe(created.id);
  expect(res.body.title).toBe(created.title);
}, 15000);

test('question sets reject invalid input with a coded 400', async () => {
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', await bearer('2099-0001')).send({ title: 'x' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_ERROR');
});

test('question sets require sign-in and host permissions', async () => {
  const unauthenticated = await request(app).get('/api/v1/question-sets');
  expect(unauthenticated.status).toBe(401);
  expect(unauthenticated.body.error.code).toBe('UNAUTHORIZED');

  const forbidden = await request(app).get('/api/v1/question-sets').set('Authorization', await bearer('2099-0002'));
  expect(forbidden.status).toBe(403);
  expect(forbidden.body.error.code).toBe('FORBIDDEN');
});

test('question set lookup returns a coded 404 for a new unknown ID', async () => {
  const auth = await bearer('2099-0001');
  const res = await request(app).get(`/api/v1/question-sets/987654321`).set('Authorization', auth);
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe('QUESTION_SET_NOT_FOUND');
});

test('question set used by a session cannot be changed and answers coded 409', async () => {
  const auth = await bearer('2099-0001');
  const set = await createSet(auth);
  const session = await request(app).post('/api/v1/sessions').set('Authorization', auth).send({ set_id: set.id });
  expect(session.status).toBe(201);

  const res = await request(app).patch(`/api/v1/question-sets/${set.id}`).set('Authorization', auth).send({ title: title() });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('QUESTION_SET_FROZEN');
});
