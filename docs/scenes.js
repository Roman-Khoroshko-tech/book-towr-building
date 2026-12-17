import {rules} from './config.js'

const tau = Math.PI * 2

export function gradient(ctx, y, height, ...colors) {
  const brush = ctx.createLinearGradient(0, y, 0, y + height)
  colors.forEach((color, i) => brush.addColorStop(i / (colors.length - 1), color))
  return brush
}

export function box(ctx, x, y, w, h, color, r = 0) {
  ctx.fillStyle = color
  if (!r) return ctx.fillRect(x, y, w, h)
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

export function oval(ctx, x, y, w, h, color, rotation = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, rotation, 0, tau)
  ctx.fill()
}

export function path(ctx, color, points, thickness = 0) {
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  if (thickness) {
    ctx.strokeStyle = color
    ctx.lineWidth = thickness
    ctx.stroke()
  } else {
    ctx.fillStyle = color
    ctx.fill()
  }
}

export function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(1, color.slice(0, 7) + '00')
  box(ctx, x - radius, y - radius, radius * 2, radius * 2, light)
}

export function sparkle(ctx, x, y, r, color) {
  const d = r * .21
  path(ctx, color, [x, y-r, x+d, y-d, x+r*.77, y, x+d, y+d, x, y+r, x-d, y+d, x-r*.77, y, x-d, y-d])
}

function randomSource(seed) {
  let n = seed
  return () => ((n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296)
}

const bindings = ['#98463e', '#566454', '#d3965d', '#784037', '#354556', '#597479', '#b0604a']
function shelf(ctx, x, y, width, rand) {
  box(ctx, x, y, width, 98, gradient(ctx, y, 98, '#291c32', '#643f3c'))
  let dx = x + 8
  while (dx < x + width - 22) {
    const w = 7 + rand() * 15
    const h = 51 + rand() * 36
    const color = bindings[Math.floor(rand() * bindings.length)]
    ctx.save()
    ctx.translate(dx, y + 88)
    if (rand() < .12 && dx < x + width - 45) {
      ctx.rotate(.24)
      dx += 14
    }
    box(ctx, 0, -h, w, h, color, 2)
    box(ctx, 1, -h, w*.24, h, '#fff9ca27', 2)
    box(ctx, w*.7, -h, w*.3, h, '#20172e35', 2)
    for (const py of [-h+4, -h+9, -8]) box(ctx, 1, py, w-2, 1.5, '#ffc07795')
    if (w > 13) box(ctx, 3, -h+18, w-6, h*.35, '#43243888', 1)
    ctx.restore()
    dx += w + 1
  }
  box(ctx, x, y, width, 51, gradient(ctx, y, 51, '#291a32b0', '#341d2500'))
  box(ctx, x, y+87, width, 12, gradient(ctx, y+87, 12, '#ebac62', '#8c4841', '#432439'))
}

function vine(ctx, x, y, length, rand) {
  let px = x
  for (let i = 0; i < length; i++) {
    const nx = x + 14 * Math.sin(i * .42)
    path(ctx, '#3a4241', [px, y, nx, y+13], 2)
    const sign = i % 2 ? 1 : -1
    const r = rand()*9+8
    const color = ['#35615b', '#477965', '#81a363', '#456968'][Math.floor(rand()*4)]
    oval(ctx, px+sign*r*.5, y+r*.65, r*.56, r, color, -sign*.65)
    oval(ctx, px+sign*r*.65, y+r*.46, 1, r*.75, '#ffd97658', -sign*.65)
    px = nx
    y += 13
  }
}

function lamp(ctx, x, y, s) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  box(ctx, -1.5, -1200, 3, 1200, '#382535')
  glow(ctx, 0, 10, 94, '#ffbc52ce')
  oval(ctx, 0, 14, 16, 24, '#642f2e')
  oval(ctx, 0, 14, 13, 21, gradient(ctx, -7, 42, '#ffae3d', '#fffcc9', '#ffbc38'))
  path(ctx, '#724035', [-22, 2, -12, -6, -5, -19, 5, -19, 12, -6, 22, 2])
  path(ctx, '#fbd375', [-20, 2, -8, -4, -5, -17], 2)
  box(ctx, -7, 32, 14, 5, '#764135', 2)
  glow(ctx, 0, 11, 31, '#fff699b0')
  ctx.restore()
}

function candles(ctx, x) {
  ctx.save()
  ctx.translate(x, 695)
  oval(ctx, 0, 0, 33, 7, '#401d2b')
  oval(ctx, 0,-3,31,6,'#bb6a3c')
  oval(ctx, 0,-5,24,4,'#e4a453')
  for (const [dx,h] of [[-12,62],[10,43]]) {
    box(ctx,dx-9,-h,18,h-5,gradient(ctx,-h,h,'#ffe1a3','#f9b06d','#9e4939'),3)
    oval(ctx,dx,-h,8,3,'#fff7cb')
    box(ctx,dx-6,-h,3,14,'#fff4be',2)
    box(ctx,dx,-h-8,1.5,8,'#553134')
    glow(ctx,dx,-h-16,64,'#ff9b3bb8')
    oval(ctx,dx,-h-16,5,13,'#ffdf69',.08)
    oval(ctx,dx,-h-14,3,9,'#fffade')
  }
  ctx.restore()
}

function room(ctx, half, rand) {
  const edge = Math.min(290, half * .72)
  // Вікно з високим склепінням і далекими пагорбами.
  box(ctx, -half, -80, half*2, 980, gradient(ctx, -70, 950, '#533141', '#be7050', '#5f2e39'))
  for (const [inset, color] of [[-15, '#432338'], [-9, '#f1a956'], [-6, '#974f38'], [0, '#ffd688']]) {
    const r = edge - inset
    box(ctx, -r, 84+inset, 2*r, 601-inset, color, [r, r, 0, 0])
  }
  ctx.save()
  ctx.clip()
  box(ctx, -edge, 84, 2*edge, 601, gradient(ctx, 84, 600, '#7ca4b8', '#ffcf9b', '#fff1bc', '#f9af79'))
  oval(ctx, edge*.54, 382, 49, 49, '#fffcd8')
  for (let i = 0; i < 66; i++) {
    const x = (rand()*2-1)*edge
    oval(ctx, x, 292 + Math.sin(x*.016)*24 + rand()*81, rand()*58, rand()*12, '#ffeed02b')
  }
  for (let i = 0; i < 3; i++) {
    for (let x = -edge; x < edge + 56; x += 28) {
      const y = 510+i*61+Math.sin(.019*x+i*3)*18 + rand()*18
      oval(ctx, x, y, 52, 79, ['#dc9c83', '#ad7977', '#73586a'][i])
    }
    if (i === 0) {
      for (let x=-edge; x<edge; x+=32) {
        turret(ctx,x,522+rand()*36,34,rand,'#cb8174','#ac6472')
      }
    }
  }
  for (let x = -edge; x < edge; x+=11) {
    const h = 22+rand()*46
    oval(ctx, x, 630, 12, h, '#5b5362')
  }
  for (const sign of [-1, 1]) {
    const x = sign * edge * .69
    path(ctx, '#ac6043', [0, 90+edge, x, 82+edge*.24], 7)
    box(ctx, x-6, 97+edge, 12, 591, '#9f553c')
    box(ctx, x-4, 97+edge, 3, 591, '#f5b66a')
  }
  box(ctx, -edge, 85+edge, edge*2, 12, '#a6553a')
  box(ctx, -edge, 94+edge, edge*2, 3, '#f4b461')
  box(ctx, -edge, 535, edge*2, 6, '#ae6546')
  glow(ctx, edge*.54, 383, 230, '#fff9c6')
  ctx.restore()
  box(ctx, -edge-15, 658, edge*2 + 30, 45, gradient(ctx, 658, 45, '#ffd17e', '#af5d42', '#552539'))
  for (const sign of [-1, 1]) {
    ctx.save()
    ctx.scale(sign, 1)
    for (let x = edge+14; x < half; x+=222) {
      for (let i = -1; i < 10; i++) shelf(ctx, x, 98*i, 220, rand)
      box(ctx, x-10, -80, 14, 980, '#703940')
      box(ctx, x-10, -80, 3, 980, '#da814e')
      vine(ctx, x-6, -30, 10+rand()*14, rand)
      vine(ctx, x+22, -30, 8+rand()*9, rand)
      lamp(ctx, x+51, 160+rand()*70, .96)
    }
    lamp(ctx, edge*.81, sign>0 ? 165 : 211, .74)
    vine(ctx, edge*.72, -27, sign>0 ? 13 : 10, rand)
    const starX = edge*.51
    const starY = sign>0 ? 174 : 129
    box(ctx, starX, -50, 1, starY+50, '#7b3f31')
    glow(ctx,starX,starY,31,'#ffdf83c9')
    sparkle(ctx,starX,starY,18,'#c56a25')
    sparkle(ctx,starX,starY,14,'#fff3a8')
    ctx.restore()
  }
  path(ctx, '#fff8c42b', [edge*.9, 219, edge*.94, 455, -edge*1.4, 812, -edge*1.6, 638])
  path(ctx, '#fff8c41f', [edge*.93, 178, edge*.91, 196, -edge*1.6, 612, -edge*1.6, 549])
  candles(ctx, -edge*.86)
  vine(ctx,edge*.85,675,12,rand)
  vine(ctx,edge*.97,675,7,rand)
  box(ctx, -half, 546, half*2, 340, gradient(ctx, 546, 340, '#191a3100', '#221a32c7'))
  // Карниз під балконом бібліотеки. На ньому закріплено підвіси вікна.
  box(ctx,-half,0,half*2,67,gradient(ctx,0,67,'#241427dc','#24142700'))
  box(ctx,-half,0,half*2,13,gradient(ctx,0,13,'#502639','#ad6641','#552437'))
  for (const sign of [-1,1]) vine(ctx,sign*edge,9,6,rand)
}

function library(ctx, half, rand) {
  // Вихід з бібліотеки на дах. За балюстрадою видно покрівлі міста.
  box(ctx,-half,0,half*2,85,gradient(ctx,0,85,'#44233f','#331d34'))
  ctx.save()
  ctx.beginPath()
  ctx.rect(-half,68,half*2,800)
  ctx.clip()
  box(ctx,-half,68,half*2,800,gradient(ctx,0,800,'#302241','#956050','#452738'))
  for (let x=-half; x<half; x+=175) {
    for (let y=-40; y<860; y+=98) shelf(ctx,x,y,175,rand)
    box(ctx,x,-50,8,920,'#51293a')
    box(ctx,x,-50,2,920,'#dd8c55')
  }
  const r = Math.min(half*.51,220)
  for (const [off,color] of [[26,'#341f35'],[21,'#ce8750'],[18,'#7e433c'],[8,'#fab565'],[5,'#502738']]) {
    box(ctx,-r-off,114-off,(r+off)*2,599+off,color,[r+off,r+off,0,0])
  }
  ctx.save()
  ctx.clip()
  box(ctx,-r,114,r*2,600,gradient(ctx,114,600,'#233553','#3c8f9d','#ffd896'))
  for (let i=0; i<200; i++) sparkle(ctx,(rand()*2-1)*r,100+rand()*580,rand()*3+1,'#fff7b6a5')
  for (let i=-2; i<=2; i++) box(ctx,i*r*.4,114,3,600,'#273046')
  for (let i=0; i<5; i++) box(ctx,-r,170+i*105,r*2,3,'#273046')
  ctx.restore()
  for (const sign of [-1,1]) {
    vine(ctx,(r+36)*sign,60,11+rand()*10,rand)
    lamp(ctx,(r+39)*sign,320+sign*58,.88)
    for (let x=r+187; x<half; x+=175) lamp(ctx,x*sign,200+rand()*200,1.7)
  }
  // Астролябія з кільцями й маленькими планетами.
  const center = 390
  box(ctx,-2,-50,4,center+50,'#4b2e36')
  for (let i=0;i<3;i++) {
    ctx.beginPath()
    ctx.ellipse(0,center,r*.89,r*.37,Math.PI*i/3,0,tau)
    ctx.strokeStyle = '#94532c'
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.strokeStyle = '#edb562'
    ctx.lineWidth = 3
    ctx.stroke()
    const x = r*.89*Math.cos(Math.PI*i/3)
    const y = r*.89*Math.sin(Math.PI*i/3)
    oval(ctx,x,center+y,11,11,'#ac502c')
    oval(ctx,x-2,center+y-2,8,8,'#f8b250')
  }
  glow(ctx,0,center,r*1.8,'#fff299a8')
  oval(ctx,0,center,r*.23,r*.23,'#ffe485')
  sparkle(ctx,0,center,r*.35,'#fff6c3')
  box(ctx,-half,430,half*2,450,gradient(ctx,430,450,'#211b3400','#211b34cc'))
  ctx.restore()
  for (const y of [66,766]) {
    box(ctx,-half,y-46,half*2,46,'#19183061')
    for (let x=-half; x<half; x+=20) box(ctx,x,y-45,5,56,'#522d32')
    box(ctx,-half,y-48,half*2,8,'#94523a')
    box(ctx,-half,y-48,half*2,2,'#f9bc72')
    box(ctx,-half,y,half*2,34,gradient(ctx,y,34,'#f9bc72','#773b3a','#4c2940','#502639'))
  }
  for (let x=r+44; x<half; x+=350) {
    for (const sign of [-1,1]) vine(ctx,sign*x,20,7+rand()*4,rand)
  }
}

function clouds(ctx, half, y, rand, shadow, light) {
  // Спільний силует для сусідніх клубів, світло зверху плавно згасає.
  ctx.beginPath()
  for (let x=-half; x<half+80; x+=37) {
    const top = y + 39*Math.sin(x*.015) + rand()*28
    const radius = rand()*39+27
    ctx.roundRect(x-radius,top-radius,radius*2,960-top,[radius,radius,0,0])
  }
  ctx.fillStyle = gradient(ctx,y-90,115,light,shadow)
  ctx.fill()
}

function turret(ctx, x, y, w, rand, color, roof) {
  const spire = w*(1+rand()*1.4)
  box(ctx,x-w/2,y,w,w*5,color)
  box(ctx,x+w*.11,y,w*.39,w*5,'#45366449')
  for (let row=1; row<=4; row++) {
    box(ctx,x-w/2,y+row*w*.9,w,2,'#61294630')
    for (let i=0; i<3; i++) {
      box(ctx,x+w*(i*.28-.34),y+row*w*.9-w*.58,w*.13,w*.3,rand()>.5?'#fff7b490':'#4e375c7f',w*.065)
    }
  }
  path(ctx,roof,[x-w*.65,y+2,x,y-spire,x+w*.65,y+2])
  path(ctx,'#fff1cd49',[x-w*.65,y+2,x,y-spire,x-w*.13,y+2])
  path(ctx,'#704364',[x,y-spire,x,y-spire-18],1.5)
  path(ctx,'#c7424e',[x,y-spire-18,x+w*.56,y-spire-13,x,y-spire-8])
  oval(ctx,x,y-spire,3,3,'#f9b057')
}

function city(ctx, half, rand) {
  box(ctx,-half,0,half*2,800,gradient(ctx,0,800,'#a794cb','#eb8380','#ffe8ad','#e8986c'))
  oval(ctx,half*.38,357,74,74,'#fff6c8')
  glow(ctx,half*.38,357,224,'#fff2b5db')
  clouds(ctx,half,470,rand,'#f2aa92','#ffdf9f')
  for (let x=-half; x<half+80; x+=42) {
    turret(ctx,x,522+rand()*76,44,rand,'#cf8390','#9b6483')
  }
  for (const sign of [-1,1]) {
    const x = Math.min(half*.68,270)*sign
    turret(ctx,x,440+sign*74,65,rand,'#eba574','#724577')
    turret(ctx,x-sign*40,498+sign*72,43,rand,'#f0a666','#bb4f56')
  }
  box(ctx,-half,310,half*2,500,gradient(ctx,310,500,'#ffbd8500','#ffa567db'))
  for (let x=-half; x<half+100; x+=75) {
    turret(ctx,x,640+rand()*95,84,rand,'#98556a','#553969')
  }
  for (let i=0; i<11; i++) {
    const x = (rand()*2-1)*half
    const y = 200+rand()*170
    path(ctx,'#61466c',[x-8,y-3,x-3,y-2,x,y+2,x+3,y-2,x+8,y-3],1.5)
  }
  box(ctx,-half,580,half*2,300,gradient(ctx,580,300,'#36204800','#362048e0'))
  box(ctx,-half,725,half*2,75,gradient(ctx,725,75,'#44233f00','#44233f'))
}

function islands(ctx, half, rand) {
  box(ctx,-half,-60,half*2,935,gradient(ctx,0,800,'#36559e','#58bad3','#fbe8cc','#b4a5d4'))
  const stars = randomSource(44)
  for (let i=0;i<half*.32;i++) {
    const x = (stars()*2-1)*half
    const y = 7+stars()*215
    sparkle(ctx,x,y,(1-y/230)*5,'#fff8c09c')
  }
  glow(ctx,-66,373,310,'#ffefd5ac')
  clouds(ctx,half,470,rand,'#c2d8e9','#fff9db')
  for (const sign of [-1,1]) {
    for (let x=Math.min(half*.67,250); x<half+80; x+=320) {
      ctx.save()
      ctx.translate(x*sign,418+sign*73+rand()*41)
      const scale = .87+rand()*.31
      ctx.scale(scale,scale)
      path(ctx,'#625173',[-62,0,62,0,24,72,10,64,-9,119,-40,49,-51,53])
      path(ctx,'#967188',[-39,0,-7,99,19,0])
      path(ctx,'#c99891',[-62,0,-51,53,-48,22,-30,43,-35,0])
      ctx.save()
      ctx.beginPath()
      ctx.rect(-80,-300,160,300)
      ctx.clip()
      turret(ctx,-6,-57,32,rand,'#ffce98','#7e487a')
      turret(ctx,20,-34,25,rand,'#ffbd7e','#a4455f')
      ctx.restore()
      for (let i=0;i<10;i++) {
        oval(ctx,rand()*100-50,-8,12,8+rand()*12,'#428786')
      }
      oval(ctx,0,0,63,9,'#7eb070')
      oval(ctx,0,-3,63,6,'#bdd677')
      vine(ctx,-40,0,5,rand)
      vine(ctx,44,0,3,rand)
      ctx.restore()
    }
  }
  clouds(ctx,half,672,rand,'#a794cb','#fff8de')
  clouds(ctx,half,745,rand,'#a794cb','#ffd3cb')
}

function night(ctx, half, rand, index) {
  // Над місяцем небо триває й після останньої позначки висоти.
  box(ctx,-half,0,half*2,800,gradient(ctx,0,800,'#151733','#302456','#493e8a',index===4 ? '#36559e' : '#151733'))
  for (let i=0; i<38; i++) {
    const x = (rand()*2-1)*half
    glow(ctx,x,391-110*Math.sin(x*.003)+rand()*105,rand()*160+74,i%2?'#fbaaff27':'#6bffff27')
  }
  for (let i=0;i<half*1.8;i++) {
    const x = (rand()*2-1)*half
    const y = 16+rand()*768
    if (i%19 === 0) {
      glow(ctx,x,y,20,'#ffdc9986')
      sparkle(ctx,x,y,rand()*8+4,'#ffe4ac')
    } else oval(ctx,x,y,rand()*1.5,rand()*1.5,'#fffbd7dc')
  }
  if (index !== 4) return
  const x = -Math.min(half*.49,260)
  glow(ctx,x,317,193,'#ffefaf85')
  ctx.save()
  ctx.translate(x,317)
  ctx.beginPath()
  ctx.arc(0,0,58,.12,Math.PI*1.48)
  ctx.arc(29,-27,44,Math.PI*1.25,.86,true)
  ctx.fillStyle = '#ffe8a4'
  ctx.fill()
  sparkle(ctx,25,-22,13,'#ffefa7')
  ctx.restore()
}

const scenes = [room, library, city, islands, night]

// Висота у частках екрана. На порозі нова місцевість займає верхню
// половину кадру. Дробова частина кількості книжок надходить від камери.
export function ascent(books) {
  const starts = rules.locationStarts
  if (books <= starts[1]) return .5*books/starts[1]
  // Після останньої межі зберігаємо темп підйому попереднього відрізка.
  const lower = Math.min(starts.findLastIndex(n => n <= books), starts.length-2)
  const span = starts[lower+1]-starts[lower]
  return lower-.5 + (books-starts[lower])/span
}

function paintBand(image, index) {
  const ctx = image.getContext('2d', {alpha:false})
  const s = image.height/800
  ctx.save()
  ctx.translate(image.width/2,0)
  ctx.scale(s, s)
  const half = image.width/s/2 + 2
  const paint = scenes[index] ?? night
  paint(ctx, half, randomSource(123+index), index)
  const shade = ctx.createLinearGradient(-half,0,half,0)
  shade.addColorStop(0,'#1b0f2fa6')
  shade.addColorStop(.24,'#1b0f2f00')
  shade.addColorStop(.76,'#1b0f2f00')
  shade.addColorStop(1,'#1b0f2fa6')
  box(ctx,-half,-70,half*2,980,shade)
  ctx.restore()
}

// Два полотна чергуються. Коли нижня частина зникає з екрана,
// повторно використовуємо її буфер для дальшого підйому.
export function createScenery(width, height) {
  const bands = Array.from({length:2}, () => {
    const image = document.createElement('canvas')
    image.width = Math.ceil(width*1.08)
    image.height = height
    return {image, index:-1}
  })
  let shade
  return (ctx, books, drift) => {
    const lift = Math.round(ascent(books)*height)
    const lower = Math.floor(lift/height)
    const left = Math.round((width-bands[0].image.width)/2 - drift)
    for (let index=lower; index<=lower+1; index++) {
      const band = bands[index%2]
      if (band.index !== index) {
        paintBand(band.image, index)
        band.index = index
      }
      ctx.drawImage(band.image, left, lift-index*height)
    }
    shade ??= gradient(ctx,0,height*.25,'#21172dcc','#21172d00')
    box(ctx,0,0,width,height*.25,shade)
  }
}
