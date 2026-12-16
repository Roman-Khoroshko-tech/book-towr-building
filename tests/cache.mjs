import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

export const docs = new URL('../docs/', import.meta.url)
export const digest = data => createHash('sha256').update(data).digest('base64')

export async function generate(transform = (_, data) => data) {
  const paths = await readdir(docs, {recursive: true, withFileTypes: true})
  const files = {}
  const names = paths.filter(item => item.isFile())
    .map(item => pathToFileURL(item.parentPath + '/' + item.name).href.slice(docs.href.length))
    .filter(name => !['sw.js', 'precache.js', '.nojekyll'].includes(name))
    .sort()
  for (const name of names) {
    const data = await readFile(new URL(name, docs))
    files[name] = 'sha256-' + digest(transform(name, data))
  }
  const id = digest(JSON.stringify(files)).slice(0, 16)
  return '// Оновити командою node tests/cache.mjs\nself.release = ' +
    JSON.stringify({id, files}, null, 2) + '\n'
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await writeFile(new URL('precache.js', docs), await generate())
}
