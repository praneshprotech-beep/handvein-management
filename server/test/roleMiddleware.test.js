import assert from 'node:assert/strict'
import test from 'node:test'
import requireRole from '../middleware/requireRole.js'

test('allows an account whose role is explicitly permitted', () => {
  let continued = false
  requireRole('admin')({ auth: { role: 'admin' } }, {}, () => {
    continued = true
  })

  assert.equal(continued, true)
})

test('rejects members from admin-only actions', () => {
  let statusCode
  let body
  const response = {
    status(code) {
      statusCode = code
      return this
    },
    json(value) {
      body = value
      return this
    },
  }

  requireRole('admin')({ auth: { role: 'member' } }, response, () => {
    assert.fail('A member must not continue through an admin-only route.')
  })

  assert.equal(statusCode, 403)
  assert.equal(body.success, false)
})
