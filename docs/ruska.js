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
    paint(ctx, 'M-35 -16 Q-37 -48 -4 -50 Q29 -50 34 -18 Q1 -29 -35 -16Z', '#2154e3')
    paint(ctx, 'M-33 -21 Q-32 -44 -10 -47 Q-20 -39 -21 -22Z', '#538aff', null)
    paint(ctx, 'M1 -49 Q21 -46 20 -23 L33 -19 Q29 -46 1 -49', '#1239ad', null)
    paint(ctx, 'M-4 -49 Q15 -46 18 -24 M-5 -49 Q-18 -43 -21 -21 M-4 -49 L-2 -24', null, '#183ea9', .8)
    for (const x of [-24, 21]) {
      oval(ctx, x, -35, 1.2, 1.4, '#6ca9f8')
      oval(ctx, x, -35.4, 1, 1.1, '#0d3186')
    }
    oval(ctx, -4, -50, 4.4, 2.1, ink)
    oval(ctx, -4, -50.5, 3.1, 1.3, '#94c3ff')
    paint(ctx, 'M-36 -16 Q-4 -32 34 -19 Q37 -12 29 -12 Q14 -20 -16 -13 Q-46 -6 -36 -16Z', '#123390')
    paint(ctx, 'M-36 -16 Q-7 -32 34 -19 Q34 -17 30 -16 Q9 -24 -25 -14 Q-36 -10 -36 -16Z', '#3267fb', null)
    paint(ctx, 'M-32 -15 Q-5 -28 31 -18', null, '#73a9ff', .8)
    ctx.save()
    ctx.font = 'bold 7px Georgia,serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fffdf0'
    ctx.fillText('I HATE', -1.5, -35)
    ctx.fillText('READING', -1.5, -28, 32)
    ctx.restore()
  } else if (id === 'beret') {
    paint(ctx, 'M6 -47 Q7 -54 10 -54 Q14 -54 11 -47Z', '#b5365a')
    paint(ctx, 'M-34 -19 C-54 -34 -21 -51 13 -49 C42 -46 41 -28 29 -24 Q5 -34 -34 -19Z', '#cb3c60')
    paint(ctx, 'M-36 -30 Q-28 -47 11 -46 Q-21 -43 -36 -30', '#ff8c9b', null)
    paint(ctx, 'M-34 -22 Q-9 -39 30 -26 L32 -20 Q0 -29 -33 -16Z', '#952947')
    oval(ctx, 22, -30, 4, 4, '#ffdc7d')
    oval(ctx, 22, -30, 2.4, 2.4, '#fff3c1')
  } else if (id === 'beanie') {
    paint(ctx, 'M-36 -17 C-40 -41 -21 -58 -2 -56 C21 -55 37 -44 35 -18Z', '#c5b8a8')
    paint(ctx, 'M-33 -30 Q-30 -46 -13 -51 Q-24 -44 -25 -31Z M-19 -34 Q-16 -51 -4 -54 Q-11 -49 -12 -35Z', '#eee4d6', null)
    paint(ctx, 'M-30 -26 Q-28 -46 -12 -53 M-21 -29 Q-18 -47 -6 -54 M-11 -32 Q-9 -50 -2 -55 M0 -32 L1 -54 M10 -31 Q10 -47 6 -54 M20 -29 Q19 -47 11 -52 M30 -30 Q28 -43 20 -48', null, '#a09081', 1.6)
    paint(ctx, 'M-34 -13 Q-40 -13 -37 -29 Q-3 -44 36 -30 Q40 -13 34 -14 Q0 -25 -34 -13Z', '#e1d6c7')
    for (let x = -33; x <= 33; x += 5.5) {
      ctx.save()
      ctx.translate(x, -28 + x*x/205)
      ctx.rotate(-x/200)
      paint(ctx, 'M0 -6 L0 6', null, '#b1a292', 2.5)
      paint(ctx, 'M2 -6 L2 6', null, '#fff5e9', 1.5)
      ctx.restore()
    }
    paint(ctx, 'M-7 -34 H7 V-21 H-7Z', '#fff9eb', '#aa988a', .7)
    paint(ctx, 'M-4 -28 H4 M-2 -26 H2', null, '#a08e82', .9)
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
  flower: ['#a1203c', '#731935', '#e85c60'],
  moon: ['#ffefcf', '#b08464', '#fffbed'],
  heart: ['#4b235c', '#2e113c', '#753887'],
}

function arcText(ctx, text, radius, arc, bottom = false) {
  const side = bottom ? 1 : -1
  const step = arc / (text.length - 1)
  ctx.save()
  ctx.rotate(side * arc / 2)
  for (const letter of text) {
    ctx.fillText(letter, 0, side * radius)
    ctx.rotate(-side * step)
  }
  ctx.restore()
}

function shopper(ctx, id, worn = false) {
  const [fabric, seam, light] = bags[id]
  const handles = worn
    ? 'M-12 -15 C-36 -50 -4 -52 7 -15 M-7 -15 C-32 -48 3 -46 12 -16'
    : 'M-12 -15 C-13 -47 7 -52 7 -15 M-7 -15 C-6 -46 14 -47 12 -16'
  paint(ctx, handles, null, ink, 4.6)
  paint(ctx, handles, null, fabric, 3.1)
  paint(ctx, handles, null, light, .7)
  paint(ctx, 'M-21 -19 Q0 -17 21 -19 L19 15 Q18 21 7 21 L-13 20 Q-19 19 -20 12Z', fabric)
  paint(ctx, 'M-18 -13 L-14 13 L-9 18 Q-18 18 -18 10Z M19 -12 Q15 16 10 19 Q16 18 17 15Z', seam, null)
  paint(ctx, 'M-19 -16 Q0 -14 19 -16 M-16 16 Q0 20 16 16', null, light, .8)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fffbec'
  if (id === 'flower') {
    ctx.font = 'bold 4px Arial,sans-serif'
    arcText(ctx, 'КНИЖКОВИЙ', 11.5, 2.42)
    paint(ctx, 'M-13 -4 Q-6 -4 0 1 Q6 -4 13 -4 V6 Q6 5 0 9 Q-6 5 -13 6Z', '#ffbc68', null)
    paint(ctx, 'M-10 -8 Q-5 -8 0 -3 Q5 -8 10 -8 V3 Q5 3 0 7 Q-5 3 -10 3Z', '#fffbec', fabric, .7)
    paint(ctx, 'M0 -4 V7', null, fabric, .8)
    ctx.fillStyle = '#fffbec'
    ctx.font = 'bold 5px Georgia,serif'
    ctx.fillText('КЛУБ', 0, 15)
  } else if (id === 'moon') {
    paint(ctx, 'M-13 -12 H13 V14 H-13Z', '#e12a34', null)
    paint(ctx, 'M8 -5 A10 10 0 1 0 8 7 M-9 1 H4', null, '#fffcf1', 4.2)
    paint(ctx, 'M7 1 Q11 1 14 -3 V7 Q11 3 7 3Z', '#fffcf1', null)
  } else {
    ctx.font = 'bold 3.85px Arial,sans-serif'
    arcText(ctx, 'ЧИТАЮ ЗАРАДИ', 11, 2.56)
    arcText(ctx, 'СЮЖЕТУ РОЗПУСТИ', 15.7, 2.94, true)
    paint(ctx, 'M-14 1 Q-12 10 -5 13', null, '#ff587a', 1.1)
    paint(ctx, 'M-8 6 Q-8 -9 1 -9 Q8 -9 8 7 Q0 12 -8 6Z', '#443492', null)
    paint(ctx, 'M-6 -5 L0 -2 L7 -6 L5 3 L-1 7 L-7 3Z', '#e33879', null)
    paint(ctx, 'M-7 -6 L0 -3 L7 -7 M0 -2 L-1 6', null, '#ffd7ee', 1.1)
    paint(ctx, 'M-9 4 L-6 -3 L-3 0 L-5 0 L-6 6Z M9 4 L6 -3 L3 0 L5 0 L6 6Z', '#ffe8ff', null)
  }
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
  rose: ['#f2bb4e', '#3b2933', '#bf2542'],
  forest: ['#201a2a', '#a01f38', '#ff384a'],
  stars: ['#191926', '#805028', '#ffcf59'],
  ocean: ['#14363c', '#0a202a', '#9ee7bd'],
}

function book(ctx, id) {
  const [cover, binding, gold] = books[id] || books.rose
  paint(ctx, 'M-25 -21 Q-13 -25 0 -17 Q12 -25 25 -21 L26 -14 L1 -8 L-26 -13Z', '#fff5d5')
  paint(ctx, 'M-24 -19 Q-13 -21 0 -15 Q12 -21 24 -19', null, '#dfbb9c', .9)
  paint(ctx, 'M-27 -19 Q-14 -20 0 -14 Q14 -20 27 -19 L25 5 Q14 4 0 10 Q-14 4 -25 5Z', cover)
  paint(ctx, 'M-2 -14 L-2 9 Q0 11 2 9 L2 -14Z', binding, ink, .75)
  paint(ctx, 'M-2 -11 H2 M-2 -8 H2 M-2 4 H2 M-2 7 H2', null, gold, .8)
  paint(ctx, 'M8 6 L12 5 L12 16 L10 14 L8 17Z', gold, ink, .8)
  if (id === 'forest') {
    // У темряві ліворуч видно тільки посмішку й ніс.
    paint(ctx, 'M-20 -8 Q-13 1 -6 -7 Q-13 5 -20 -8Z', '#fff4e7', null)
    oval(ctx, -13, -8, 2.7, 2.5, gold)
    paint(ctx, 'M13 -2 C9 0 16 3 11 6', null, '#e9c6d2', .7)
    paint(ctx, 'M13 -4 C3 -7 7 -16 13 -16 C21 -16 22 -7 13 -4 L15 -2 L11 -2Z', '#d70d36', null)
    oval(ctx, 12, -10.7, 4.9, 5.1, gold)
    oval(ctx, 10.3, -12.3, 1.4, 2, '#fff7ef', .55)
  } else if (id === 'stars') {
    paint(ctx, 'M-6 -10 Q-18 -11 -21 -17 M-6 -7 Q-17 -8 -22 -13 M-6 -4 Q-17 -5 -22 -9 M-6 -1 Q-14 -2 -21 -5', null, '#e59331', 1.2)
    paint(ctx, 'M13 -14 A8.2 8.2 0 1 0 13.01 -14Z', null, '#e59331', 1.1)
    paint(ctx, 'M6 -15 L13 -8 L17 -16 L17 -10 L15 -7 Q17 -10 19 -8 L22 -7 L19 -6 Q17 -2 13 -2 L7 2 L10 -3 L7 -1 L10 -5 L6 -10 L10 -8Z', gold, null)
    oval(ctx, 17.8, -7.3, .52, .52, '#191926')
    paint(ctx, 'M6 -3 L23 -9 M20 -10 L23 -9 L21 -7', null, '#fff0a2', .9)
  } else if (id === 'ocean') {
    // Перо і силует острова в місячному сяйві.
    paint(ctx, 'M-18 0 Q-22 -11 -7 -14 L-9 -9 L-13 -7 L-10 -7 Q-12 -2 -18 0Z', '#69c49d', null)
    paint(ctx, 'M-20 2 Q-15 -6 -9 -12', null, '#fff2af', .9)
    oval(ctx, 14, -8, 8, 8, '#357c76')
    oval(ctx, 14, -8, 6.7, 6.7, '#fef3bd')
    paint(ctx, 'M4 0 L9 -5 L11 -4 L15 -9 L18 -6 L19 -7 L24 -2 L22 0Z', '#468e7d', null)
    paint(ctx, 'M4 1 L8 -2 L10 -3 L9 -3 L11 -8 L13 -3 L12 -3 L13 -2 L16 -4 L18 -11 L20 -6 L19 -6 L21 -2 L24 0Z', '#091e2b', null)
    paint(ctx, 'M5 1 H21 M11 3 H17 M12 5 H14', null, gold, .8)
    for (const [x,y] of [[-21,-13],[-8,-3],[-16,-15],[6,-10],[22,-14]]) oval(ctx,x,y,.65,.65,'#fff6c2')
  } else {
    // Засушена квітка в рамці й чорнильний дракон.
    paint(ctx, 'M-21 -15 L-6 -12 L-7 4 L-22 1Z', '#fff0be', binding, 1)
    paint(ctx, 'M-13 1 Q-12 -3 -15 -9 M-13 -2 Q-18 -2 -18 -6 Q-14 -6 -13 -2 M-13 -3 Q-12 -7 -9 -7 Q-9 -4 -13 -3', binding, binding, .65)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * .4
      oval(ctx, -15 + 2*Math.cos(a), -9 + 2*Math.sin(a), 2, 1.35, gold, a)
    }
    oval(ctx,-15,-9,1.2,1.2,binding)
    paint(ctx, 'M6 4 C13 5 23 0 17 -5 Q13 -9 16 -11 L22 -10 L21 -13 L18 -14 L20 -17 L15 -15 L11 -16 L12 -12 Q8 -9 13 -5 Q20 1 6 4Z', '#211d29', null)
    paint(ctx, 'M14 -3 Q8 -6 6 0 L5 -13 Q9 -12 11 -7 L8 -9Z M12 -8 L8 -12 L12 -11Z', '#211d29', null)
    oval(ctx, 17.2, -13, .8, .65, '#ffe692')
  }
}

// Предмет крупним планом. Малюнок той самий, що й під час примірки.
export function drawGarment(canvas, kind, id) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (id === 'none') return
  ctx.save()
  ctx.lineJoin = ctx.lineCap = 'round'
  const [width, height, offset] = {
    reading: [60, 44, 3], frames: [67, 34, -4], hat: [85, 52, 34], bag: [48, 70, 10],
  }[kind]
  const scale = Math.min(canvas.width / width, canvas.height / height)
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.scale(scale, scale)
  ctx.translate(0, offset)
  if (kind === 'reading') book(ctx, id)
  if (kind === 'frames') glasses(ctx, id)
  if (kind === 'hat') hat(ctx, id)
  if (kind === 'bag') shopper(ctx, id)
  ctx.restore()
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
  if (bags[outfit.bag]) {
    ctx.save()
    ctx.translate(52, 14)
    ctx.rotate(-.29 + Math.sin(t * 1.8 - .6) * .05)
    shopper(ctx, outfit.bag, true)
    ctx.restore()
  }
  seated(ctx)
  face(ctx, outfit, motion, t)
  reading(ctx, outfit.reading, motion)
  ctx.restore()
}
