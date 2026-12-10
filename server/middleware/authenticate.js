import Account from '../models/Account.js'
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../services/authService.js'

export default async function authenticate(request, response, next) {
  const token = request.cookies?.[AUTH_COOKIE_NAME]
  if (!token) {
    return response.status(401).json({ success: false, message: 'Please log in to continue.' })
  }

  let payload
  try {
    payload = verifyAuthToken(token)
  } catch (error) {
    if (error.status === 500) return next(error)
    return response.status(401).json({
      success: false,
      message: 'Your session is invalid or has expired. Please log in again.',
    })
  }

  try {
    const account = await Account.findById(payload.sub).select('_id role')
    if (!account) {
      return response.status(401).json({ success: false, message: 'Your account is no longer available. Please log in again.' })
    }
    request.auth = { accountId: account.id, role: account.role || 'member' }
    return next()
  } catch (error) {
    return next(error)
  }
}
