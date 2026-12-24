import assert from 'node:assert/strict'
import test from 'node:test'
import { localizedHomeItems } from '../utils/localizedHomeItems.ts'

test('one variant per note with locale and English fallback', () => {
  const docs = ['ja', 'en', 'cn'].map((lang) => ({ lang, id: 'a' }))
  assert.deepEqual(
    localizedHomeItems(docs, 'cn', (d) => d.id),
    [docs[2]],
  )
  assert.deepEqual(
    localizedHomeItems(docs.slice(0, 2), 'cn', (d) => d.id),
    [docs[1]],
  )
})
