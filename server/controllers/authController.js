import Account from '../models/Account.js'
import {
  AUTH_COOKIE_NAME,
  createAuthToken,
  hashPassword,
  verifyPassword,
} from '../services/authService.js'

const passwordMaxBytes = 72
function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  }
}

function publicAccount(account) {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    department: account.department,
    age: account.age,
    role: account.role || 'member',
  }
}

export async function register(request, response) {
  const { name, email, department, age, password } = request.body
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const numericAge = Number(age)

  if (
    typeof name !== 'string'
    || name.trim().length < 2
    || name.trim().length > 100
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    || normalizedEmail.length > 254
    || typeof department !== 'string'
    || department.trim().length < 2
    || department.trim().length > 100
    || !Number.isInteger(numericAge)
    || numericAge < 1
    || numericAge > 120
    || typeof password !== 'string'
    || password.length < 8
    || Buffer.byteLength(password, 'utf8') > passwordMaxBytes
  ) {
    return response.status(400).json({
      success: false,
      message: 'Enter a valid name, email, department, age, and password (8-72 bytes).',
    })
  }

  const account = await Account.create({
    name: name.trim(),
    email: normalizedEmail,
    department: department.trim(),
    age: numericAge,
    password: await hashPassword(password),
    role: 'member',
  })

  return response.status(201).json({
    success: true,
    message: 'Registration successful.',
    account: publicAccount(account),
  })
}

export async function login(request, response) {
  const email = typeof request.body.email === 'string'
    ? request.body.email.trim().toLowerCase()
    : ''
  const { password } = request.body

  if (!email || typeof password !== 'string' || !password) {
    return response.status(400).json({ success: false, message: 'Enter your email and password.' })
  }

  const account = await Account.findOne({ email }).select('+password')
  if (!account || !(await verifyPassword(password, account.password))) {
    return response.status(401).json({ success: false, message: 'Email or password is incorrect.' })
  }

  response.cookie(AUTH_COOKIE_NAME, createAuthToken(account.id), getCookieOptions())
  return response.json({
    success: true,
    message: 'Login successful.',
    account: publicAccount(account),
  })
}

export function logout(_request, response) {
  const cookieOptions = getCookieOptions()
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions
  response.clearCookie(AUTH_COOKIE_NAME, clearOptions)
  return response.json({ success: true, message: 'Logout successful.' })
}

export async function getCurrentAccount(request, response) {
  const account = await Account.findById(request.auth.accountId)
  if (!account) {
    return response.status(401).json({ success: false, message: 'Please log in to continue.' })
  }
  return response.json({ success: true, account: publicAccount(account) })
}
