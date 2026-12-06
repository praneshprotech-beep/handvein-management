import assert from 'node:assert/strict'
import test from 'node:test'
import cookieParser from 'cookie-parser'
import express from 'express'
import Account from '../models/Account.js'
import {
  createAuthToken,
  hashPassword,
  verifyAuthToken,
  verifyPassword,
} from '../services/authService.js'
import authenticate from '../middleware/authenticate.js'

test('hashes passwords and accepts only valid signed cookie sessions', async (context) => {
  const previousSecret = process.env.JWT_SECRET
  process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters'
  context.mock.method(Account, 'findById', () => ({
    select: async () => ({ id: 'account-123', role: 'member' }),
  }))

  try {
    const password = 'safe-example-password'
    const passwordHash = await hashPassword(password)
    assert.notEqual(passwordHash, password)
    assert.equal(await verifyPassword(password, passwordHash), true)
    assert.equal(await verifyPassword('wrong-password', passwordHash), false)

    const token = createAuthToken('account-123')
    assert.equal(verifyAuthToken(token).sub, 'account-123')
    assert.throws(() => verifyAuthToken(`${token}tampered`))

    const app = express()
    app.use(cookieParser())
    app.get('/protected', authenticate, (request, response) => {
      response.json({ accountId: request.auth.accountId, role: request.auth.role })
    })

    const server = await new Promise((resolve) => {
      const instance = app.listen(0, '127.0.0.1', () => resolve(instance))
    })
    context.after(() => new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    }))

    const url = `http://127.0.0.1:${server.address().port}/protected`
    const authorized = await fetch(url, { headers: { Cookie: `token=${token}` } })
    assert.equal(authorized.status, 200)
    assert.deepEqual(await authorized.json(), { accountId: 'account-123', role: 'member' })

    const unauthorized = await fetch(url)
    assert.equal(unauthorized.status, 401)
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = previousSecret
  }
})
