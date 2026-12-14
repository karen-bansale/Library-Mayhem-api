const { app, request, bearer } = require('../setup/helpers');
const { sequelize, Session } = require('../../src/models');

afterAll(() => sequelize.close());

const title = () => `Session Set ${Date.now()} ${Math.floor(Math.random() * 1e6)}`;

async function createSet(auth) {
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', auth).send({ title: title() });
  if (res.status !== 201) throw new Error(`question set setup answered ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body;
}

async function createSession(auth) {
  const set = await createSet(auth);
  const res = await request(app).post('/api/v1/sessions').set('Authorization', auth).send({ set_id: set.id });
  if (res.status !== 201) throw new Error(`session setup answered ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body;
}

test('host creates and retrieves a session with a new join code', async () => {
  const auth = await bearer('2099-0001');
  const created = await createSession(auth);
  const res = await request(app).get(`/api/v1/sessions/${created.code}`);
  expect(res.status).toBe(200);
  expect(res.body.id).toBe(created.id);
  expect(res.body.code).toBe(created.code);
});

test('session creation rejects missing set IDs with a coded 400', async () => {
  const res = await request(app).post('/api/v1/sessions').set('Authorization', await bearer('2099-0001')).send({});
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_ERROR');
});

test('session creation requires a host and a signed-in account', async () => {
  const noAuth = await request(app).post('/api/v1/sessions').send({ set_id: 1 });
  expect(noAuth.status).toBe(401);
  expect(noAuth.body.error.code).toBe('UNAUTHORIZED');

  const player = await bearer('2099-0002');
  const set = await createSet(await bearer('2099-0001'));
  const forbidden = await request(app).post('/api/v1/sessions').set('Authorization', player).send({ set_id: set.id });
  expect(forbidden.status).toBe(403);
  expect(forbidden.body.error.code).toBe('FORBIDDEN');
});

test('unknown session code answers a coded 404', async () => {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (await Session.findOne({ where: { session_code: code } }));
  const res = await request(app).get(`/api/v1/sessions/${code}`);
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe('SESSION_NOT_FOUND');
});

test('a running session cannot return to the lobby and answers coded 409', async () => {
  const auth = await bearer('2099-0001');
  const created = await createSession(auth);
  const start = await request(app).patch(`/api/v1/sessions/${created.code}`).set('Authorization', auth).send({ status: 'RUNNING' });
  expect(start.status).toBe(200);

  const res = await request(app).patch(`/api/v1/sessions/${created.code}`).set('Authorization', auth).send({ status: 'LOBBY' });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
});
