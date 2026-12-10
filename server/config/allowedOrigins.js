export function getAllowedOrigins() {
  const configuredOrigins = process.env.CLIENT_URLS || ''
  const exactOrigins = new Set()
  const originPatterns = []

  for (const origin of configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)) {
    if (origin.includes('*')) {
      const schemeSeparator = origin.indexOf('://')
      const hostnamePattern = origin.slice(schemeSeparator + 3)
      if (
        schemeSeparator < 0
        || origin.slice(0, schemeSeparator) !== 'https'
        || (hostnamePattern.match(/\*/g) || []).length !== 1
        || !/^[a-z0-9.*-]+$/i.test(hostnamePattern)
      ) {
        throw new Error(`Invalid origin pattern in CLIENT_URLS: ${origin}`)
      }

      const marker = 'copilotwildcardmarker'
      let parsedOrigin
      try {
        parsedOrigin = new URL(`https://${hostnamePattern.replace('*', marker)}`)
      } catch {
        throw new Error(`Invalid origin pattern in CLIENT_URLS: ${origin}`)
      }
      if (
        parsedOrigin.protocol !== 'https:'
        || parsedOrigin.pathname !== '/'
        || parsedOrigin.search
        || parsedOrigin.hash
        || parsedOrigin.username
        || parsedOrigin.password
      ) {
        throw new Error(`Invalid origin pattern in CLIENT_URLS: ${origin}`)
      }

      const markerPosition = parsedOrigin.hostname.indexOf(marker)
      if (markerPosition < 0) {
        throw new Error(`Invalid origin pattern in CLIENT_URLS: ${origin}`)
      }
      originPatterns.push(
        `https://${parsedOrigin.hostname.slice(0, markerPosition)}*${parsedOrigin.hostname.slice(markerPosition + marker.length)}`,
      )
      continue
    }

    let parsedOrigin
    try {
      parsedOrigin = new URL(origin)
    } catch {
      throw new Error(`Invalid origin in CLIENT_URLS: ${origin}`)
    }

    if (!['http:', 'https:'].includes(parsedOrigin.protocol)) {
      throw new Error(`Invalid origin in CLIENT_URLS: ${origin}`)
    }
    exactOrigins.add(parsedOrigin.origin)
  }

  return { exactOrigins, originPatterns }
}

export function isAllowedOrigin(origin) {
  const { exactOrigins, originPatterns } = getAllowedOrigins()
  if (exactOrigins.has(origin)) return true

  let normalizedOrigin
  try {
    normalizedOrigin = new URL(origin).origin
  } catch {
    return false
  }

  return originPatterns.some((pattern) => {
    const [prefix, suffix] = pattern.split('*')
    return normalizedOrigin.startsWith(prefix)
      && normalizedOrigin.endsWith(suffix)
      && normalizedOrigin.length > prefix.length + suffix.length
  })
}
