import assert from 'node:assert/strict'
import test from 'node:test'
import { getAllowedOrigins } from '../config/allowedOrigins.js'

test('parses comma-separated client origins and normalizes paths', () => {
  const previousClientUrls = process.env.CLIENT_URLS
  process.env.CLIENT_URLS = 'https://app.example, https://preview.example/some/path'

  try {
    assert.deepEqual(
      [...getAllowedOrigins()],
      ['https://app.example', 'https://preview.example'],
    )
  } finally {
    if (previousClientUrls === undefined) delete process.env.CLIENT_URLS
    else process.env.CLIENT_URLS = previousClientUrls
  }
})

test('rejects invalid client origins', () => {
  const previousClientUrls = process.env.CLIENT_URLS
  process.env.CLIENT_URLS = 'not-a-url'

  try {
    assert.throws(() => getAllowedOrigins(), /Invalid origin in CLIENT_URLS/)
  } finally {
    if (previousClientUrls === undefined) delete process.env.CLIENT_URLS
    else process.env.CLIENT_URLS = previousClientUrls
  }
})
