const defaultModel = 'gemini-3.5-flash-lite'

export async function generateContent(prompt) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    const error = new Error('AI is not configured. Set GEMINI_API_KEY in server/.env.')
    error.status = 503
    error.code = 'AI_NOT_CONFIGURED'
    throw error
  }

  const model = process.env.GEMINI_MODEL || defaultModel
  const apiBaseUrl = process.env.GEMINI_API_BASE_URL
  if (!apiBaseUrl) {
    const error = new Error('AI is not configured. Set GEMINI_API_BASE_URL in server/.env.')
    error.status = 503
    error.code = 'AI_NOT_CONFIGURED'
    throw error
  }

  let response
  try {
    response = await fetch(
      `${apiBaseUrl.replace(/\/+$/, '')}/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 512, temperature: 0.2 },
        }),
        signal: AbortSignal.timeout(30_000),
      },
    )
  } catch (cause) {
    const error = new Error('The AI provider could not be reached.')
    error.status = 502
    error.code = 'AI_PROVIDER_UNAVAILABLE'
    error.cause = cause
    throw error
  }

  if (!response.ok) {
    const messages = {
      400: 'Gemini rejected the request. Check the configured model and request format.',
      401: 'Gemini rejected the API key. Check GEMINI_API_KEY in server/.env.',
      403: 'Gemini denied access. Check the API key permissions and project access.',
      404: 'The configured Gemini model is unavailable. Update GEMINI_MODEL.',
      429: 'Gemini quota or rate limit reached. Check the project quota and try again later.',
    }
    const error = new Error(messages[response.status] || `Gemini request failed with HTTP ${response.status}.`)
    error.status = 502
    error.code = 'AI_PROVIDER_ERROR'
    error.providerStatus = response.status
    throw error
  }

  const result = await response.json()
  const text = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim()

  if (!text) {
    const error = new Error('The AI provider returned an empty response.')
    error.status = 502
    error.code = 'AI_EMPTY_RESPONSE'
    throw error
  }

  return text
}
