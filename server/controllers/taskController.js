import Task from '../models/Task.js'

export async function getTasks(_request, response) {
  const tasks = await Task.find().populate('assignedTo', 'fullName registrationId').sort({ createdAt: -1 })
  response.json(tasks)
}

export async function getTask(request, response) {
  const task = await Task.findById(request.params.id).populate('assignedTo', 'fullName registrationId')
  if (!task) return response.status(404).json({ message: 'Task not found.' })
  response.json(task)
}

export async function createTask(request, response) {
  const task = await Task.create(request.body)
  await task.populate('assignedTo', 'fullName registrationId')
  response.status(201).json(task)
}

export async function updateTask(request, response) {
  const task = await Task.findByIdAndUpdate(request.params.id, request.body, {
    new: true,
    runValidators: true,
  }).populate('assignedTo', 'fullName registrationId')
  if (!task) return response.status(404).json({ message: 'Task not found.' })
  response.json(task)
}

export async function deleteTask(request, response) {
  const task = await Task.findByIdAndDelete(request.params.id)
  if (!task) return response.status(404).json({ message: 'Task not found.' })
  response.status(204).send()
}
