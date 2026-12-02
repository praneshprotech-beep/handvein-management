import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import express from 'express'
import errorHandler from '../middleware/errorHandler.js'
import requireJsonObject from '../middleware/requireJsonObject.js'
import uploadTaskAttachments, { uploadTaskCreation } from '../middleware/uploadTaskAttachments.js'

const app = express()
app.use(express.json())
app.post('/attachments', uploadTaskAttachments.array('attachments', 5), (_request, response) => {
  response.sendStatus(204)
})
app.post('/tasks', uploadTaskCreation, requireJsonObject, (request, response) => {
  const files = [
    ...(request.files?.file || []),
    ...(request.files?.attachments || []),
  ]
  response.status(201).json({
    task: request.body,
    files: files.map(({ fieldname, originalname }) => ({ fieldname, originalname })),
  })
})
app.use(errorHandler)

let server
let baseUrl
let taskUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}/attachments`
  taskUrl = `http://127.0.0.1:${server.address().port}/tasks`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

function imageUpload(size) {
  const form = new FormData()
  form.append('attachments', new Blob([new Uint8Array(size)], { type: 'image/png' }), 'image.png')
  return form
}

test('allows an image at the 5 MB limit', async () => {
  const response = await fetch(baseUrl, {
    method: 'POST',
    body: imageUpload(5 * 1024 * 1024),
  })

  assert.equal(response.status, 204)
})

test('rejects an image larger than 5 MB', async () => {
  const response = await fetch(baseUrl, {
    method: 'POST',
    body: imageUpload(5 * 1024 * 1024 + 1),
  })

  assert.equal(response.status, 413)
  assert.match((await response.json()).message, /5 MB/)
})

test('rejects non-image attachments', async () => {
  const form = new FormData()
  form.append('attachments', new Blob(['not an image'], { type: 'text/plain' }), 'notes.txt')
  const response = await fetch(baseUrl, { method: 'POST', body: form })

  assert.equal(response.status, 400)
  assert.match((await response.json()).message, /image/)
})

test('rejects more than five images in one request', async () => {
  const form = new FormData()
  for (let index = 0; index < 6; index += 1) {
    form.append('attachments', new Blob(['image'], { type: 'image/png' }), `image-${index}.png`)
  }
  const response = await fetch(baseUrl, { method: 'POST', body: form })

  assert.equal(response.status, 400)
})

test('creates a task from multipart fields with an image in the file field', async () => {
  const form = new FormData()
  form.append('title', 'Hand vein enrollment scan')
  form.append('description', 'Right-hand image for enrollment')
  form.append('status', 'pending')
  form.append('file', new Blob(['image'], { type: 'image/jpeg' }), 'hand-scan.jpg')
  const response = await fetch(taskUrl, { method: 'POST', body: form })
  const result = await response.json()

  assert.equal(response.status, 201)
  assert.equal(result.task.title, 'Hand vein enrollment scan')
  assert.deepEqual(result.files, [{ fieldname: 'file', originalname: 'hand-scan.jpg' }])
})

test('keeps JSON task creation and accepts the attachments multipart alias', async () => {
  const jsonResponse = await fetch(taskUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'JSON task', status: 'pending' }),
  })
  assert.equal(jsonResponse.status, 201)

  const form = new FormData()
  form.append('title', 'Task with attachment alias')
  form.append('attachments', new Blob(['image'], { type: 'image/png' }), 'scan.png')
  const multipartResponse = await fetch(taskUrl, { method: 'POST', body: form })
  const result = await multipartResponse.json()

  assert.equal(multipartResponse.status, 201)
  assert.deepEqual(result.files, [{ fieldname: 'attachments', originalname: 'scan.png' }])
})
