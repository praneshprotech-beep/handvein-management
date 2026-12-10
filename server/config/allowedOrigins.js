export function getAllowedOrigins() {
  const configuredOrigins = process.env.CLIENT_URLS || ''
  return new Set(configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      let parsedOrigin
      try {
        parsedOrigin = new URL(origin)
      } catch {
        throw new Error(`Invalid origin in CLIENT_URLS: ${origin}`)
      }

      if (!['http:', 'https:'].includes(parsedOrigin.protocol)) {
        throw new Error(`Invalid origin in CLIENT_URLS: ${origin}`)
      }
      return parsedOrigin.origin
    }))
}
