import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT) || 5000
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDirectory = path.join(__dirname, 'data')
const usersFile = path.join(dataDirectory, 'users.json')

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true)
    return callback(new Error('Origin is not allowed'))
  },
}))
app.use(express.json({ limit: '1mb' }))

async function readUsers() {
  await mkdir(dataDirectory, { recursive: true })
  try {
    const users = JSON.parse(await readFile(usersFile, 'utf8'))
    return Array.isArray(users) ? users : []
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    await writeFile(usersFile, '[]')
    return []
  }
}

async function writeUsers(users) {
  await mkdir(dataDirectory, { recursive: true })
  await writeFile(usersFile, JSON.stringify(users, null, 2))
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'Hand Vein API' })
})

app.get('/api/users', async (_request, response, next) => {
  try {
    response.json(await readUsers())
  } catch (error) {
    next(error)
  }
})

app.post('/api/users', async (request, response, next) => {
  try {
    const users = await readUsers()
    const user = {
      ...request.body,
      fullName: String(request.body.fullName || '').trim(),
      registrationId: String(request.body.registrationId || '').trim().toUpperCase(),
      email: String(request.body.email || '').trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    }

    if (!user.fullName || !user.registrationId || !user.email) {
      return response.status(400).json({ message: 'Full name, registration ID, and email are required.' })
    }
    if (users.some((item) => item.registrationId.toLowerCase() === user.registrationId.toLowerCase())) {
      return response.status(409).json({ message: 'This registration ID is already in use.' })
    }
    if (users.some((item) => item.email.toLowerCase() === user.email.toLowerCase())) {
      return response.status(409).json({ message: 'This email is already registered.' })
    }

    users.push(user)
    await writeUsers(users)
    response.status(201).json(user)
  } catch (error) {
    next(error)
  }
})

app.put('/api/users/:registrationId', async (request, response, next) => {
  try {
    const users = await readUsers()
    const index = users.findIndex((item) => (
      item.registrationId.toLowerCase() === String(request.params.registrationId).toLowerCase()
    ))
    if (index === -1) return response.status(404).json({ message: 'User not found.' })

    users[index] = {
      ...users[index],
      ...request.body,
      registrationId: users[index].registrationId,
      updatedAt: new Date().toISOString(),
    }
    await writeUsers(users)
    response.json(users[index])
  } catch (error) {
    next(error)
  }
})

app.delete('/api/users/:registrationId', async (request, response, next) => {
  try {
    const users = await readUsers()
    const nextUsers = users.filter((item) => (
      item.registrationId.toLowerCase() !== String(request.params.registrationId).toLowerCase()
    ))
    if (nextUsers.length === users.length) {
      return response.status(404).json({ message: 'User not found.' })
    }
    await writeUsers(nextUsers)
    response.status(204).send()
  } catch (error) {
    next(error)
  }
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(error.status || 500).json({
    message: error.message === 'Origin is not allowed'
      ? 'Request blocked by the API domain allowlist.'
      : 'The server could not complete the request.',
  })
})

app.listen(port, () => {
  console.log(`Hand Vein API listening at http://localhost:${port}`)
})
