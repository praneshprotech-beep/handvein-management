import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import app from './app.js'
import { connectDatabase } from './config/database.js'

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '.env') })

const port = Number(process.env.PORT) || 5000

async function startServer() {
  await connectDatabase()
  app.listen(port, () => {
    console.log(`Hand Vein API listening at http://localhost:${port}`)
  })
}

startServer().catch((error) => {
  console.error('Unable to start the Hand Vein API.', error)
  process.exitCode = 1
})
