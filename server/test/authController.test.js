import assert from 'node:assert/strict'
import test from 'node:test'
import Account from '../models/Account.js'
import { login, register } from '../controllers/authController.js'
import { verifyAuthToken, verifyPassword } from '../services/authService.js'

function createResponse() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
    cookie(name, value, options) {
      this.cookieData = { name, value, options }
      return this
    },
  }
}

test('registers an account and logs in with an HttpOnly JWT cookie', async () => {
  const previousSecret = process.env.JWT_SECRET
  const previousNodeEnv = process.env.NODE_ENV
  const originalCreate = Account.create
  const originalFindOne = Account.findOne
  process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters'
  process.env.NODE_ENV = 'production'

  try {
    let storedAccount
    Account.create = async (fields) => {
      storedAccount = { id: 'account-456', ...fields }
      return storedAccount
    }

    const registrationResponse = createResponse()
    await register({
      body: {
        name: 'Taylor User',
        email: 'TAYLOR@example.com',
        department: 'Biometrics',
        age: '28',
        password: 'safe-example-password',
      },
    }, registrationResponse)

    assert.equal(registrationResponse.statusCode, 201)
    assert.equal(registrationResponse.body.account.email, 'taylor@example.com')
    assert.equal(registrationResponse.body.account.role, 'member')
    assert.equal('id' in registrationResponse.body.account, false)
    assert.equal(storedAccount.role, 'member')
    assert.equal('password' in registrationResponse.body.account, false)
    assert.equal(await verifyPassword('safe-example-password', storedAccount.password), true)

    Account.findOne = () => ({
      select: async () => storedAccount,
    })
    const loginResponse = createResponse()
    await login({
      body: { email: 'taylor@example.com', password: 'safe-example-password' },
    }, loginResponse)

    assert.equal(loginResponse.body.success, true)
    assert.equal(loginResponse.body.message, 'Login successful.')
    assert.equal('token' in loginResponse.body, false)
    assert.equal(loginResponse.cookieData.name, 'token')
    assert.equal(loginResponse.cookieData.options.httpOnly, true)
    assert.equal(loginResponse.cookieData.options.secure, true)
    assert.equal(loginResponse.cookieData.options.sameSite, 'none')
    assert.equal('maxAge' in loginResponse.cookieData.options, false)
    assert.equal(verifyAuthToken(loginResponse.cookieData.value).sub, 'account-456')
  } finally {
    Account.create = originalCreate
    Account.findOne = originalFindOne
    if (previousSecret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = previousSecret
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousNodeEnv
  }
})
