import assert from 'node:assert/strict'
import test from 'node:test'
import User from '../models/User.js'
import UserActivity from '../models/UserActivity.js'
import {
  createUser,
  generateRegistrationId,
  getUserActivities,
  setVerificationStatus,
} from '../controllers/userController.js'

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

test('user profiles support both hands and default to pending verification', async () => {
  const user = new User({
    fullName: 'Alex Morgan',
    registrationId: '10033',
    email: 'alex@example.com',
    phoneNumber: '+1 555 010 2040',
    age: 32,
    gender: 'Prefer not to say',
    handSelection: 'Both',
    enrollmentPurpose: 'Workplace access',
  })

  assert.equal(user.verificationStatus, 'Pending')
  assert.equal('_id' in user.toJSON(), false)
  await assert.doesNotReject(() => user.validate())
})

test('createUser assigns an ID when the form omits registrationId', async () => {
  const originalFind = User.find
  const originalFindOne = User.findOne
  const originalCreate = User.create
  const originalActivityCreate = UserActivity.create

  try {
    User.find = () => ({ lean: async () => [] })
    User.findOne = async () => null
    let createdFields
    let activity
    const emittedEvents = []
    User.create = async (fields) => {
      createdFields = fields
      return { _id: 'mongo-id', ...fields }
    }
    UserActivity.create = async (fields) => {
      activity = fields
      return fields
    }

    const response = createResponse()
    await createUser({
      body: {
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
        handSelection: 'Both',
        registrationId: 'USER-CHOSEN-ID',
        _id: 'client-supplied-primary-key',
        createdAt: '2000-01-01T00:00:00.000Z',
        verificationStatus: 'Verified',
      },
      app: { get: () => ({ emit: (event) => emittedEvents.push(event) }) },
    }, response)

    assert.equal(response.statusCode, 201)
    assert.equal(createdFields.registrationId, '10033')
    assert.equal(createdFields.handSelection, 'Both')
    assert.equal(createdFields.verificationStatus, 'Pending')
    assert.equal('_id' in createdFields, false)
    assert.equal('createdAt' in createdFields, false)
    assert.notEqual(createdFields.registrationId, 'USER-CHOSEN-ID')
    assert.equal(activity.userId, '10033')
    assert.equal(activity.activityType, 'registered')
    assert.deepEqual(emittedEvents, ['records:changed'])
  } finally {
    User.find = originalFind
    User.findOne = originalFindOne
    User.create = originalCreate
    UserActivity.create = originalActivityCreate
  }
})

test('setVerificationStatus persists and records a status change', async () => {
  const originalFindOne = User.findOne
  const originalActivityCreate = UserActivity.create
  const user = {
    fullName: 'Alex Morgan',
    registrationId: '10033',
    verificationStatus: 'Pending',
    async save() {},
  }
  let activity
  User.findOne = async () => user
  UserActivity.create = async (fields) => {
    activity = fields
    return fields
  }

  try {
    const response = createResponse()
    await setVerificationStatus({
      params: { id: '10033' },
      body: { verificationStatus: 'Verified' },
    }, response)

    assert.equal(response.body.verificationStatus, 'Verified')
    assert.equal(activity.activityType, 'verification_updated')
    assert.equal(activity.verificationStatus, 'Verified')
  } finally {
    User.findOne = originalFindOne
    UserActivity.create = originalActivityCreate
  }
})

test('activity history returns recent activity without database primary keys', async () => {
  const originalFind = UserActivity.find
  const selectedFields = []
  const activities = [{ userName: 'Alex Morgan', userId: '10033', activityType: 'registered' }]
  const query = {
    sort() { return this },
    limit() { return this },
    select(fields) {
      selectedFields.push(fields)
      return this
    },
    lean: async () => activities,
  }
  UserActivity.find = () => query

  try {
    const response = createResponse()
    await getUserActivities({}, response)
    assert.deepEqual(response.body, activities)
    assert.ok(selectedFields[0].includes('-_id'))
  } finally {
    UserActivity.find = originalFind
  }
})
