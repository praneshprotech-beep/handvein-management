import mongoose from 'mongoose'
import User from '../models/User.js'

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
  const user = await User.create(request.body)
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
