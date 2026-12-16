import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp' }

// Віддаємо лише файли гри, з тим самим префіксом, що й на Pages.
export const prefix = '/book-towr-building/'
export function serve(transform = (_, data) => data) {
  return createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname
    if (path === '/' || path === prefix.slice(0,-1)) {
      res.writeHead(302, { Location: prefix }).end()
      return
    }
    const file = path.slice(prefix.length) || 'index.html'
    if (!path.startsWith(prefix) || !/^[\w./-]+$/.test(file) || file.includes('..') || file.startsWith('/')) {
      res.writeHead(404).end()
      return
    }
    try {
      const data = await readFile(new URL('../docs/' + file, import.meta.url))
      res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' })
      res.end(transform(file, data))
    } catch {
      res.writeHead(404).end()
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  serve().listen(8000, '127.0.0.1', () => console.log('http://127.0.0.1:8000' + prefix))
}
