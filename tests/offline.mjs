import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { serve, prefix } from './server.mjs'
import { generate } from './cache.mjs'

const { chromium } = createRequire(import.meta.url)('playwright')

// Друга версія існує тільки у відповідях тестового сервера.
let version = 1
const change = (file, data) => file === 'index.html'
  ? data.toString().replace('</title>', ' (оновлено)</title>') : data
const next = await generate(change)
const server = serve((file, data) => {
  if (version === 1) return data
  if (file === 'precache.js') return next
  if (version === 2 && file === 'main.js') return '/* хибна версія */'
  return change(file, data)
}).listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port + prefix
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const ctx = await browser.newContext({ viewport:{width:375, height:812}, isMobile:true, hasTouch:true })
  ctx.setDefaultTimeout(9000)
  const page = await ctx.newPage()
  const errors = []
  ctx.on('weberror', e => errors.push(e.error().message))
  await page.goto(url)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  const info = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    const manifest = await (await fetch('./manifest.webmanifest')).json()
    const cache = await caches.open((await caches.keys())[0])
    return {scope:registration.scope, manifest, urls:(await cache.keys()).map(r => r.url)}
  })
  assert.equal(info.scope, url)
  assert.equal(new URL(info.manifest.scope,url).href, url)
  assert.equal(new URL(info.manifest.start_url,url).href, url)
  assert.ok(info.urls.every(path => path.startsWith(url)))
  for (const icon of info.manifest.icons) assert.ok(info.urls.includes(new URL(icon.src,url).href))
  assert.ok(info.urls.includes(url+'ruska.js'))
  assert.ok(info.urls.includes(url+'decor.js'))
  await ctx.setOffline(true)
  const response = await page.reload()
  assert.ok(response.fromServiceWorker())
  await page.tap('#settings')
  await page.tap('[data-action=home]')
  await page.tap('#wardrobe')
  await page.tap('[data-id=bag]')
  await page.tap('[data-id=flower]')
  assert.ok(await page.locator('#fitting').isVisible())
  assert.ok(await page.locator('#detail').isVisible())
  await page.tap('[data-action=home]')
  await page.tap('#collection')
  await page.tap('[data-id=hanger]')
  await page.tap('[data-id=table]')
  await page.tap('[data-id=effect]')
  await page.tap('[data-action=home]')
  const start = new Date()
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(+start + 10000))
  await page.tap('#start')
  await page.waitForSelector('.hint')
  await page.touchscreen.tap(180,400)
  await page.waitForSelector('.hint', { state: 'detached' })
  await page.clock.fastForward(950)
  assert.equal(await page.locator('.heart.lost').count(), 1)
  await page.keyboard.press('Escape')
  await page.tap('[data-action=home]')
  await page.clock.resume()
  await page.setViewportSize({width:812,height:375})
  await page.reload()
  await page.waitForSelector('#start')
  console.log('Підкаталог, маніфест, офлайн-гра, меню та поворот OK')
  await ctx.setOffline(false)

  const update = () => page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    await registration.update()
    const worker = registration.installing || registration.waiting
    if (!worker) return 'відхилено'
    if (worker.state === 'installing') {
      await new Promise(resolve => worker.addEventListener('statechange', resolve, {once:true}))
    }
    return worker.state
  })
  const title = await page.title()
  version = 2
  assert.ok(['redundant','відхилено'].includes(await update()))
  await page.reload()
  assert.equal(await page.title(),title)
  await page.tap('#collection')
  version = 3
  assert.equal(await update(),'installed')
  // Відкрита вкладка досі читає старий HTML.
  assert.equal(await page.evaluate(async () => (await (await fetch('./')).text()).includes('(оновлено)')), false)
  await page.close()
  await ctx.setOffline(true)
  const fresh = await ctx.newPage()
  await fresh.goto(url)
  await fresh.waitForSelector('#start')
  assert.equal(await fresh.title(),title+' (оновлено)')
  assert.equal(await fresh.evaluate(async () => (await caches.keys()).length), 1)
  await fresh.tap('#start')
  await fresh.waitForSelector('.hearts')
  assert.deepEqual(errors, [])
  console.log('Хибний набір відхилено, узгоджене оновлення активне офлайн, старий кеш вилучено')
} finally {
  await browser?.close()
  server.close()
}
