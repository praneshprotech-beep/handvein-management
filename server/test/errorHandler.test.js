import assert from 'node:assert/strict'
import test from 'node:test'
import errorHandler from '../middleware/errorHandler.js'

test('reports missing Cloudinary environment variables as a 503 configuration error', (context) => {
  context.mock.method(console, 'error', () => {})
  const error = new Error(
    'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.',
  )
  error.status = 503
  error.code = 'CLOUDINARY_NOT_CONFIGURED'

  let statusCode
  let responseBody
  const response = {
    status(code) {
      statusCode = code
      return this
    },
    json(body) {
      responseBody = body
      return this
    },
  }

  errorHandler(error, {}, response, () => {})

  assert.equal(statusCode, 503)
  assert.equal(responseBody.message, error.message)
})

test('reports missing AI configuration as a 503 configuration error', (context) => {
  context.mock.method(console, 'error', () => {})
  const error = new Error('AI is not configured. Set GEMINI_API_KEY in server/.env.')
  error.status = 503
  error.code = 'AI_NOT_CONFIGURED'

  let statusCode
  let responseBody
  const response = {
    status(code) {
      statusCode = code
      return this
    },
    json(body) {
      responseBody = body
      return this
    },
  }

  errorHandler(error, {}, response, () => {})

  assert.equal(statusCode, 503)
  assert.equal(responseBody.message, error.message)
})

test('returns actionable Gemini provider errors instead of a generic server error', (context) => {
  context.mock.method(console, 'error', () => {})
  const error = new Error('Gemini denied access. Check the API key permissions and project access.')
  error.status = 502
  error.code = 'AI_PROVIDER_ERROR'

  let statusCode
  let responseBody
  const response = {
    status(code) {
      statusCode = code
      return this
    },
    json(body) {
      responseBody = body
      return this
    },
  }

  errorHandler(error, {}, response, () => {})

  assert.equal(statusCode, 502)
  assert.equal(responseBody.message, error.message)
})
