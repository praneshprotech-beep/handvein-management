import mongoose from 'mongoose'

export async function connectDatabase() {
  const connectionString = process.env.MONGODB_URI
  if (!connectionString) {
    throw new Error('MONGODB_URI is required to connect to the database.')
  }

  await mongoose.connect(connectionString)
  console.log('Connected to MongoDB.')
}
