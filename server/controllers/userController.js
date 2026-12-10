import mongoose from 'mongoose'
import User from '../models/User.js'
import UserActivity from '../models/UserActivity.js'
import { notifyUserRecordsChanged, recordUserActivity } from '../services/userActivity.js'

export async function generateRegistrationId() {
  const users = await User.find(
    { registrationId: /^[A-Z0-9-]*[0-9]+$/ },
    { registrationId: 1 },
  ).lean()

  let highestId = 10032
  for (const user of users) {
    const match = String(user.registrationId).match(/(\d+)$/)
    if (match) highestId = Math.max(highestId, Number(match[1]))
  }

  let nextId = highestId + 1
  while (await User.findOne({ registrationId: String(nextId) })) {
    nextId += 1
  }
  return String(nextId)
}

async function findUser(identifier) {
  const user = await User.findOne({ registrationId: identifier })
  if (user || !mongoose.isValidObjectId(identifier)) return user
  return User.findById(identifier)
}

export async function getUsers(_request, response) {
  const users = await User.find().sort({ createdAt: -1 })
  response.json(users)
}

export async function getUser(request, response) {
  const user = await findUser(request.params.id)
  if (!user) return response.status(404).json({ message: 'User not found.' })
  response.json(user)
}

export async function createUser(request, response) {
  const fields = { ...request.body }
  for (const field of ['_id', '__v', 'createdAt', 'updatedAt', 'registrationId']) {
    delete fields[field]
  }
  if (!fields.handSelection) {
    return response.status(400).json({ message: 'Select a hand for the user profile.' })
  }
  fields.verificationStatus = 'Pending'
  let user
  for (let attempt = 0; attempt < 3; attempt += 1) {
    fields.registrationId = await generateRegistrationId()
    try {
      user = await User.create(fields)
      break
    } catch (error) {
      const registrationIdConflict = error.code === 11000
        && error.keyPattern?.registrationId
      if (!registrationIdConflict || attempt === 2) throw error
    }
  }

  await recordUserActivity(request, 'registered', user)
  notifyUserRecordsChanged(request)
  response.status(201).json(user)
}

export async function updateUser(request, response) {
  const user = await findUser(request.params.id)
  if (!user) return response.status(404).json({ message: 'User not found.' })

  const updates = { ...request.body }
  for (const field of ['_id', '__v', 'createdAt', 'updatedAt', 'registrationId']) {
    delete updates[field]
  }
  const previous = user.toObject()
  user.set(updates)
  await user.save()
  const activityType = previous.verificationStatus !== user.verificationStatus
    ? 'verification_updated'
    : 'profile_updated'
  await recordUserActivity(request, activityType, user)
  notifyUserRecordsChanged(request)
  response.json(user)
}

export async function deleteUser(request, response) {
  const user = await findUser(request.params.id)
  if (!user) return response.status(404).json({ message: 'User not found.' })

  await recordUserActivity(request, 'deleted', user)
  await user.deleteOne()
  notifyUserRecordsChanged(request)
  response.status(204).send()
}

export async function setVerificationStatus(request, response) {
  const { verificationStatus } = request.body
  if (!['Pending', 'Verified', 'Rejected'].includes(verificationStatus)) {
    return response.status(400).json({ message: 'Choose a valid verification status.' })
  }

  const user = await findUser(request.params.id)
  if (!user) return response.status(404).json({ message: 'User not found.' })

  user.verificationStatus = verificationStatus
  await user.save()
  await recordUserActivity(request, 'verification_updated', user)
  notifyUserRecordsChanged(request)
  response.json(user)
}

export async function getUserActivities(_request, response) {
  const activities = await UserActivity.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .select('userName userId activityType verificationStatus createdAt -_id')
    .lean()
  response.json(activities)
}
