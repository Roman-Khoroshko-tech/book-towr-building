import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { serve, prefix } from './server.mjs'
import { createGame, drop, step } from '../docs/engine.js'
import { rules } from '../docs/config.js'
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
    const start = new Date('2026-12-16T12:00:00Z')
    await page.clock.install({time: start})
    await page.clock.pauseAt(new Date(+start + 10000))
    await page.goto(url)
    assert.equal(await page.locator('#mode, #prev, #next').count(), 0)
    assert.ok(await visible('#ruska'))
    await tap('#settings')
    await action('sound')
    assert.equal(await page.getAttribute('[data-action=sound]','aria-checked'), 'false')
    await action('home')
    await tap('#wardrobe')
    const covers = new Set()
    for (const [id, genre] of [['rose','Детектив'], ['forest','Жахастик'], ['stars','Фантастика'], ['ocean','Фентезі']]) {
      const selector = '[data-id='+id+']'
      await tap(selector)
      assert.ok((await text(selector)).trim().startsWith(genre + ' про '))
      assert.ok((await page.getAttribute('#fitting', 'aria-label')).includes(genre))
      covers.add(await page.locator('#detail').evaluate(canvas => canvas.toDataURL()))
      assert.ok(await page.locator('.veil').evaluate(el => el.scrollHeight <= el.clientHeight),
        'Усі книжки та кнопки мають уміщатися без прокручування')
    }
    assert.equal(covers.size, 4)
    await tap('[data-id=hat]')
    await tap('[data-id=cap]')
    assert.ok(await page.isDisabled('[data-action=dress]'))
    assert.equal(await text('.balance b'), '0')
    await action('home')
    await tap('#start')
    assert.ok(await visible('.hint'))
    assert.equal(await page.locator('[data-action=pause], .readings').count(), 0)
    const stats = () => page.locator('[data-stat]').allTextContents()
    assert.deepEqual(await stats(), ['0','0','0'])
    const lives = await page.locator('.hearts').boundingBox()
    assert.ok(lives.x >= 0 && lives.x < 25 && lives.y >= 0 && lives.y < 25)
    assert.ok(lives.height > 20 && lives.x + lives.width < width / 2)
    await page.keyboard.press('Escape')
    await advance(4000)
    assert.ok(await visible('section.pause'))
    await action('resume')
    assert.equal(await hearts(), 3)
    await advance(900)
    await field()
    await field()
    await advance(660)
    assert.equal(await hearts(), 3)
    assert.equal(await visible('.hint'), false)
    await advance(880)
    await page.keyboard.down('Space')
    await advance(660)
    await page.keyboard.down('Space')
    await page.keyboard.up('Space')
    assert.equal(await hearts(), 3)
    for (const duration of [870, 860, 840]) {
      await advance(duration)
      await page.mouse.click(width/2,height*.65)
      await advance(660)
    }
    assert.equal(await hearts(), 3)
    assert.deepEqual(await stats(), ['130','5','5'])
    for (let loss = 1; loss <= 3; loss++) {
      await field()
      await advance(950)
      if (loss < 3) {
        assert.equal(await hearts(), 3 - loss)
        assert.deepEqual(await stats(), ['130','5','0'])
      }
    }
    assert.ok(await visible('.results'))
    const score = await text('.result div:first-child strong')
    assert.equal(score, '130')
    assert.match(await text('.result'), /Книжки\s*5/)
    assert.match(await text('.prizes'), /Стародрук/)
    assert.match(await text('.result'), /Монети\s*\+5/)
    await action('start')
    assert.equal(await hearts(), 3)
    await page.keyboard.press('Escape')
    assert.ok(await visible('section.pause'))
    await action('home')
    assert.equal(await text('#best'), score)
    const record = await page.locator('.record').boundingBox()
    const heading = await page.locator('h1').boundingBox()
    assert.ok(heading.y + heading.height <= record.y,
      'Рекорд має залишатися поза заголовком')
    await tap('#collection')
    await tap('[data-id=antique]')
    assert.equal(await page.locator('.item[aria-pressed=true]').count(), 2)
    await tap('[data-id=classic]')
    assert.ok(await page.isDisabled('[data-id=antique]'))
    await tap('[data-id=classic]')
    await tap('[data-id=hanger]')
    assert.ok(await page.isDisabled('[data-id=robot]'))
    await action('home')
    await tap('#wardrobe')
    assert.equal(await text('.balance b'), '5')
    await action('home')
    // Окрема перевірка з накопиченим прогресом, доступним для покупок.
    await page.evaluate(() => {
      const key = 'book-tower:v3'
      const data = JSON.parse(localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify({...data,total: 1720}))
    })
    await page.reload()
    await tap('#collection')
    for (const [kind, id] of [['table','moon'],['effect','sakura']]) {
      await tap('[data-id='+kind+']')
      assert.equal(await page.locator('.item canvas').count(),4)
      await tap('[data-id='+id+']')
      assert.equal(await page.getAttribute('[data-id='+id+']','aria-pressed'), 'true')
    }
    await action('home')
    await tap('#wardrobe')
    const fitting = () => page.locator('#fitting').evaluate(canvas => canvas.toDataURL())
    for (const [kind,id] of [['reading','forest'],['frames','cat'],['bag','moon'],['hat','cap']]) {
      await tap('[data-id='+kind+']')
      const before = await fitting()
      await tap('[data-id='+id+']')
      assert.notEqual(await fitting(), before)
      assert.ok(await visible('#detail'))
    }
    assert.equal(await page.locator('.garments button:last-child').getAttribute('data-id'), 'cap')
    await action('dress')
    assert.ok(await page.isDisabled('[data-action=dress]'))
    assert.equal(await text('.balance b'), '1480')
    await action('home')
    await page.reload()
    assert.equal(await text('#best'), score)
    await tap('#wardrobe')
    await tap('[data-id=hat]')
    assert.equal(await page.getAttribute('[data-id=cap]','aria-pressed'), 'true')
    assert.equal(await text('.balance b'), '1480')
    for (const id of ['none','cap']) {
      await tap('[data-id='+id+']')
      await action('dress')
      assert.equal(await text('.balance b'), '1480')
    }
    await action('home')
    await tap('#collection')
    assert.equal(await page.getAttribute('[data-id=antique]','aria-pressed'), 'true')
    assert.equal(await page.getAttribute('[data-id=classic]','aria-pressed'), 'true')
    for (const [kind,id] of [['table','moon'],['effect','sakura']]) {
      await tap('[data-id='+kind+']')
      assert.equal(await page.getAttribute('[data-id='+id+']','aria-pressed'), 'true')
    }
    await action('home')
    await tap('#settings')
    assert.equal(await page.getAttribute('[data-action=sound]','aria-checked'), 'false')
    await action('sound')
    await action('home')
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
    await page.keyboard.press('Escape')
    await action('home')
    // Повторюємо однаковий підвіс. Гра отримує тільки дотики й час.
    await page.evaluate(() => { Math.random = () => 42 / 2 ** 32 })
    await tap('#start')
    for (const direction of [-1, 1]) {
      const game = createGame({ seed: 42 })
      for (let i = 0; i < 3; i++) {
        const ms = Math.round(1000 * (Math.acos(direction * 36 / game.reach) - rules.startAngle) / game.speed)
        await advance(ms)
        await field()
        await advance(660)
        step(game, ms / 1000)
        drop(game)
        step(game, .66)
      }
      assert.equal(await hearts(), 3)
      await advance(530)
      await field()
      assert.equal(await visible('.results'), false)
      await advance(600)
      assert.match(await text('.results h2'), direction < 0 ? /ліворуч/ : /праворуч/)
      assert.match(await text('.result'), /Книжки\s*3/)
      assert.match(await text('.result'), /Монети\s*\+3/)
      await action('start')
      assert.equal(await hearts(), 3)
    }
    assert.deepEqual(errors, [])
    await ctx.close()
    console.log('Гра, ввід, пауза, повтор і прогрес OK', width, height)
  }
} finally {
  await browser?.close()
  server.close()
}
