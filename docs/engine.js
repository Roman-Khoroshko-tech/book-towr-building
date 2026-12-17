import { rules } from './config.js'

export function support(game) {
  return game.stack.at(-1) ?? game.base
}

// На межі опори кроки 1/60 і 1/90 с можуть дати 68 ± 10⁻¹².
// Прибираємо похибку накопичення часу до порівняння з тими самими порогами.
function displacement(x, reference) {
  return Math.round((x - reference) * 1e9) / 1e9
}

export function overlap(book, top) {
  const span = (book.w + top.w) / 2 - Math.abs(displacement(book.x, top.x))
  return Math.max(0, Math.min(book.w, top.w, span)) / book.w
}

export function landing(book, top) {
  const fraction = overlap(book, top)
  if (fraction < rules.minSupport) return fraction ? 'slip' : 'miss'
  const tolerance = Math.min(top.w * rules.perfectRatio, rules.perfectCap)
  if (Math.abs(displacement(book.x, top.x)) <= tolerance &&
      overlap({ x: top.x, w: book.w }, top) >= rules.minSupport) {
    return 'perfect'
  }
  return 'land'
}

export function locationAt(height) {
  return rules.locationStarts.findLastIndex(start => height >= start)
}

function randomInt(game, min, max) {
  game.randomState = (Math.imul(game.randomState, 1664525) + 1013904223) >>> 0
  return min + Math.floor((game.randomState / 2 ** 32) * (max - min + 1))
}

export function createGame({ seed = Math.floor(Math.random() * 2 ** 32) } = {}) {
  const game = {
    randomState: seed, phase: 'swing', time: 0, phaseTime: 0,
    score: 0, height: 0, streak: 0, losses: 0, wobble: 0, location: 0,
    previousWobble: 0, balance: 0, collapse: null,
    base: { x: 0, y: -rules.baseHeight, w: rules.baseWidth, h: rules.baseHeight },
    stack: [], active: null, events: [], cameraX: 0, fallProgress: 0,
  }
  spawn(game)
  return game
}

function spawn(game) {
  const top = support(game)
  game.phase = 'swing'
  game.fallProgress = 0
  game.speed = Math.min(rules.maxSpeed, rules.speed + game.height * rules.speedGain)
  const sign = randomInt(game, 0, 1) ? 1 : -1
  game.reach = sign * randomInt(game, rules.minReach, rules.maxReach)
  game.active = {
    id: game.height + game.losses,
    x: 0, y: top.y + top.h + rules.gap,
    w: randomInt(game, rules.minWidth, rules.maxWidth),
    h: randomInt(game, rules.minHeight, rules.maxHeight),
    rotation: 0, vx: 0,
  }
  move(game)
}

export function drop(game) {
  if (game.phase !== 'swing') return false
  game.phase = 'fall'
  game.phaseTime = 0
  game.active.vx = 0
  game.events.push({ type: 'drop' })
  return true
}

// Хитається лише верхня частина. Після посадки плавно змішуємо стару
// й нову амплітуди, щоб видима опора не стрибала в момент контакту.
function sway(game) {
  const depth = rules.swayDepth
  const wave = rules.swayAmplitude * Math.sin(game.time * rules.swaySpeed)
  const progress = game.phase === 'settle' ? game.phaseTime / rules.settleTime : 1
  const oldStrength = game.previousWobble * Math.min(1, (game.height - 1) / depth)
  const strength = game.wobble * Math.min(1, game.height / depth)
  for (let i = 0; i <= depth && i < game.height; i++) {
    const book = game.stack.at(-1 - i)
    const before = oldStrength * (1 - Math.max(0, i - 1) / depth)
    const after = strength * (1 - i / depth)
    book.x = book.restX + wave * (before + (after - before) * progress)
  }
}

function move(game) {
  if (game.phase === 'collapse') return
  sway(game)
  const book = game.active
  const top = support(game)
  const surface = top.y + top.h
  if (game.phase === 'swing') {
    const angle = rules.startAngle + game.speed * game.phaseTime
    book.x = game.cameraX + game.reach * Math.cos(angle)
    book.vx = -game.reach * game.speed * Math.sin(angle)
  } else if (game.phase === 'fall') {
    game.fallProgress = (game.phaseTime / rules.fallTime) ** 2
    book.y = surface + rules.gap * (1 - game.fallProgress)
  } else if (game.phase === 'miss') {
    const t = game.phaseTime / rules.missTime
    book.x = book.contactX + book.slip * rules.slipDistance * t
    book.rotation = book.slip * rules.slipRotation * t
    book.y = surface - rules.missDistance * (book.slip ? t ** 2 : t)
  }
}

// Усі книжки однакової маси. Одним проходом згори вниз знаходимо
// центр мас над кожною опорою. Хитання не змінює геометрії кладки.
function checkBalance(game) {
  const topX = support(game).restX
  let sumX = 0
  let overload = 1
  game.balance = 0
  for (let i = game.height - 1; i >= 0; i--) {
    sumX += game.stack[i].restX
    const below = game.stack[i - 1] ?? game.base
    const count = game.height - i
    const x = below.restX ?? below.x
    const half = below.w / 2
    const ratio = displacement(sumX / count, x) / half
    // Рівно на краю опори вежа ще тримається.
    if (Math.abs(ratio) > overload) {
      overload = Math.abs(ratio)
      game.collapse = { index: i, direction: Math.sign(ratio) }
    }
    // Підсвічуємо ризик наступної посадки по центру верхівки.
    // На вигині вона може розвантажити один стик і переважити інший.
    const nextCenter = (sumX + topX) / (count + 1)
    const risk = displacement(nextCenter, x) / half
    if (Math.abs(risk) > Math.abs(game.balance)) game.balance = risk
  }
  if (game.collapse) game.balance = game.collapse.direction * overload
}

function resolve(game) {
  const book = game.active
  const top = support(game)
  const type = landing(book, top)
  if (type !== 'perfect') game.streak = 0
  if (type === 'slip' || type === 'miss') {
    game.events.push({ type })
    game.losses++
    game.phase = 'miss'
    book.contactX = book.x
    book.slip = type === 'slip' ? Math.sign(book.x - top.x) : 0
    return
  }
  const offset = displacement(book.x, top.x)
  game.previousWobble = game.wobble
  if (type === 'perfect') {
    game.streak++
    const bonus = game.streak % rules.bonusEvery === 0 ? rules.bonusPoints : 0
    const stabilized = game.streak % rules.stabilizeEvery === 0
    if (stabilized) game.wobble = Math.max(0, game.wobble - rules.stabilization)
    game.score += rules.perfectPoints + bonus
    book.x = top.x
    game.events.push({ type, offset, bonus, stabilized })
  } else {
    const gain = Math.min(rules.maxWobbleGain, rules.wobbleGain + rules.wobbleHeightGain * game.height)
    game.wobble = Math.min(1, game.wobble + gain * Math.abs(offset) / (top.w / 2))
    game.score += rules.landPoints
    game.cameraX += offset
    game.events.push({ type })
  }
  book.restX = game.cameraX
  game.stack.push(book)
  game.height++
  checkBalance(game)
  game.location = locationAt(game.height)
  game.active = null
  game.phase = 'settle'
}

const durations = {
  swing: Infinity, fall: rules.fallTime, settle: rules.settleTime, miss: rules.missTime,
  collapse: rules.collapseTime,
}

// Завершуємо фазу точно на її межі, залишок часу передаємо наступній.
export function step(game, seconds) {
  if (!Number.isFinite(seconds)) return
  while (seconds > 0 && game.phase !== 'over') {
    const duration = durations[game.phase]
    const dt = Math.min(seconds, duration - game.phaseTime)
    // Нівелюємо лише похибку додавання дробових секунд на межі фази.
    const reached = duration - (game.phaseTime + dt) < 1e-12
    game.phaseTime = reached ? duration : game.phaseTime + dt
    game.time += dt
    seconds -= dt
    move(game)
    if (!reached) break
    game.phaseTime = 0
    if (game.phase === 'fall') {
      resolve(game)
    } else if (game.phase === 'settle' && game.collapse) {
      game.phase = 'collapse'
      game.events.push({ type: 'collapse' })
    } else if (game.phase === 'collapse' || game.losses === rules.maxLosses) {
      game.active = null
      game.phase = 'over'
      game.events.push({ type: 'over' })
    } else {
      spawn(game)
    }
  }
}
