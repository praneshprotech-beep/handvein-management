import assert from 'node:assert/strict'
import test from 'node:test'
import sanitizeOutput from '../utils/sanitizeOutput.js'

test('removes generated HTML while preserving readable text', () => {
  assert.equal(sanitizeOutput('<script>alert(1)</script><b>Task ready</b>'), 'Task ready')
})
