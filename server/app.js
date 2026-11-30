import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import taskRoutes from './routes/taskRoutes.js'
import userRoutes from './routes/userRoutes.js'
import errorHandler from './middleware/errorHandler.js'
import requireJsonObject from './middleware/requireJsonObject.js'

const app = express()

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true)
    const error = new Error('Request blocked by the API domain allowlist.')
    error.status = 403
    return callback(error)
  },
}))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'Hand Vein API' })
})

app.use('/api/users', requireJsonObject, userRoutes)
app.use('/api/tasks', requireJsonObject, taskRoutes)

app.use((_request, _response, next) => {
  const error = new Error('API route not found.')
  error.status = 404
  next(error)
})

app.use(errorHandler)

export default app
