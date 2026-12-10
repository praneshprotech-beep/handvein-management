import assert from 'node:assert/strict'
import test from 'node:test'
import User from '../models/User.js'
import { createUser, generateRegistrationId } from '../controllers/userController.js'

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
  }
}

test('generates the next numeric registration ID', async () => {
  const originalFind = User.find
  const originalFindOne = User.findOne

  try {
    User.find = () => ({
      lean: async () => [
        { registrationId: '10033' },
        { registrationId: '10055' },
        { registrationId: 'HV-10041' },
      ],
    })
    User.findOne = async () => null

    assert.equal(await generateRegistrationId(), '10056')
  } finally {
    User.find = originalFind
    User.findOne = originalFindOne
  }
})

test('createUser assigns an ID when the form omits registrationId', async () => {
  const originalFind = User.find
  const originalFindOne = User.findOne
  const originalCreate = User.create

  try {
    User.find = () => ({ lean: async () => [] })
    User.findOne = async () => null
    let createdFields
    User.create = async (fields) => {
      createdFields = fields
      return { _id: 'mongo-id', ...fields }
    }

    const response = createResponse()
    await createUser({
      body: { fullName: 'Alex Morgan', email: 'alex@example.com' },
    }, response)

    assert.equal(response.statusCode, 201)
    assert.equal(createdFields.registrationId, '10033')
  } finally {
    User.find = originalFind
    User.findOne = originalFindOne
    User.create = originalCreate
  }
})
