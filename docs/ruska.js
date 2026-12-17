// Обличчя, волосся й палітра Руськи з проєкту власника «Руська проти слономошок!».
// Координати малюнка відраховуються від центру сидячої фігури.
const ink = '#382536'
const skin = '#ffccad'
const shade = '#df9981'
const hair = '#a06c4d'
const honey = '#d4a77b'
const paths = new Map()

function path(d) {
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  return paths.get(d)
}

function paint(ctx, d, fill, stroke = ink, width = 1.4) {
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(path(d))
  }
  if (stroke) {
    ctx.lineWidth = width
    ctx.strokeStyle = stroke
    ctx.stroke(path(d))
  }
}

function oval(ctx, x, y, w, h, color, angle = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
  ctx.fill()
}

function eye(ctx, x, y, opening, gaze) {
  ctx.save()
  ctx.translate(x, y)
  if (opening < .16) {
    paint(ctx, 'M-7 0 Q0 4 7 -1', null, '#633e4d', 1.8)
  } else {
    ctx.scale(1, opening)
    const outline = 'M-9 0 Q-7 -9 1 -9 Q8 -8 9 -1 Q7 7 0 8 Q-7 7 -9 0Z'
    paint(ctx, outline, '#fff6f2', '#663b4a', 1.5)
    paint(ctx, 'M-9 -1 L-10.5 -3.2', null, '#663b4a', 1.35)
    ctx.clip(path(outline))
    oval(ctx, gaze, 2.9, 5.6, 7.1, '#4388a7')
    oval(ctx, gaze, 3.9, 4.2, 4.5, '#76c5d6')
    oval(ctx, gaze + .25, 2.5, 2.7, 4.8, '#1e3c58')
    oval(ctx, gaze - 1.5, -.5, 1.8, 2.1, '#fafbff')
    oval(ctx, gaze + 1.9, 5.8, .9, 1.1, '#d7f7ff')
  }
  ctx.restore()
}

const frames = {
  pink: ['#915763', '#f7c2cb', 'M-23 5.3 a12 11.6 -7 1 1 24 0 a12 11.6 -7 1 1 -24 0 M1 4.2 a11 11.6 -7 1 1 22 0 a11 11.6 -7 1 1 -22 0'],
  blue: ['#22406d', '#6fd7fd', 'M-23 1 Q-23 -6 -17 -6 L-5 -6 Q0 -6 0 0 L0 8 Q0 15 -6 15 H-16 Q-23 15 -23 8Z M2 0 Q2 -7 8 -7 H18 Q24 -7 24 -1 V7 Q24 14 18 14 H8 Q2 14 2 8Z'],
  round: ['#55322a', '#ffda70', 'M-24 5 a12 12 0 1 1 24 0 a12 12 0 1 1 -24 0 M2 4 a11.8 11.8 0 1 1 23.6 0 a11.8 11.8 0 1 1 -23.6 0'],
  cat: ['#361f47', '#b672c5', 'M-26 -9 Q-11 -8 -1 -3 Q3 11 -8 15 Q-23 20 -26 -9Z M27 -10 Q12 -9 3 -4 Q-1 10 10 14 Q25 18 27 -10Z'],
}

function glasses(ctx, style) {
  const [rim, shine, shape] = frames[style] || frames.pink
  for (const [color, width] of [[rim, style === 'cat' ? 4 : 3], [shine, 1.65]]) {
    paint(ctx, 'M-29 4 L-23 3 M24 2 L29 .5 M-.5 4 Q1 1 3 3', null, color, width)
    paint(ctx, shape, null, color, width)
  }
  paint(ctx, 'M-20 2 L-17 -2 M5 1 L8 -3', null, '#ffffffaa', 1.1)
}

function hat(ctx, id) {
  if (id === 'cap') {
    paint(ctx, 'M-35 -16 Q-37 -48 -4 -50 Q29 -50 34 -18 Q1 -29 -35 -16Z', '#3e79dc')
    paint(ctx, 'M-33 -21 Q-32 -44 -10 -47 Q-20 -39 -19 -22Z', '#7faff7', null)
    paint(ctx, 'M-4 -49 Q11 -43 10 -24 M-5 -49 Q-18 -43 -17 -21', null, '#24559b', 1)
    oval(ctx, -4, -50, 4.4, 2.1, ink)
    oval(ctx, -4, -50.5, 3.1, 1.3, '#94c3ff')
    paint(ctx, 'M-36 -16 Q-4 -36 34 -19 Q37 -12 29 -12 Q14 -20 -16 -13 Q-46 -6 -36 -16Z', '#2554a5')
    paint(ctx, 'M-35 -15 Q-7 -32 32 -19 Q28 -17 13 -20 Q-7 -22 -35 -15', '#6ca9f8', null)
    paint(ctx, 'M-5 -41 L-3 -37 L2 -36 L-2 -33 L-1 -29 L-5 -31 L-9 -29 L-8 -33 L-12 -36 L-7 -37Z', '#ffea9a', null)
  } else if (id === 'beret') {
    paint(ctx, 'M6 -47 Q7 -54 10 -54 Q14 -54 11 -47Z', '#b5365a')
    paint(ctx, 'M-34 -19 C-54 -34 -21 -51 13 -49 C42 -46 41 -28 29 -24 Q5 -34 -34 -19Z', '#cb3c60')
    paint(ctx, 'M-36 -30 Q-28 -47 11 -46 Q-21 -43 -36 -30', '#ff8c9b', null)
    paint(ctx, 'M-34 -22 Q-9 -39 30 -26 L32 -20 Q0 -29 -33 -16Z', '#952947')
    oval(ctx, 22, -30, 4, 4, '#ffdc7d')
    oval(ctx, 22, -30, 2.4, 2.4, '#fff3c1')
  } else if (id === 'beanie') {
    paint(ctx, 'M-36 -17 Q-36 -53 1 -51 Q32 -50 35 -18Z', '#9774cc')
    oval(ctx, -7, -53, 9.3, 9.3, ink)
    oval(ctx, -7, -53, 8, 8, '#ffecf7')
    oval(ctx, -9, -55, 5, 5, '#fff')
    paint(ctx, 'M-32 -29 Q-3 -40 32 -30', null, '#e6c3fa', 4)
    paint(ctx, 'M-33 -15 Q-39 -14 -37 -24 Q-4 -38 36 -24 Q39 -12 33 -14 Q1 -25 -33 -15Z', '#d3acfa')
    paint(ctx, 'M-31 -21 l1 3 M-23 -24 l1 4 M-15 -26 l1 4 M-7 -27 v4 M1 -27 v4 M9 -27 v4 M17 -26 l-1 4 M25 -24 l-1 4 M32 -22 l-1 4', null, '#9d75c9', 1.8)
  }
}

function face(ctx, outfit, motion, time) {
  ctx.save()
  ctx.translate(-1, -54)
  ctx.rotate(-.045 + motion * .025)
  ctx.save()
  ctx.translate(motion * 1.9, 0)
  paint(ctx, 'M-32 -14 C-34 8 -37 26 -34 43 Q-29 51 -19 44 Q-29 32 -20 18 L22 15 Q29 32 22 44 Q35 52 39 37 C37 22 30 10 30 -15Z', hair)
  paint(ctx, 'M-31 0 Q-25 15 -29 40 Q-25 31 -20 17 L21 14 Q31 22 31 38 Q36 26 28 1Z', honey, null)
  ctx.restore()
  paint(ctx, 'M-27 -16 C-23 -35 16 -36 25 -16 Q32 -3 25 15 Q20 28 3 30 Q-13 31 -23 19 Q-33 9 -27 -16Z', skin)
  oval(ctx, -23.2, 8, 5.1, 7.4, shade, -.17)
  oval(ctx, -23, 8, 3.3, 5.6, skin, -.17)
  oval(ctx, -15, 15, 5.8, 2.7, '#efa48f', -.08)
  oval(ctx, 17, 14, 5.2, 2.5, '#efa48f', -.1)
  const blink = Math.max(0, 1 - Math.abs((time + .64) % 3.71 - 3.44) / .11)
  const gaze = Math.sin(time * 2.5) * 1.2
  eye(ctx, -10.5, 4, .95 - blink * .94, gaze + .8)
  eye(ctx, 12.1, 3.1, .95 - blink * .94, gaze - .8)
  paint(ctx, 'M-20 -9 L-13 -11 L-6 -10 M6 -10 L12 -12 L19 -11', null, '#92624e', 2)
  paint(ctx, 'M1 10 L3.2 10.8', null, '#c48872')
  paint(ctx, 'M-2 18 Q3 22 8 17', null, '#9b505f', 1.6)
  paint(ctx, 'M-31 12 C-41 -4 -37 -27 -24 -34 Q-6 -46 8 -36 C25 -40 35 -24 32 -6 Q28 2 26 13 Q26 -7 18 -16 Q10 -21 7 -29 Q2 -23 -7 -18 Q-14 -13 -21 -10 Q-22 3 -29 17Z', hair)
  paint(ctx, 'M-33 -12 Q-29 -34 -8 -36 Q1 -37 5 -31 Q-8 -25 -18 -20 Q-24 -16 -27 -5Z', honey, null)
  paint(ctx, 'M11 -33 Q26 -32 29 -17 Q31 -11 29 -6 Q27 -18 18 -24Z', '#c29068', null)
  glasses(ctx, outfit.frames)
  hat(ctx, outfit.hat)
  ctx.restore()
}

const bags = {
  flower: ['#ffefbd', '#cd8462'],
  moon: ['#443c7d', '#9186ce'],
  heart: ['#ff9fb2', '#b44965'],
}

function shopper(ctx, id, motion) {
  if (!bags[id]) return
  const [fabric, seam] = bags[id]
  ctx.save()
  ctx.translate(31, -22)
  ctx.rotate(-.2 + motion * .05)
  paint(ctx, 'M5 23 Q-9 -16 16 0 Q24 6 24 22', null, ink, 5)
  paint(ctx, 'M5 23 Q-9 -16 16 0 Q24 6 24 22', null, seam, 2.6)
  ctx.translate(15, 37)
  paint(ctx, 'M-18 -16 Q0 -13 18 -16 L16 15 Q1 20 -15 16Z', fabric)
  paint(ctx, 'M-16 -12 Q0 -9 16 -12 M-13 13 Q-1 16 14 12', null, seam, 1.3)
  if (id === 'flower') {
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3)
      oval(ctx, 0, 6, 3.5, 5, '#e37158')
    }
    oval(ctx, 0, 0, 4, 4, '#ffde6a')
  } else if (id === 'heart') {
    paint(ctx, 'M0 10 C-22 -4 -5 -13 0 -5 C7 -14 21 -3 0 10Z', '#be2c5e', null)
    paint(ctx, 'M-7 -3 Q-6 -6 -4 -5', null, '#ffe1ed', 1.8)
  } else {
    paint(ctx, 'M2 -9 C-16 -9 -10 16 6 8 L11 3 Q-5 8 2 -9Z M7 -9 L8 -6 L11 -5 L8 -4 L7 0 L6 -4 L3 -5 L6 -6Z', '#ffe794', null)
  }
  ctx.restore()
}

function seated(ctx) {
  paint(ctx, 'M-19 -5 Q0 -2 19 -5 L28 2 L19 16 Q0 26 -19 16 L-28 2Z', '#434c37')
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    paint(ctx, 'M9 0 Q23 -9 33 -3 L27 15 Q17 18 4 16Z', '#586148')
    paint(ctx, 'M25 -2 Q27 7 22 13', null, '#74835e', 1.3)
    ctx.restore()
  }
  // Дальня та ближня гомілки перекриваються в центрі.
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    paint(ctx, 'M27 -2 C41 -9 47 8 34 13 Q13 23 -19 26 Q-32 27 -36 21 Q-38 15 -33 15 Q-26 19 -20 17 Q9 12 20 5 Q23 -1 27 -2Z', side === 1 ? skin : '#edb598')
    paint(ctx, 'M31 13 Q-9 25 -23 23 Q-29 23 -32 21 Q-30 25 -19 25 Q10 22 31 13Z', '#e79e87', null)
    paint(ctx, 'M-36 19 L-33 20 M-35 21 L-32 22 M-22 19 Q-23 20 -22 21', null, '#c48671', .8)
    paint(ctx, 'M36 2 Q32 -2 28 1', null, '#ffdebf', 2)
    ctx.restore()
  }
  paint(ctx, 'M-14 -40 Q-23 -38 -27 -27 L-20 -16 L-16 -18 L-18 3 Q0 12 17 4 L15 -18 L22 -17 L28 -29 Q23 -39 12 -40Z', '#292a39')
}

const books = {
  rose: ['#c04269', '#7a2446', '#ffe19f'],
  forest: ['#287865', '#135547', '#e2f9a0'],
  stars: ['#57469a', '#30285b', '#fff1a8'],
  ocean: ['#268bbb', '#234c8b', '#a3fff5'],
}

function book(ctx, id) {
  const [cover, binding, gold] = books[id] || books.rose
  paint(ctx, 'M-25 -21 Q-13 -25 0 -17 Q12 -25 25 -21 L26 -14 L1 -8 L-26 -13Z', '#fff5d5')
  paint(ctx, 'M-24 -19 Q-13 -21 0 -15 Q12 -21 24 -19', null, '#dfbb9c', .9)
  paint(ctx, 'M-27 -19 Q-14 -20 0 -14 Q14 -20 27 -19 L25 5 Q14 4 0 10 Q-14 4 -25 5Z', cover)
  paint(ctx, 'M-2 -14 L-2 9 Q0 11 2 9 L2 -14Z', binding, ink, .75)
  paint(ctx, 'M-5 -12 Q-15 -16 -24 -16 L-22 2 Q-14 2 -5 6Z M5 -12 Q16 -16 24 -16 L22 2 Q14 2 5 6Z', null, gold, .75)
  paint(ctx, 'M-2 -11 H2 M-2 -8 H2 M-2 4 H2 M-2 7 H2 M-17 -10 L-9 -8 M-16 -7 L-10 -5.5', null, gold, 1)
  paint(ctx, 'M8 6 L12 5 L12 16 L10 14 L8 17Z', gold, ink, .8)
  if (id === 'forest') {
    paint(ctx, 'M14 -12 L8 -5 L11 -5 L7 1 L12 0 L12 2 L14 2 L14 -1 L19 -2 L16 -6 L19 -7Z', gold, null)
  } else if (id === 'stars') {
    paint(ctx, 'M14 -12 L15 -7 L20 -6 L15 -4 L13 1 L12 -4 L8 -5 L12 -7Z M9 -11 l1 -1 1 1 -1 1Z M17 0 l1 -1 1 1 -1 1Z', gold, null)
  } else if (id === 'ocean') {
    paint(ctx, 'M7 -3 Q11 -13 18 -10 Q14 -8 15 -6 Q17 -3 20 -6 Q17 2 12 -4 Q10 -6 7 -3Z', gold, null)
    paint(ctx, 'M8 0 Q11 -3 13 -1 Q15 1 19 -2', null, gold, .8)
  } else {
    paint(ctx, 'M10 -10 Q9 -7 13 -6 Q18 -6 17 -12 Q13 -9 10 -10Z M13 -4 Q16 -7 19 -6 Q17 -3 13 -3 Q10 -2 8 -5 Q11 -6 13 -4', gold, null)
    paint(ctx, 'M14 -7 Q12 -4 13 1', null, gold, 1)
  }
}

function reading(ctx, id, motion) {
  ctx.translate(0, motion * .65)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    paint(ctx, 'M21 -23 Q28 -28 31 -14 Q35 2 26 1 L20 -3 Q25 -10 21 -23Z', shade)
    paint(ctx, 'M15 -25 L19 -14 L30 -18 Q28 -25 23 -29', '#363849')
    ctx.restore()
  }
  book(ctx, id)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    paint(ctx, 'M31 -8 C29 -12 26 -12 23 -10 L20 -7 Q18 -1 26 0 Q30 0 31 -4', skin)
    paint(ctx, 'M20 -6 L24 -7 M21 -3 L25 -4', null, '#bb7d6b', .9)
    ctx.restore()
  }
}

export function drawRuska(canvas, outfit = {}, seconds = 0, reducedMotion = false) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const width = Math.round(canvas.clientWidth * dpr)
  const height = Math.round(canvas.clientHeight * dpr)
  if (!width || !height) return
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const ctx = canvas.getContext('2d')
  const t = reducedMotion ? 0 : seconds
  const motion = Math.sin(t * 1.8)
  const scale = Math.min(width / 150, height / 184)
  ctx.clearRect(0, 0, width, height)
  ctx.save()
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.translate(width / 2, height / 2)
  ctx.scale(scale, scale)
  ctx.translate(0, 32)
  oval(ctx, 0, 48, 46 + motion * 3, 5.5, '#100d2155')
  ctx.translate(bags[outfit.bag] ? -10 : 0, 4.5 * motion)
  shopper(ctx, outfit.bag, Math.sin(t * 1.8 - .6))
  seated(ctx)
  face(ctx, outfit, motion, t)
  reading(ctx, outfit.reading, motion)
  ctx.restore()
}
