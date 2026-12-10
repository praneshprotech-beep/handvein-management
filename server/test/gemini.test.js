import assert from 'node:assert/strict'
import test from 'node:test'
import { generateContent } from '../config/gemini.js'

test('reports actionable Gemini errors and uses the supported default model', async (context) => {
  const previousApiKey = process.env.GEMINI_API_KEY
  const previousModel = process.env.GEMINI_MODEL
  const previousApiBaseUrl = process.env.GEMINI_API_BASE_URL
  process.env.GEMINI_API_KEY = 'test-gemini-key'
  delete process.env.GEMINI_MODEL
  process.env.GEMINI_API_BASE_URL = 'https://example.test/v1beta/models'
  let requestUrl
  context.mock.method(globalThis, 'fetch', async (url) => {
    requestUrl = url
    return { ok: false, status: 403 }
  })

  try {
    await assert.rejects(generateContent('test prompt'), (error) => {
      assert.equal(error.status, 502)
      assert.equal(error.code, 'AI_PROVIDER_ERROR')
      assert.equal(error.providerStatus, 403)
      assert.match(error.message, /API key permissions/)
      return true
    })
    assert.match(requestUrl, /models\/gemini-3\.5-flash-lite:generateContent$/)
  } finally {
    if (previousApiKey === undefined) delete process.env.GEMINI_API_KEY
    else process.env.GEMINI_API_KEY = previousApiKey
    if (previousModel === undefined) delete process.env.GEMINI_MODEL
    else process.env.GEMINI_MODEL = previousModel
    if (previousApiBaseUrl === undefined) delete process.env.GEMINI_API_BASE_URL
    else process.env.GEMINI_API_BASE_URL = previousApiBaseUrl
  }
})
