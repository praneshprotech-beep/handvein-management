import assert from 'node:assert/strict'
import test from 'node:test'
import Task from '../models/Task.js'

test('stores Cloudinary image URL and public ID using explicit task attachment fields', async () => {
  const task = new Task({
    title: 'Hand vein enrollment scan',
    attachments: [{
      imageUrl: 'https://res.cloudinary.com/example/image/upload/hand-vein/tasks/scan.jpg',
      imagePublicId: 'hand-vein/tasks/scan',
      originalName: 'scan.jpg',
      mimeType: 'image/jpeg',
      size: 1024,
    }],
  })

  await task.validate()

  assert.equal(task.attachments[0].imageUrl, 'https://res.cloudinary.com/example/image/upload/hand-vein/tasks/scan.jpg')
  assert.equal(task.attachments[0].imagePublicId, 'hand-vein/tasks/scan')
})

test('maps existing attachment URL and publicId fields when an old task is saved', async () => {
  const task = new Task({
    title: 'Existing task',
    attachments: [{
      url: 'https://res.cloudinary.com/example/image/upload/hand-vein/tasks/old-scan.jpg',
      publicId: 'hand-vein/tasks/old-scan',
      originalName: 'old-scan.jpg',
      mimeType: 'image/jpeg',
      size: 512,
    }],
  })

  await task.validate()

  assert.equal(task.attachments[0].imageUrl, 'https://res.cloudinary.com/example/image/upload/hand-vein/tasks/old-scan.jpg')
  assert.equal(task.attachments[0].imagePublicId, 'hand-vein/tasks/old-scan')
})
