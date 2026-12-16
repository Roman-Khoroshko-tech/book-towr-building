import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { serve, prefix } from './server.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const server = serve().listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const url = origin + prefix
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  for (const [width, height] of [[320,568], [740,360], [480,320]]) {
    const ctx = await browser.newContext({
      viewport: {width, height}, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
      reducedMotion: width > height ? 'reduce' : 'no-preference',
    })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.setDefaultTimeout(5000)
    const tap = selector => page.tap(selector)
    const action = name => tap('[data-action="' + name + '"]')
    const text = selector => page.locator(selector).textContent()
    const visible = selector => page.locator(selector).isVisible()
    const advance = ms => page.clock.fastForward(ms)
    const field = () => page.touchscreen.tap(width/2, height*.56)
    const hearts = () => page.locator('.heart:not(.lost)').count()
    const books = () => text('[data-stat="height"]')
    const start = new Date('2026-12-16T12:00:00Z')
    await page.clock.install({time: start})
    await page.clock.pauseAt(new Date(+start + 10000))
    await page.goto(url)
    assert.equal(await text('#mode'), 'Нескінченна вежа')
    await tap('#settings')
    await action('sound')
    await action('home')
    assert.equal(await page.getAttribute('#sound','aria-pressed'), 'false')
    await tap('#next')
    assert.equal(await text('#mode'), 'Затишна вежа')
    await tap('#next')
    assert.equal(await text('#mode'), 'Щоденний виклик')
    await tap('#start')
    assert.ok(await visible('.hint'))
    await action('pause')
    await advance(4000)
    assert.ok(await visible('section.pause'))
    await action('resume')
    assert.equal(await hearts(), 3)
    await advance(900)
    await field()
    await field()
    await advance(660)
    assert.equal(await books(), '1')
    assert.equal(await visible('.hint'), false)
    await advance(880)
    await page.keyboard.down('Space')
    await advance(660)
    await page.keyboard.down('Space')
    await page.keyboard.up('Space')
    assert.equal(await books(), '2')
    for (const duration of [870, 860, 840]) {
      await advance(duration)
      await page.mouse.click(width/2,height*.65)
      await advance(660)
    }
    assert.equal(await books(), '5')
    assert.equal(await hearts(), 3)
    const score = await text('[data-stat="score"]')
    assert.equal(score, '130')
    for (let loss = 1; loss <= 3; loss++) {
      await field()
      await advance(950)
      if (loss < 3) assert.equal(await hearts(), 3 - loss)
    }
    assert.ok(await visible('.results'))
    assert.match(await text('.prizes'), /Стародрук/)
    await action('start')
    assert.equal(await books(), '0')
    assert.equal(await hearts(), 3)
    await page.keyboard.press('Escape')
    assert.match(await text('.pause .mode'), /Щоденний виклик/)
    await action('home')
    assert.equal(await text('#best'), score)
    const record = await page.locator('.record').boundingBox()
    const heading = await page.locator('h1').boundingBox()
    assert.ok(record.y + record.height <= heading.y || record.x + record.width <= heading.x,
      'Рекорд має залишатися поза заголовком')
    await tap('#collection')
    await tap('[data-id=antique]')
    await tap('[data-id=hanger]')
    assert.ok(await page.isDisabled('[data-id=robot]'))
    await action('home')
    await page.reload()
    await tap('#prev')
    assert.equal(await text('#best'), score)
    assert.equal(await page.getAttribute('#sound','aria-pressed'), 'false')
    await tap('#collection')
    assert.equal(await page.getAttribute('[data-id=antique]','aria-pressed'), 'true')
    await action('home')
    await tap('#sound')
    await tap('#start')
    assert.equal(await visible('.hint'), false)
    // У headless Chrome обидві вкладки можуть залишатися видимими.
    // Відтворюємо сигнали браузера без прямого доступу до стану гри.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {configurable:true, value:true})
      document.dispatchEvent(new Event('visibilitychange'))
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.ok(await visible('section.pause'), 'Пауза при приховуванні')
    await action('resume')
    assert.equal(await hearts(), 3)
    const session = await ctx.newCDPSession(page)
    await session.send('Emulation.setFocusEmulationEnabled', {enabled:false})
    const other = await ctx.newPage()
    await other.bringToFront()
    await page.bringToFront()
    assert.ok(await visible('section.pause'), 'Пауза при переході на іншу вкладку')
    await action('resume')
    assert.equal(await hearts(), 3)
    assert.deepEqual(errors, [])
    await ctx.close()
    console.log('Гра, ввід, пауза, повтор і прогрес OK', width, height)
  }
} finally {
  await browser?.close()
  server.close()
}
