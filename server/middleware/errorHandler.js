export default function errorHandler(error, _request, response, _next) {
  let statusCode = Number(error.statusCode || error.status) || 500
  let message = statusCode < 500 || [
    'CLOUDINARY_NOT_CONFIGURED',
    'AI_NOT_CONFIGURED',
    'AI_PROVIDER_ERROR',
    'AI_PROVIDER_UNAVAILABLE',
    'AI_EMPTY_RESPONSE',
  ].includes(error.code)
    ? error.message
    : 'The server could not complete the request.'

  if (error.name === 'MulterError') {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    message = error.code === 'LIMIT_FILE_SIZE'
      ? 'Each task attachment must be 5 MB or smaller.'
      : 'The task attachment upload is invalid or exceeds the file limit.'
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'A record with one of these unique values already exists.'
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400
    message = error.message
  } else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = 400
    message = 'Request body contains invalid JSON.'
  }

  if (statusCode >= 500) console.error(error)
  response.status(statusCode).json({ message, success: false })
}
