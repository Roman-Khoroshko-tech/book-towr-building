import test from 'node:test'
import assert from 'node:assert/strict'
import { rules } from '../docs/config.js'
import { createGame, drop, landing, overlap, step, support } from '../docs/engine.js'

const fixed = { seed: 42 }

// Чекаємо, доки підвіс справді пройде вибрану позицію.
function aim(game, offset, frames = 1) {
  const angle = Math.acos(offset / game.reach)
  const wait = (angle - rules.startAngle) / game.speed
  assert.ok(wait >= 0)
  for (let i = 0; i < frames; i++) step(game, wait / frames)
  assert.ok(Math.abs(game.active.x - game.cameraX - offset) < 1e-8)
}

function playTurn(game, offset) {
  aim(game, offset)
  assert.ok(drop(game))
  step(game, rules.fallTime)
  const event = game.events.at(-1)
  step(game, game.phase === 'miss' ? rules.missTime : rules.settleTime)
  return event
}

test('50% ширини книжки на вузькій опорі достатньо з обох боків', () => {
  const top = { w: 60, x: -40 }
  for (const sign of [-1, 1]) {
    const book = { w: 100, x: top.x + sign * 30 }
    assert.equal(overlap(book, top), 0.5)
    assert.equal(landing(book, top), 'land')
    assert.equal(landing({ ...book, x: book.x - sign * 0.000001 }, top), 'land')
    assert.equal(landing({ ...book, x: book.x + sign * 0.000001 }, top), 'slip')
    assert.equal(landing({ ...book, x: top.x + sign * 80 }, top), 'miss')
  }
  assert.equal(overlap({ x: top.x, w: 100 }, top), 0.6)
  assert.equal(overlap({ x: top.x, w: 40 }, top), 1)
  assert.equal(landing({ x: top.x, w: 121 }, top), 'slip')
})

test('Після посадки залишаються повна ширина, зміщення та висота книжки', () => {
  const game = createGame(fixed)
  game.base.w = 60
  game.active.w = 100
  aim(game, 30)
  const x = game.active.x
  assert.ok(drop(game))
  step(game, rules.fallTime / 2)
  assert.equal(game.active.x, x)
  assert.ok(game.active.y > 0 && game.active.y < rules.gap)
  step(game, rules.fallTime / 2)
  assert.equal(game.phase, 'settle')
  assert.equal(game.height, 1)
  assert.equal(game.score, rules.landPoints)
  assert.equal(support(game).x, x)
  assert.equal(support(game).y, 0)
  assert.equal(support(game).w, 100)
  assert.equal(game.active, null)
  step(game, rules.settleTime)
  assert.equal(game.active.y, support(game).h + rules.gap)
})

test('Повторний ввід заблоковано під час падіння та вирівнювання', () => {
  const game = createGame(fixed)
  aim(game, 4)
  assert.ok(drop(game))
  assert.equal(drop(game), false)
  step(game, rules.fallTime)
  assert.equal(drop(game), false)
  assert.deepEqual(game.events.map(e => e.type), ['drop', 'perfect'])
  assert.equal(game.events.at(-1).offset, 4)
  assert.equal(support(game).x, game.base.x)
  assert.equal(game.height, 1)
  assert.equal(game.streak, 1)
  assert.equal(game.score, rules.perfectPoints)
  step(game, rules.settleTime)
  assert.ok(drop(game))
})

test('Третя змішана втрата завершує партію, верхівка зберігається', () => {
  const game = createGame(fixed)
  playTurn(game, 0)
  const top = support(game)
  for (const [index, offset] of [80, -129, -80].entries()) {
    aim(game, offset)
    drop(game)
    step(game, rules.fallTime)
    assert.equal(game.phase, 'miss')
    assert.equal(drop(game), false)
    const miss = game.events.at(-1)
    assert.equal(miss.type, index === 1 ? 'miss' : 'slip')
    assert.equal(game.losses, index + 1)
    assert.equal(game.streak, 0)
    assert.equal(game.height, 1)
    assert.equal(game.score, rules.perfectPoints)
    assert.equal(support(game), top)
    step(game, rules.missTime / 2)
    assert.ok(game.active.y < top.y)
    assert.equal(game.active.rotation === 0, miss.type === 'miss')
    step(game, rules.missTime / 2)
    assert.equal(game.phase, index === 2 ? 'over' : 'swing')
  }
  const end = structuredClone(game)
  assert.equal(drop(game), false)
  step(game, 100)
  assert.deepEqual(game, end)
  assert.equal(game.events.at(-1).type, 'over')
  const restart = createGame(fixed)
  assert.equal(restart.losses, 0)
  assert.equal(restart.height, 0)
  assert.ok(drop(restart))
})

test('Ідеальна посадка має допуск 5% ширини опори, щонайбільше 6 одиниць', () => {
  for (const [w, limit] of [[107, 5.35], [136, 6]]) {
    assert.equal(landing({ x: -limit, w: 120 }, { x: 0, w }), 'perfect')
    assert.equal(landing({ x: limit + 0.001, w: 120 }, { x: 0, w }), 'land')
  }
})

test('Кожне третє влучання дає бонус, кожне п’яте зменшує хиткість', () => {
  const game = createGame(fixed)
  // Навіть за початкової хиткості перші п’ять влучань можна вирівняти.
  game.wobble = 0.5
  for (let i = 1; i <= 15; i++) {
    const event = playTurn(game, 0)
    assert.equal(event.type, 'perfect')
    assert.equal(event.bonus, i % 3 === 0 ? rules.bonusPoints : 0)
    assert.equal(event.stabilized, i % 5 === 0)
    assert.equal(game.streak, i)
    assert.equal(game.score, rules.perfectPoints * i + Math.floor(i / 3) * rules.bonusPoints)
    assert.equal(game.wobble, Math.max(0, 0.5 - Math.floor(i / 5) * rules.stabilization))
  }
})

test('Звичайна посадка, зісковзування та промах переривають серію', () => {
  const game = createGame(fixed)
  for (const offset of [21, 80, -129]) {
    playTurn(game, 0)
    playTurn(game, 0)
    assert.equal(game.streak, 2)
    playTurn(game, offset)
    assert.equal(game.streak, 0)
    assert.equal(playTurn(game, 0).bonus, 0)
    assert.equal(game.streak, 1)
    playTurn(game, 21)
  }
})

test('Хиткість зростає зі зміщенням і висотою, амплітуда обмежена', () => {
  function buildup(offset, height) {
    const game = createGame(fixed)
    for (let i = 0; i < height; i++) playTurn(game, 0)
    support(game).w = 120
    playTurn(game, offset)
    return game.wobble
  }
  assert.ok(buildup(10, 1) < buildup(-40, 1))
  assert.ok(buildup(40, 1) < buildup(40, 20))
  const game = createGame(fixed)
  for (let i = 0; i < 40; i++) {
    playTurn(game, i % 2 ? 37 : -37)
    assert.ok(Math.abs(support(game).x - game.cameraX) <= rules.swayAmplitude + 1e-9)
  }
  assert.equal(game.wobble, 1)
  assert.equal(game.height, 40)
})

test('Оцінка враховує рух видимої опори до моменту контакту', () => {
  const game = createGame(fixed)
  for (let i = 0; i < rules.swayDepth; i++) playTurn(game, 0)
  const top = support(game)
  game.wobble = 1
  aim(game, top.w / 2 + 10)
  // За час падіння верхівка заходить під книжку.
  game.time = 0.3 / rules.swaySpeed
  drop(game)
  step(game, 0.001)
  assert.equal(landing(game.active, top), 'slip')
  step(game, rules.fallTime - 0.001)
  assert.equal(game.events.at(-1).type, 'land')
  assert.equal(landing(support(game), top), 'land')
  assert.equal(support(game).y, top.y + top.h)
})

test('Локація змінюється на 11, 26, 51 і 81 книжці, темп поступово зростає', () => {
  const game = createGame(fixed)
  assert.equal(game.speed, rules.speed)
  for (let i = 1; i <= 90; i++) {
    const last = game.speed
    playTurn(game, 0)
    assert.equal(game.location, [11, 26, 51, 81].filter(n => i >= n).length)
    assert.ok(game.speed >= last && game.speed <= rules.maxSpeed)
  }
  assert.ok(game.speed > rules.speed)
  assert.equal(game.speed, rules.maxSpeed)
})

test('Оформлення не впливає на траєкторії, посадки та бали', () => {
  function replay(options) {
    const game = createGame(options)
    const turns = []
    for (const wait of [0.88, 0.94, 0.78, 0, 0.9, 0.8, 0.1, 0.95]) {
      step(game, wait)
      turns.push({ ...game.active, speed: game.speed, reach: game.reach })
      assert.ok(drop(game))
      step(game, rules.fallTime)
      step(game, game.phase === 'miss' ? rules.missTime : rules.settleTime)
    }
    return { turns, game }
  }
  const first = replay({ ...fixed, styles: { book: 'classic', hanger: 'rope' } })
  const second = replay({ ...fixed, styles: { book: 'fantasy', hanger: 'robot' } })
  assert.deepEqual(first, second)
  assert.equal(first.game.height, 6)
  assert.notDeepEqual(first.turns, replay({seed:123}).turns)
})

test('Кількість кадрів не змінює рішення на точних межах опори й ідеального влучання', () => {
  for (const frames of [1, 30, 60, 90, 120, 144]) {
    for (const [offset, type] of [[68, 'land'], [68.000001, 'slip'], [6, 'perfect'], [6.000001, 'land']]) {
      const game = createGame({ seed: 42 })
      aim(game, offset, frames)
      drop(game)
      for (let i = 0; i < frames; i++) step(game, rules.fallTime / frames)
      assert.equal(game.events.at(-1).type, type)
    }
  }
})

test('Три однакові зміщення завалюють вежу в бік переваги навіть із трьома серцями', () => {
  for (const direction of [-1, 1]) {
    const game = createGame(fixed)
    for (let i = 0; i < 3; i++) playTurn(game, direction * 36)
    assert.deepEqual(game.collapse, { index: 0, direction })
    assert.equal(game.phase, 'collapse')
    assert.equal(game.active, null)
    assert.equal(game.losses, 0)
    assert.equal(game.height, 3)
    assert.equal(game.score, 3 * rules.landPoints)
    assert.equal(drop(game), false)
    step(game, rules.collapseTime / 2)
    assert.equal(game.phase, 'collapse')
    step(game, rules.collapseTime / 2)
    assert.equal(game.phase, 'over')
    step(game, 2)
    assert.deepEqual(game.events.slice(-2).map(e => e.type), ['collapse', 'over'])
    const restart = createGame(fixed)
    assert.equal(restart.balance, 0)
    assert.equal(restart.collapse, null)
  }
})

test('Зустрічна посадка рятує вежу, промах не змінює балансу', () => {
  for (const direction of [-1, 1]) {
    const game = createGame(fixed)
    playTurn(game, direction * 36)
    playTurn(game, direction * 36)
    const risk = game.balance
    assert.ok(direction * risk > rules.balanceWarning)
    playTurn(game, 100)
    assert.equal(game.balance, risk)
    playTurn(game, -direction * 36)
    assert.ok(Math.abs(game.balance) < rules.balanceWarning)
    assert.equal(game.phase, 'swing')
    assert.equal(game.collapse, null)
  }
})

test('На вигині підказка враховує вагу наступної книжки на протилежному боці', () => {
  for (const direction of [-1, 1]) {
    const game = createGame(fixed)
    for (const dx of [45, 45, -25, -40]) playTurn(game, dx * direction)
    assert.ok(game.balance * direction < -rules.balanceWarning)
    const unsafe = structuredClone(game)
    playTurn(unsafe, -15 * direction)
    assert.deepEqual(unsafe.collapse, { index: 2, direction: -direction })
    playTurn(game, 15 * direction)
    assert.equal(game.phase, 'swing')
  }
})

test('Центр мас на краю стола залишається стійким, вихід за край спричиняє завал', () => {
  for (const delta of [-0.000001, 0, 0.000001]) {
    const game = createGame(fixed)
    playTurn(game, 48)
    game.wobble = 0
    playTurn(game, 40 + delta)
    assert.equal(game.phase, delta > 0 ? 'collapse' : 'swing')
    if (!delta) assert.equal(game.collapse, null)
  }
})

test('Довгі та короткі кадри дають однаковий завал над проміжною опорою', () => {
  const long = createGame(fixed)
  const short = createGame(fixed)
  for (const wait of [0.9, 0.8, 0.01, 0.77]) {
    step(long, wait)
    step(short, wait)
    assert.ok(drop(long))
    assert.ok(drop(short))
    step(long, 1)
    for (let i = 0; i < 120; i++) step(short, 1 / 120)
    assert.equal(short.phase, long.phase)
    assert.deepEqual(short.events, long.events)
    assert.equal(short.score, long.score)
    assert.equal(short.randomState, long.randomState)
    if (long.phase === 'swing') assert.ok(Math.abs(short.active.x - long.active.x) < 1e-8)
  }
  assert.equal(long.phase, 'collapse')
  assert.deepEqual(long.collapse, { index: 1, direction: 1 })
  assert.deepEqual(short.collapse, long.collapse)
  step(long, 1)
  for (let i = 0; i < 120; i++) step(short, 1 / 120)
  assert.equal(long.phase, 'over')
  assert.deepEqual(short.events, long.events)
})
