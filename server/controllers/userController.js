import mongoose from 'mongoose'
import User from '../models/User.js'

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
  const suppliedId = typeof fields.registrationId === 'string'
    ? fields.registrationId.trim().toUpperCase()
    : ''
  fields.registrationId = suppliedId || await generateRegistrationId()
  const user = await User.create(fields)
  response.status(201).json(user)
}

export async function updateUser(request, response) {
  const user = await findUser(request.params.id)
  if (!user) return response.status(404).json({ message: 'User not found.' })

  user.set(request.body)
  await user.save()
  response.json(user)
}

export async function deleteUser(request, response) {
  const user = await findUser(request.params.id)
  if (!user) return response.status(404).json({ message: 'User not found.' })

  await user.deleteOne()
  response.status(204).send()
}
