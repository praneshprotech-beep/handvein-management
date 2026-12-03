import { AUTH_COOKIE_NAME, verifyAuthToken } from '../services/authService.js'

export default function authenticate(request, response, next) {
  const token = request.cookies?.[AUTH_COOKIE_NAME]
  if (!token) {
    return response.status(401).json({ success: false, message: 'Please log in to continue.' })
  }

  try {
    const payload = verifyAuthToken(token)
    request.auth = { accountId: payload.sub }
    return next()
  } catch (error) {
    if (error.status === 500) return next(error)
    return response.status(401).json({ success: false, message: 'Your session is invalid or has expired. Please log in again.' })
  }
}
