const defaultModel = 'gemini-2.5-flash'

export async function generateContent(prompt) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    const error = new Error('AI is not configured. Set GEMINI_API_KEY in server/.env.')
    error.status = 503
    error.code = 'AI_NOT_CONFIGURED'
    throw error
  }

  const model = process.env.GEMINI_MODEL || defaultModel
  let response
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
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
    const error = new Error('The AI provider could not complete the request.')
    error.status = 502
    error.code = 'AI_PROVIDER_ERROR'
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
