import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { generate, docs } from './cache.mjs'

test('Кеш відповідає поточній версії всіх ресурсів гри', async () => {
  const current = await readFile(new URL('precache.js', docs), 'utf8')
  assert.equal(current, await generate(), 'Оновіть кеш командою node tests/cache.mjs')
})
