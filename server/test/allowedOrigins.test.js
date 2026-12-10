import assert from 'node:assert/strict'
import test from 'node:test'
import { getAllowedOrigins, isAllowedOrigin } from '../config/allowedOrigins.js'

test('parses comma-separated client origins and normalizes paths', () => {
  const previousClientUrls = process.env.CLIENT_URLS
  process.env.CLIENT_URLS = 'https://app.example, https://preview.example/some/path'

  try {
    assert.deepEqual(
      [...getAllowedOrigins().exactOrigins],
      ['https://app.example', 'https://preview.example'],
    )
  } finally {
    if (previousClientUrls === undefined) delete process.env.CLIENT_URLS
    else process.env.CLIENT_URLS = previousClientUrls
  }
})

test('allows only preview deployments matching a configured project and owner', () => {
  const previousClientUrls = process.env.CLIENT_URLS
  process.env.CLIENT_URLS = [
    'https://handvein-management.vercel.app',
    'https://handvein-management-*-pranesh-raj.vercel.app',
  ].join(',')

  try {
    assert.equal(
      isAllowedOrigin('https://handvein-management-40tzmkrjd-pranesh-raj.vercel.app'),
      true,
    )
    assert.equal(isAllowedOrigin('https://handvein-management.vercel.app'), true)
    assert.equal(
      isAllowedOrigin('https://handvein-management-evil-other-owner.vercel.app'),
      false,
    )
    assert.equal(
      isAllowedOrigin('https://another-project-40tzmkrjd-pranesh-raj.vercel.app'),
      false,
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

test('rejects wildcard patterns outside HTTPS origins', () => {
  const previousClientUrls = process.env.CLIENT_URLS
  process.env.CLIENT_URLS = 'http://*.example.com'

  try {
    assert.throws(() => getAllowedOrigins(), /Invalid origin pattern in CLIENT_URLS/)
  } finally {
    if (previousClientUrls === undefined) delete process.env.CLIENT_URLS
    else process.env.CLIENT_URLS = previousClientUrls
  }
})
