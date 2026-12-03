import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export const AUTH_COOKIE_NAME = 'token'

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || Buffer.byteLength(secret) < 32) {
    const error = new Error('JWT_SECRET must be set to a random value of at least 32 characters.')
    error.status = 500
    throw error
  }
  return secret
}

export function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

export function createAuthToken(accountId) {
  return jwt.sign({ sub: accountId }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '1d',
  })
}

export function verifyAuthToken(token) {
  const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })
  if (typeof decoded === 'string' || typeof decoded.sub !== 'string') {
    throw new Error('Invalid authentication token.')
  }
  return decoded
}
