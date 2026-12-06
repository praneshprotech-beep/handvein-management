
import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import authRoutes from './routes/authRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import userRoutes from './routes/userRoutes.js'
import authenticate from './middleware/authenticate.js'
import errorHandler from './middleware/errorHandler.js'
import requireJsonObject from './middleware/requireJsonObject.js'
import aiRouter from './routes/aiRouter.js'

const app = express()
console.log("MY HAND VEIN APP.JS IS RUNNING")

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

app.use(helmet())

app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true)
    }
    const error = new Error('Request blocked by API domain allowlist.')
    error.status = 403
    callback(error)
  },
}))

app.use(cookieParser())
app.use(express.json({ limit: '1mb' }))

// ROOT API
app.get('/', (req, res) => {
  console.log("ROOT API WAS CALLED")

  res.status(200).json({
    status: 'ok',
    message: 'Hand Vein API is running',
  })
})

// HEALTH API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Hand Vein API',
  })
})

// USER API
app.use('/api/auth', requireJsonObject, authRoutes)
app.use('/api/users', authenticate, requireJsonObject, userRoutes)
app.use('/api/ai', authenticate, requireJsonObject, aiRouter)

// TASK API
app.use('/api/tasks', authenticate, taskRoutes)

// 404 HANDLER
app.use((req, res, next) => {
  const error = new Error('API route not found.')
  error.status = 404
  next(error)
})

// ERROR HANDLER
app.use(errorHandler)

export default app
