import { rules } from './config.js'
import { support } from './engine.js'
import { createScenery, box, oval, path, gradient, glow, sparkle } from './scenes.js'
import { tables, particle } from './decor.js'

const ink = '#382034'
const gold = '#ffdb80'
const colors = {
  classic: [['#ff805e','#b22d3e','#5e1834'], ['#45bfba','#147074','#153444'],
    ['#fbb955','#cd6c16','#753930'], ['#af83db','#77458d','#402756'], ['#99c164','#367760','#243940']],
  antique: [['#c58252','#71352a','#3c1e26'], ['#966a53','#63382e','#32212d']],
  fantasy: [['#d98cff','#7339bb','#382169'], ['#4adfef','#2260a9','#24316c']],
  noir: [['#8293a2','#343848','#14131f'], ['#776378','#382939','#160f21']],
}

// Ідентифікатор не змінюється під час польоту, посадки й завалу.
export function bookStyle(selected, id) {
  return (Array.isArray(selected) ? selected[id % selected.length] : selected) || 'classic'
}

function book(ctx, { w, h, id }, selected) {
  const style = bookStyle(selected,id)
  const palette = colors[style]
  const cycle = Array.isArray(selected) ? Math.max(1,selected.length) : 1
  const [light, middle, dark] = palette[Math.floor(id/cycle) % palette.length]
  const gilding = style === 'noir' ? '#d9ebf5' : style === 'fantasy' ? '#afffff' : gold
  const left = -w/2
  const right = w/2
  ctx.save()
  ctx.translate(0, -h/2)
  // Дивимось на зріз спереду. Палітурка виступає з обох боків.
  box(ctx, left, -h/2, w, h, ink, 3)
  box(ctx, left+1, 1-h/2, w-2, h-2, dark, 2)
  const cut = h/2-4
  const paper = style === 'antique' ? ['#98542e','#ffe1a1','#d49b4c']
    : style === 'noir' ? ['#71647e','#fff4e5','#b2a7b9']
    : ['#b8724f','#ffefc0','#fff7d7','#e9ab71']
  box(ctx, left+2.5, -cut, w-5, cut*2, gradient(ctx, -cut, cut*2, ...paper), 1)
  for (let y = 2-cut; y < cut; y += 2.4) {
    box(ctx, left+3, y, w-6, .6, '#80472e83')
  }
  for (const y of [1-h/2, cut]) {
    box(ctx, left+1, y, w-2, 3, gradient(ctx, y, 3, light, middle, dark), 1.5)
    for (const x of [left+5, right-10]) {
      box(ctx, x, y, 5, 2.7, gilding, .6)
    }
  }
  // Закладка виходить між сторінками. Тиснення лишається на її стрічці.
  ctx.translate((id%2 ? -.26 : .26)*w, 0)
  const ribbon = {classic:'#ba2c42', antique:'#723720', fantasy:'#3864bf', noir:'#212031'}[style]
  const end = h/2 + 7
  path(ctx, ink, [-6,-2,6,-2,6,end,0,end-3,-6,end])
  path(ctx, ribbon, [-5,-1,5,-1,5,end-1.5,0,end-4,-5,end-1.5])
  for (const x of [-4,3.3]) box(ctx,x,-1,.7,end-1,gilding)
  if (style === 'antique') {
    path(ctx, gilding, [0,1,3,6,0,11,-3,6])
    path(ctx, dark, [0,4,1,6,0,8,-1,6])
  } else if (style === 'noir') {
    oval(ctx, 0, 6, 3.1, 3.4, gilding)
    oval(ctx, 1.4, 5, 2.5, 2.9, ribbon)
  } else {
    if (style === 'fantasy') glow(ctx, 0, 6, 12, '#61ffffdb')
    sparkle(ctx, 0, 6, 4.3, gilding)
  }
  ctx.restore()
}

function table(ctx, width, depth, style) {
  if (tables[style]) {
    ctx.save()
    ctx.scale(width/136, 1)
    tables[style](ctx,depth)
    ctx.restore()
    return
  }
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
  const scale = Math.min(canvas.width/144, canvas.height/(kind === 'book' ? 44 : 82))
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.save()
  ctx.translate(canvas.width/2,canvas.height/2)
  ctx.scale(scale,scale)
  if (kind === 'book') {
    ctx.translate(0,9)
    book(ctx, {w:118,h:26,id:0}, id)
  } else if (kind === 'table') {
    ctx.translate(0,-32)
    table(ctx,136,64,id)
  } else if (kind === 'effect') {
    glow(ctx,0,0,40,id === 'snow' ? '#62ceff6b' : '#ed7d9866')
    for (const [i,[x,y,r]] of [[0,0,23],[-38,13,12],[39,-11,14],[-30,-21,8],[28,20,8]].entries()) {
      particle(ctx,id,x,y,r,i*.85-.16,i)
    }
  } else {
    hanger(ctx,id,0,10,-41,92,0)
    ctx.translate(0,30)
    book(ctx, {w:92,h:20,id:1}, 'classic')
  }
  ctx.restore()
}

function feedback(ctx, event, elapsed, style, effect, reduced) {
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
      if (style === 'antique' && effect === 'sparkles') oval(ctx,x,y,r,r,tint)
      else particle(ctx,effect,x,y,r*1.9,i+4*p,i,tint)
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
  glow(ctx, 0,-12, 96, bookStyle(styles.book,active.id) === 'fantasy' ? '#8bf7ffa6' : '#fff1bc88')
  book(ctx, active, styles.book)
  if (!falling && !reduced) {
    ctx.scale(Math.sign(active.vx) || 1,1)
    for (let i=0; i<6; i++) {
      const t = (game.time*2+i/6)%1
      sparkle(ctx, -active.w/2-4-t*39, -20+i*3, 4*(1-t), '#fff5b9')
    }
  }
  ctx.restore()
}

// Вісь опори, верхівка вежі й тло разом піднімаються під час осідання.
// Розгойдування належить самій книжці, камера його не компенсує.
export function cameraAt(game) {
  const top = support(game)
  const previous = game.stack.at(-2) ?? game.base
  const t = game.phase === 'settle' ? game.phaseTime/rules.settleTime : 1
  const follow = 1 - t*t*(3-2*t)
  const cx = game.cameraX + ((previous.restX ?? 0)-game.cameraX)*follow
  const cy = top.y + top.h*(1-follow)
  return {cx, cy, follow, books:game.height-follow}
}

// Координати центра книжки в ігровому світі. Вісь Y спрямовано вгору.
export function collapsePose(game, i, reduced) {
  const { index, direction } = game.collapse
  const b = game.stack[i]
  const base = game.stack[index-1] ?? game.base
  const first = game.stack[index]
  const pivot = Math.min(direction*base.x + base.w/2, direction*first.x + first.w/2)
  const p = game.phase === 'over' ? 1 : game.phaseTime/rules.collapseTime
  const top = support(game)
  // Обмежуємо швидкість верхівки, коли точка повороту далеко за екраном.
  const tilt = Math.min(1, 150/(top.y+top.h-first.y))
  const t = reduced ? p : Math.min(1, p*2)
  const angle = (reduced ? .08 : .5)*tilt*t*t
  const cos = Math.cos(angle), sin = Math.sin(angle)
  // Спершу стопка повертається навколо краю опори й починає ковзати.
  const slide = reduced ? 0 : 64
  const dx = direction*b.x - pivot + slide*t**3
  const dy = b.y+b.h/2-first.y
  const x = dx*cos+dy*sin
  const y = dy*cos-dx*sin
  // Після відриву кожна книжка зберігає дотичну швидкість і падає по параболі.
  const flight = reduced ? 0 : p*2-t
  return {
    x: direction*(pivot+x+(tilt*y+3*slide*cos)*flight),
    y: first.y+y-(tilt*x+3*slide*sin)*flight-390*flight**2,
    angle: direction*(angle+(tilt+.32*(i%3))*flight),
    opacity: reduced ? 1-p*p : 1,
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d',{alpha:false})
  let scenery, notice

  function effect(event, game) {
    if (game.collapse) {
      notice = null
      return
    }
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
    if (resized || !scenery) scenery = createScenery(width,height)

    const top = support(game)
    const {cx,cy,follow,books} = cameraAt(game)
    const drift = reducedMotion ? 0 : Math.sin(cx*.006)*width*.031
    ctx.resetTransform()
    scenery(ctx, books, drift)

    const hud = Math.min(90, h*.25)
    const scale = Math.min(w/400, (h-hud)/320)
    const surface = hud + (h-hud)*.69
    const anchor = -surface/scale - 14
    const gap = (h-hud)*.37/scale
    const depth = (h-surface)/scale
    ctx.translate(width/2, surface*ratio)
    ctx.scale(scale*ratio, scale*ratio)
    if (!reducedMotion) {
      const falling = styles.effect && styles.effect !== 'sparkles'
      ctx.save()
      if (falling) ctx.globalAlpha = .65
      for (let i=0;i<(falling ? 22 : 42);i++) {
        const x = (i*.618%1-.5)*w/scale + 14*Math.sin(i+game.time*.45)
        const phase = (i*.39+game.time*(falling ? .055 : .036))%1
        const y = depth - (falling ? 1-phase : phase)*h/scale
        const r = falling ? 4+i%4 : 2.5+1.5*Math.sin(game.time*2+i)
        particle(ctx,styles.effect,x,y,r,i+game.time*.62,i,'#fff6c091')
      }
      ctx.restore()
    }
    if (cy < depth) {
      ctx.save()
      ctx.translate(-cx,cy)
      table(ctx, game.base.w, depth, styles.table)
      ctx.restore()
    }
    const recent = notice?.game === game ? notice.event : null
    const elapsed = recent ? game.time-notice.time : Infinity
    const falling = game.collapse && (game.phase === 'collapse' || game.phase === 'over')
    const start = Math.max(0, game.height - Math.ceil(depth/rules.minHeight) - 2)
    const align = recent?.offset && !reducedMotion ? recent.offset*follow**2 : 0
    for (let i=start; i<game.height; i++) {
      const b = game.stack[i]
      if (falling && i >= game.collapse.index) {
        const pose = collapsePose(game, i, reducedMotion)
        ctx.save()
        ctx.globalAlpha = pose.opacity
        ctx.translate(pose.x-cx, cy-pose.y)
        ctx.rotate(pose.angle)
        ctx.translate(0,b.h/2)
        book(ctx,b,styles.book)
        ctx.restore()
        continue
      }
      if (cy-b.y-b.h > depth || Math.abs(b.x-cx) > w/scale/2+b.w/2) continue
      ctx.save()
      ctx.translate(b.x-cx+(b===top ? align : 0),cy-b.y)
      box(ctx,-b.w/2+2,0,b.w-4,4,'#200c2e54',2)
      book(ctx,b,styles.book)
      ctx.restore()
    }
    if (falling) return
    // Світла кромка показує справжню ширину опори, навіть під час хитання.
    const edge = top.x+align-cx-top.w/2
    const edgeY = -.7-top.h*follow
    box(ctx,edge,edgeY,top.w,1.6,'#fff4af',.8)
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
      feedback(ctx,recent,elapsed,bookStyle(styles.book,top.id),styles.effect,reducedMotion)
    }
  }
  return {draw, effect}
}
