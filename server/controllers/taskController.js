import Task from '../models/Task.js'
import { removeTaskAttachments, storeTaskAttachment } from '../services/taskAttachmentStorage.js'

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
  const { attachments: _attachments, ...taskFields } = request.body
  const files = [
    ...(request.files?.file || []),
    ...(request.files?.attachments || []),
  ]
  const uploadedAttachments = []
  let task

  try {
    for (const file of files) {
      uploadedAttachments.push(await storeTaskAttachment(file))
    }

    task = await Task.create({
      ...taskFields,
      attachments: uploadedAttachments,
    })
  } catch (error) {
    try {
      await removeTaskAttachments(uploadedAttachments)
    } catch (cleanupError) {
      console.error('Unable to clean up task images after a failed task creation.', cleanupError)
    }
    throw error
  }

  await task.populate('assignedTo', 'fullName registrationId')
  response.status(201).json(task)
}

export async function updateTask(request, response) {
  const { attachments: _attachments, ...taskFields } = request.body
  const task = await Task.findByIdAndUpdate(request.params.id, taskFields, {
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

export async function addTaskAttachments(request, response) {
  const files = request.files || []
  if (!files.length) {
    return response.status(400).json({ message: 'Upload at least one image in the attachments field.' })
  }

  const task = await Task.findById(request.params.id)
  if (!task) return response.status(404).json({ message: 'Task not found.' })

  const uploadedAttachments = []
  try {
    for (const file of files) {
      uploadedAttachments.push(await storeTaskAttachment(file))
    }

    task.attachments.push(...uploadedAttachments)
    await task.save()
  } catch (error) {
    try {
      await removeTaskAttachments(uploadedAttachments)
    } catch (cleanupError) {
      console.error('Unable to clean up task images after a failed save.', cleanupError)
    }
    throw error
  }

  await task.populate('assignedTo', 'fullName registrationId')
  response.status(200).json(task)
}
