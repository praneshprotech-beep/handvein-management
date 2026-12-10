import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'
import aiRateLimiter from '../middleware/aiRateLimiter.js'

test('limits AI calls per account and allows another account its own window', async (context) => {
  const app = express()
  app.use((request, _response, next) => {
    request.auth = { accountId: request.headers['x-account-id'] }
    next()
  })
  app.use('/api/ai', aiRateLimiter, (_request, response) => response.json({ success: true }))

  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  }))

  const url = `http://127.0.0.1:${server.address().port}/api/ai/chat`
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await fetch(url, { headers: { 'x-account-id': 'member-one' } })
    assert.equal(response.status, 200)
  }

  const limitedResponse = await fetch(url, { headers: { 'x-account-id': 'member-one' } })
  assert.equal(limitedResponse.status, 429)

  const separateAccountResponse = await fetch(url, { headers: { 'x-account-id': 'member-two' } })
  assert.equal(separateAccountResponse.status, 200)
})
