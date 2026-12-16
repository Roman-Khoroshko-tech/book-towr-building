import { rules } from './config.js'
import { support } from './engine.js'
import { createScene, box, oval, path, gradient, glow, sparkle } from './scenes.js'

const ink = '#382034'
const gold = '#ffdb80'
const colors = {
  classic: [['#ff805e','#b22d3e','#5e1834'], ['#45bfba','#147074','#153444'],
    ['#fbb955','#cd6c16','#753930'], ['#af83db','#77458d','#402756'], ['#99c164','#367760','#243940']],
  antique: [['#c58252','#71352a','#3c1e26'], ['#966a53','#63382e','#32212d']],
  fantasy: [['#d98cff','#7339bb','#382169'], ['#4adfef','#2260a9','#24316c']],
  noir: [['#8293a2','#343848','#14131f'], ['#776378','#382939','#160f21']],
}

function book(ctx, { w, h, id }, style) {
  const palette = colors[style]
  const [light, middle, dark] = palette[id % palette.length]
  const gilding = style === 'noir' ? '#d9ebf5' : style === 'fantasy' ? '#afffff' : gold
  const left = -w/2
  const spine = left + w*.39
  ctx.save()
  ctx.translate(0, -h/2)
  // Палітурка з округлим корінцем, позолотою та зрізом сторінок праворуч.
  box(ctx, left, -h/2, w, h, ink, 3)
  box(ctx, left+1, 1-h/2, w-2, h-2, gradient(ctx, -h/2, h, middle, light, middle, middle, dark), 2)
  box(ctx, spine, 3-h/2, w/2-spine-2, h-6, gradient(ctx, 3-h/2, h-6, '#bb7a51','#fff2c4','#e2aa73'), 1)
  for (let y = 6-h/2; y < h/2-3; y += 2.6) {
    box(ctx, spine+1, y, w/2-spine-5, .55, '#85421b7a')
  }
  box(ctx, left+2, 2-h/2, w-4, .85, light)
  box(ctx, spine-2, 2-h/2, 3, h-4, dark, 1)
  for (const x of [left+5, left+8, spine-9, spine-6]) {
    box(ctx, x, 2-h/2, 1.4, h-4, gilding)
  }
  for (const y of [4-h/2, h/2-5]) {
    box(ctx, left+10, y, spine-left-21, .7, gilding)
  }
  const x = (left + spine)/2
  if (style === 'antique') {
    oval(ctx, x, 0, 6, 5, gilding)
    oval(ctx, x, 0, 4, 3, dark)
    sparkle(ctx, x, 0, 3, gilding)
    for (const dx of [left, spine-5]) {
      for (const dy of [-h/2, h/2-4]) box(ctx, dx+1, dy+1, 4, 3, '#e69744', .8)
    }
  } else if (style === 'noir') {
    oval(ctx, x, 0, 5, 5, gilding)
    oval(ctx, x+2, -1, 4, 4, middle)
  } else {
    if (style === 'fantasy') glow(ctx, x, 0, 12, '#a2ffffcd')
    sparkle(ctx, x, 0, h*.29, gilding)
    for (const d of [-8,8]) sparkle(ctx, x+d, 0, 2.4, gilding)
  }
  ctx.translate(w*.26, 0)
  path(ctx, '#642639', [-4,-2,4,-2,4,h/2+8,0,h/2+5,-4,h/2+8])
  path(ctx, style === 'fantasy' ? '#68ede1' : '#cd3240', [-3,-2,3,-2,3,h/2+6,0,h/2+3,-3,h/2+6])
  box(ctx, -2, -2, .9, h/2+6, gold)
  ctx.restore()
}

function table(ctx, width, depth) {
  const x = -width/2
  for (const sign of [-1,1]) {
    ctx.save()
    ctx.scale(sign,1)
    const p = width*.31
    box(ctx, p-9, 23, 18, depth, '#36182a')
    box(ctx, p-7, 23, 12, depth, '#763632')
    box(ctx, p-5, 23, 3, depth, '#b26036')
    oval(ctx, p, 40, 13, 13, '#713032')
    oval(ctx, p-4, 36, 4, 5, '#c16a37')
    for (const y of [28,48,53]) box(ctx, p-11, y, 22, 3, '#cf7e39', 1)
    ctx.restore()
  }
  box(ctx, x+7, 8, width-14, 21, ink, 4)
  box(ctx, x+9, 11, width-18, 16, gradient(ctx, 11, 16, '#48232b','#8c392b','#542333'), 4)
  box(ctx, x, 0, width, 13, ink, 3)
  box(ctx, x+1.5, 1, width-3, 10, gradient(ctx, 0, 11, '#fff4b8','#fdc55f','#b65727','#f8a442'), 2)
  for (const sign of [-1,1]) path(ctx, gold, [sign*8,20, sign*16,18,sign*46,20,sign*16,21])
  sparkle(ctx, 0, 20, 6.5, gold)
}

function cord(ctx, x, y, x2, y2, style) {
  const line = [x, y, x2, y2]
  const width = {rope: 4, ribbon: 8, robot: 12, web: 2}[style]
  const hue = {rope: '#edaf5c', ribbon: '#e13254', robot: '#91aabe', web: '#e2fdff'}[style]
  path(ctx, ink, line, width+2)
  path(ctx, hue, line, width)
  path(ctx, '#fff4b8a8', [x-width*.25,y,x2-width*.25,y2], width*.22)
  if (style === 'rope') {
    ctx.setLineDash([2,4])
    path(ctx, '#8e4f2f9e', line, width)
    ctx.setLineDash([])
  }
}

// p = частка часу відриву. Точки захвату розходяться й піднімаються.
function hanger(ctx, style, x, y, anchor, w, p) {
  const robot = style === 'robot'
  const junction = y-29-p*p*(y-anchor+50)
  if (junction < anchor-34) return
  cord(ctx, robot ? x : 0, anchor, x, junction, style)
  ctx.save()
  ctx.translate(x, junction)
  for (const sign of [-1,1]) {
    ctx.save()
    ctx.scale(sign,1)
    const end = w*.32
    if (robot) {
      const span = w/2+3+p*28
      box(ctx, 0, -4, span, 8, ink)
      box(ctx, 0, -2, span, 4, '#92aabd')
      ctx.translate(span,0)
      ctx.rotate(-p*.9)
      box(ctx, -4,-4,8,47,ink,3)
      box(ctx, -2,-2,4,38,'#adbecc',2)
      oval(ctx, 0,0,6,6,ink)
      oval(ctx, 0,0,4,4,'#f5a639')
    } else if (style === 'web') {
      const dx = end+30*p
      for (const f of [.03,.5,1]) cord(ctx, 0,0,f*dx,30,'web')
      for (const f of [.35,.66,.9]) {
        path(ctx,'#e9feff',[0,f*30,dx*f*.25,f*30+3,dx*f*.5,f*30,dx*f*.75,f*30+3,dx*f,f*30],1.3)
      }
    } else if (style === 'ribbon') {
      ctx.rotate(-p*1.45)
      cord(ctx,0,0,end,30,style)
      oval(ctx, 12,-2,14,8,'#8e1740',-.5)
      oval(ctx, 12,-3,13,6,'#fc6062',-.5)
      oval(ctx, 12,-1,10,3,'#b91e43',-.5)
    } else {
      const dx = end+p*9
      const dy = 30-22*p
      cord(ctx, 0,0,dx,dy,style)
      if (p) {
        for (let i = 0; i < 3; i++) path(ctx, '#864722',[dx,dy,dx+i*4,dy+6-i*2],1.5)
      } else box(ctx, dx-4,26,8,5,'#9c502a',1.4)
    }
    ctx.restore()
  }
  oval(ctx,0,0,8,8,ink)
  oval(ctx,0,0,6.5,6.5,'#d98637')
  oval(ctx,-1,-1,4.7,4.7,gold)
  sparkle(ctx,-1,-1,4,'#fff6ca')
  ctx.restore()
}

export function drawPreview(canvas, kind, id) {
  const ctx = canvas.getContext('2d')
  const scale = Math.min(canvas.width/134, canvas.height/(kind === 'book' ? 44 : 82))
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.save()
  ctx.translate(canvas.width/2,canvas.height/2)
  ctx.scale(scale,scale)
  if (kind === 'book') {
    ctx.translate(0,9)
    book(ctx, {w:118,h:26,id:0}, id)
  } else {
    hanger(ctx,id,0,10,-41,92,0)
    ctx.translate(0,30)
    book(ctx, {w:92,h:20,id:1}, 'classic')
  }
  ctx.restore()
}

function feedback(ctx, event, elapsed, style, reduced) {
  const perfect = event.type === 'perfect'
  const loss = event.type === 'slip' || event.type === 'miss'
  const p = elapsed / (loss ? .61 : .82)
  if (p >= 1) return
  ctx.save()
  ctx.globalAlpha = Math.min(1, (1-p)*3)
  if (perfect) glow(ctx, 0, -6, 94, '#fff3ae88')
  if (!loss && !reduced) {
    const tint = { classic: '#fff2ae', antique: '#f7c078', fantasy: '#9cfeff', noir: '#e1eaff' }[style]
    const count = perfect || style === 'fantasy' ? 24 : 10
    for (let i=0; i<count; i++) {
      const x = (i%2 ? 1 : -1)*(20+(i*7%42)+p*48)
      const y = 18 - (i*23%84+64)*p + 70*p*p
      const r = (i%4+2)*(1-p)
      if (style === 'antique') oval(ctx,x,y,r,r,tint)
      else sparkle(ctx,x,y,r*1.7,tint)
    }
  }
  const label = loss ? (event.type === 'slip' ? 'Зісковзнула!' : 'Промах!')
    : perfect ? 'Ідеально!' : '+'+rules.landPoints
  const y = -42 - (reduced ? 0 : p*28)
  ctx.font = 'bold '+(perfect ? 28 : 22)+'px Georgia, serif'
  ctx.lineJoin = 'round'
  ctx.textAlign = 'center'
  ctx.lineWidth = 5
  ctx.strokeStyle = loss ? '#872634' : ink
  ctx.fillStyle = loss ? '#fff4e3' : '#ffed95'
  ctx.strokeText(label,0,y)
  ctx.fillText(label,0,y)
  if (perfect) {
    const detail = '+'+(rules.perfectPoints+event.bonus)+(event.stabilized ? ' · Стійкіше!' : '')
    ctx.font = 'bold 18px system-ui'
    ctx.strokeText(detail,0,y+22)
    ctx.fillText(detail,0,y+22)
  }
  ctx.restore()
}

function moving(ctx, game, styles, anchor, gap, reduced) {
  const active = game.active
  const x = active.x-game.cameraX
  const y = -gap - 22*(x/game.reach)**2
  const falling = game.phase === 'fall'
  hanger(ctx, styles.hanger, x, y-active.h, anchor, active.w, falling ? game.phaseTime/rules.fallTime : 0)
  ctx.save()
  ctx.translate(x, y*(1-game.fallProgress))
  glow(ctx, 0,-12, 96, styles.book === 'fantasy' ? '#8bf7ffa6' : '#fff1bc88')
  book(ctx, active, styles.book)
  if (!falling) {
    ctx.scale(Math.sign(active.vx) || 1,1)
    const arrow = [-13,18,6,18,6,14,15,20,6,26,6,22,-13,22,-10,20,-13,18]
    ctx.lineJoin = 'round'
    path(ctx, ink, arrow, 4)
    path(ctx, gold, arrow)
    if (!reduced) {
      for (let i=0; i<6; i++) {
        const t = (game.time*2+i/6)%1
        sparkle(ctx, -active.w/2-4-t*39, -20+i*3, 4*(1-t), '#fff5b9')
      }
    }
  }
  ctx.restore()
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d',{alpha:false})
  let scene, lastScene, location, changedAt, notice

  function effect(event, game) {
    if (['perfect','land','slip','miss'].includes(event.type)) {
      notice = {event, game, time: game.time}
    }
  }

  function draw(game, styles, reducedMotion) {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 2.5, 2400/Math.max(w,h))
    const width = Math.round(w*ratio)
    const height = Math.round(h*ratio)
    const resized = width !== canvas.width || height !== canvas.height
    if (resized) {
      canvas.width = width
      canvas.height = height
    }
    if (resized || location !== game.location) {
      lastScene = !resized && location+1 === game.location ? scene : null
      location = game.location
      changedAt = game.time
      scene = createScene(width,height,location)
    }

    // Зсув камери лише протягом осідання. До нового ходу вже є точна
    // відповідність між ігровою віссю X та всіма видимими координатами.
    const top = support(game)
    const previous = game.stack.at(-2) ?? game.base
    const t = game.phase === 'settle' ? game.phaseTime/rules.settleTime : 1
    const follow = 1 - t*t*(3-2*t)
    const cx = game.cameraX + ((previous.restX ?? 0)-game.cameraX)*follow
    const cy = top.y + top.h*(1-follow)
    const drift = reducedMotion ? 0 : Math.sin(cx*.006)*width*.031
    const lift = reducedMotion ? 0 : Math.sin(cy*.003)*height*.038
    const left = Math.round((width-scene.width)/2 - drift)
    const y = Math.round((height-scene.height)/2 + lift)
    ctx.resetTransform()
    if (lastScene && !reducedMotion && game.time-changedAt < .65) {
      ctx.drawImage(lastScene, left, y)
      ctx.globalAlpha = (game.time-changedAt)/.65
    } else lastScene = null
    ctx.drawImage(scene, left, y)
    ctx.globalAlpha = 1

    const hud = Math.min(90, h*.25)
    const scale = Math.min(w/400, (h-hud)/320)
    const surface = hud + (h-hud)*.69
    const anchor = -surface/scale - 14
    const gap = (h-hud)*.37/scale
    const depth = (h-surface)/scale
    ctx.translate(width/2, surface*ratio)
    ctx.scale(scale*ratio, scale*ratio)
    if (!reducedMotion) {
      for (let i=0;i<42;i++) {
        const x = (i*.618%1-.5)*w/scale + 14*Math.sin(i+game.time*.45)
        const y = depth - (i*.39+game.time*.036)%1*h/scale
        sparkle(ctx, x, y, 2.5+1.5*Math.sin(game.time*2+i), '#fff6c091')
      }
    }
    if (cy < depth) {
      ctx.save()
      ctx.translate(-cx,cy)
      table(ctx, game.base.w, depth)
      ctx.restore()
    }
    const recent = notice?.game === game ? notice.event : null
    const elapsed = recent ? game.time-notice.time : Infinity
    const start = Math.max(0, game.height - Math.ceil(depth/rules.minHeight) - 2)
    for (let i=start; i<game.height; i++) {
      const b = game.stack[i]
      if (cy-b.y-b.h > depth || Math.abs(b.x-cx) > w/scale/2+b.w/2) continue
      const align = b === top && recent?.offset && !reducedMotion ? recent.offset*follow**2 : 0
      ctx.save()
      ctx.translate(b.x-cx+align,cy-b.y)
      box(ctx,-b.w/2+2,0,b.w-4,4,'#200c2e54',2)
      book(ctx,b,styles.book)
      ctx.restore()
    }
    // Світла кромка показує справжню ширину опори, навіть під час хитання.
    const edge = top.x-cx-top.w/2
    box(ctx,edge,-.7-top.h*follow,top.w,1.6,'#fff4af',.8)
    if (game.phase === 'swing' || game.phase === 'fall') {
      moving(ctx,game,styles,anchor,gap,reducedMotion)
    } else if (game.phase === 'miss') {
      const b = game.active
      ctx.save()
      ctx.translate(b.x-cx, cy-b.y-b.h/2)
      ctx.rotate(b.rotation)
      ctx.translate(0,b.h/2)
      book(ctx,b,styles.book)
      ctx.restore()
    }
    if (elapsed < .82) {
      ctx.translate(top.x-cx, -top.h*follow)
      feedback(ctx,recent,elapsed,styles.book,reducedMotion)
    }
  }
  return {draw, effect}
}
