import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:http'
import { Server as SocketServer } from 'socket.io'
import app from './app.js'
import { connectDatabase } from './config/database.js'

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '.env') })

const port = Number(process.env.PORT) || 5000

async function startServer() {
  await connectDatabase()
  const httpServer = createServer(app)
  const io = new SocketServer(httpServer, {
    cors: {
      origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    },
  })

  io.on('connection', (socket) => {
    console.log(`Connected to server with ID: ${socket.id}`)
    socket.emit('connection:id', socket.id)

    socket.on('disconnect', (reason) => {
      console.log(`Disconnected from server with ID: ${socket.id} (${reason})`)
    })
  })

  httpServer.listen(port, () => {
    console.log(`Hand Vein API listening at http://localhost:${port}`)
  })
}

startServer().catch((error) => {
  console.error('Unable to start the Hand Vein API.', error)
  process.exitCode = 1
})
