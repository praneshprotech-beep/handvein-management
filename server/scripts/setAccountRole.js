import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Account from '../models/Account.js'
import { connectDatabase } from '../config/database.js'

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env') })

const [emailArgument, role] = process.argv.slice(2)
const email = typeof emailArgument === 'string' ? emailArgument.trim().toLowerCase() : ''

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['admin', 'member'].includes(role)) {
  console.error('Usage: npm run account:role -- <email> <admin|member>')
  process.exitCode = 1
} else {
  try {
    await connectDatabase()
    const account = await Account.findOneAndUpdate(
      { email },
      { $set: { role } },
      { new: true, runValidators: true },
    )
    if (!account) throw new Error(`No account found for ${email}.`)
    console.log(`Updated ${email} role to ${role}.`)
  } catch (error) {
    console.error('Unable to update account role.', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}
