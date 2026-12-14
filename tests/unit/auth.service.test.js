jest.mock('../../src/models', () => ({ User: {} }));
jest.mock('../../src/repositories/user.repository', () => ({ findForLogin: jest.fn() }));
jest.mock('bcryptjs', () => ({ compare: jest.fn() }));

const userRepository = require('../../src/repositories/user.repository');
const bcrypt = require('bcryptjs');
const { login } = require('../../src/services/auth.service');

beforeEach(() => jest.clearAllMocks());

test('unknown accounts and wrong passwords throw the same login error', async () => {
  userRepository.findForLogin.mockResolvedValueOnce(null).mockResolvedValueOnce({ password_hash: 'hash' });
  bcrypt.compare.mockResolvedValue(false);

  const failures = [];
  for (const credentials of [
    { school_id: 'missing-user', password: 'Example123!' },
    { school_id: 'known-user', password: 'Wrong123!' }
  ]) {
    try {
      await login(credentials);
    } catch (error) {
      failures.push({ message: error.message, statusCode: error.statusCode, code: error.code });
    }
  }

  expect(failures).toEqual([
    { message: 'Invalid credentials', statusCode: 401, code: 'INVALID_CREDENTIALS' },
    { message: 'Invalid credentials', statusCode: 401, code: 'INVALID_CREDENTIALS' }
  ]);
});
