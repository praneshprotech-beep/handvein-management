export default function requireRole(...allowedRoles) {
  return function enforceRole(request, response, next) {
    if (!request.auth || !allowedRoles.includes(request.auth.role)) {
      return response.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      })
    }
    return next()
  }
}
