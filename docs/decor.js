import {box, gradient, oval, path, sparkle, glow} from './scenes.js'

const ink = '#382034'
const gold = '#ffdb80'
const outlines = new Map()

// Повторювані контури зберігаємо між кадрами.
function shape(ctx, d, fill, stroke = ink, width = 1.6) {
  if (!outlines.has(d)) outlines.set(d, new Path2D(d))
  const outline = outlines.get(d)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(outline)
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke(outline)
  }
}

function marble(ctx, depth) {
  for (const x of [-42,42]) {
    box(ctx,x-12,17,24,depth,ink,3)
    box(ctx,x-10,19,20,depth,'#f3eef6',2)
    box(ctx,x+7,19,3,depth,'#9389af')
    for (const dx of [-7,-1,5]) {
      box(ctx,x+dx-1,34,3,depth,'#bdb6d6',1.5)
      box(ctx,x+dx+1,34,1,depth,'#807da8')
    }
    box(ctx,x-14,20,28,12,ink,4)
    box(ctx,x-12.5,21,25,9,gradient(ctx,21,9,'#8579ad','#fff8ff','#b8aed5'),3)
    for (const sign of [-1,1]) {
      const volute = x+sign*12
      oval(ctx,volute,25,6.7,6.7,ink)
      oval(ctx,volute,25,5.2,5.2,'#fffbef')
      oval(ctx,volute,25,3.6,3.6,'#9389af')
      oval(ctx,volute-.6,24.4,2,2,gold)
    }
    box(ctx,x-12,31,24,2,'#e5aa48',1)
  }
  box(ctx,-59,11,118,12,ink,3)
  box(ctx,-57,11,114,10,gradient(ctx,12,9,'#322843','#666094'),2)
  box(ctx,-68,0,136,15,ink,3)
  box(ctx,-66.5,1,133,12,gradient(ctx,1,12,'#fff4d5','#fff','#d4e1ef','#b2accf'),2)
  shape(ctx,'M-54 1l7 6 9 1 9 5 M-47 7l-4 6 M-15 13l9-6 9-1 5-5 M26 1l7 5 8-1 7 8 M41 5l4-4',null,'#948bbc94',1.3)
  box(ctx,-66,11,132,2,'#edb356')
  for (const sign of [-1,1]) {
    path(ctx, gold, [sign*10,18,sign*18,16,sign*36,18,sign*18,20])
  }
  oval(ctx,0,17,10,10,ink)
  oval(ctx,0,17,8.5,8.5,gold)
  oval(ctx,0,17,6,6,'#6263a6')
  sparkle(ctx,0,17,5.5,'#fffbe2')
}

function mushroom(ctx, depth) {
  box(ctx,-26,20,52,depth,ink)
  box(ctx,-24,21,48,depth,gradient(ctx,22,52,'#834248','#ffc780','#ffe5a5'))
  box(ctx,15,24,9,depth,'#a9584240')
  shape(ctx,'M-26 34Q-17 50 -23 68 M-9 41Q-14 49 -9 56 M12 48Q10 60 15 68',null,'#bd624968',2)
  shape(ctx,'M-59 16Q-39 52 0 38Q39 52 59 16Z',gradient(ctx,18,26,'#b9543c','#ffedb6','#d9794b'))
  for (let x=-50;x<=50;x+=10) {
    path(ctx, '#944345', [x,21,x*.68,35,x*.84,23])
  }
  shape(ctx,'M-64 1H64Q67 1 67 5V16C67 34 40 20 27 24Q0 31 -27 24C-40 20 -67 34 -67 16V5Q-67 1 -64 1Z',
    gradient(ctx,1,25,'#ffb45f','#f35436','#ca2b38','#892544'),ink,2)
  for (const [x,y,r] of [[-56,12,6],[-38,7,4],[-23,14,8],[-5,7,3],[11,13,7],[33,8,5],[52,13,8]]) {
    oval(ctx,x,y+1,r,r*.72,'#9b3142')
    oval(ctx,x,y,r,r*.7,'#fff5d3')
  }
  shape(ctx,'M-63 6Q-63 4 -60 4H-17',null,'#ffedb9aa',2)
  for (const sign of [-1,1]) {
    oval(ctx,sign*25,52,5,12,'#364435',sign*.63)
    oval(ctx,sign*25,52,3.4,10,'#8baa51',sign*.63)
    oval(ctx,sign*18,50,5,10,'#43624e',-sign*.27)
    oval(ctx,sign*18,50,3.5,8,'#c9d260',-sign*.27)
  }
}

function moon(ctx) {
  glow(ctx,0,42,62,'#75bbff8c')
  for (const x of [-52,-34,34,52]) {
    const y = Math.abs(x) === 52 ? 36 : 51
    path(ctx,ink,[x,10,x,y],2.8)
    path(ctx,gold,[x,10,x,y],1.3)
    sparkle(ctx,x,y,9,ink)
    sparkle(ctx,x,y,6,gold)
    oval(ctx,x,y-10,2,2,'#fff4be')
  }
  shape(ctx,'M-62 8Q-46 35 0 35Q46 35 62 8Z',gradient(ctx,9,26,'#302349','#574caf','#292142'))
  box(ctx,-68,0,136,15,ink,4)
  box(ctx,-66.5,1,133,12,gradient(ctx,1,12,'#ded4ff','#7972c9','#35316c'),3)
  box(ctx,-65,10,130,2,gold,1)
  for (let i=-4;i<=4;i++) {
    sparkle(ctx,i*14,6,i%2 ? 4 : 2.5,'#fff4cd')
  }
  shape(ctx,'M4 15A23 23 0 1 0 22 45A20 20 0 0 1 4 15Z',gradient(ctx,15,46,'#fffbc6','#ffde69','#f58f39'))
  shape(ctx,'M-7 20Q-21 29 -15 45',null,'#fffddd',3)
  sparkle(ctx,9,32,10,'#fffcd4')
  sparkle(ctx,19,25,4,gold)
}

export const tables = { marble, mushroom, moon }

// Частинки використовують однакові контури в колекції, тлі й під час посадки.
export function particle(ctx, effect, x, y, radius, angle, i, tint = '#fff4ac') {
  if (!effect || effect === 'sparkles') {
    sparkle(ctx,x,y,radius,tint)
    return
  }
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.scale(radius/10,radius/10)
  if (effect === 'leaves') {
    shape(ctx,'M0 -10L3 -5L5 -6L4 -1L9 -4L8 0L10 1L5 4L6 6L0 5L-6 6L-5 4L-10 1L-8 0L-9 -4L-4 -1L-5 -6L-3 -5Z',
      ['#ffa632','#f36138','#ffd550'][i%3],'#893237',.85)
    shape(ctx,'M0 -6V10M-6 0L0 3L6 0',null,'#96342b',1.2)
  } else if (effect === 'snow') {
    for (let j=0;j<6;j++) {
      ctx.rotate(Math.PI/3)
      shape(ctx,'M0 0V-10 M-3 -8L0 -5L3 -8',null,'#f4ffff',1.65)
    }
    oval(ctx,0,0,2.8,2.8,'#81caff')
  } else if (effect === 'sakura') {
    shape(ctx,'M0 10C-7 6 -10 -4 -3 -10L0 -7L3 -10C10 -4 7 6 0 10Z',
      i%2 ? '#ffb9d9' : '#ffe3ef','#ed689b',1)
    shape(ctx,'M-3 1L0 9L3 1L0 5Z','#f37ca5',null)
  }
  ctx.restore()
}
