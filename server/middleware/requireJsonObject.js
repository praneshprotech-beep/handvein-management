export default function requireJsonObject(request, response, next) {
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    if (!request.body || typeof request.body !== 'object' || Array.isArray(request.body)) {
      return response.status(400).json({ message: 'Request body must be a JSON object.' })
    }
  }
  next()
}
