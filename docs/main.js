import { createGame, drop, step } from './engine.js'
import { createRenderer } from './render.js'
import { createUI } from './ui.js'
import { createAudio } from './audio.js'
import { loadProfile, saveProfile, owns, finish, buy, equip } from './storage.js'
import { drawRuska } from './ruska.js'

const byId = id => document.getElementById(id)
const field = byId('field')
const home = byId('home')
const renderer = createRenderer(field)
const profile = loadProfile()
const audio = createAudio()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let screen, game, summary, lastFrame, frameId
const ui = createUI(byId('ui'), {
  start, pause, resume, sound, refreshReader,
  home: () => show('home'),
  dress(kind, id) {
    const owned = owns(profile, kind, id)
    const apply = owned ? equip : buy
    if (!apply(profile, kind, id)) return
    if (!owned) {
      audio.unlock()
      audio.play('unlock')
    }
    saveProfile(profile)
    show('wardrobe')
  },
  select(kind, id) {
    if (!Object.hasOwn(profile.styles, kind) || !owns(profile, kind, id)) return
    profile.styles[kind] = id
    saveProfile(profile)
    show('collection')
  },
})
audio.setEnabled(profile.sound)

function refreshMenu() {
  byId('best').textContent = profile.record
}

function sound() {
  profile.sound = !profile.sound
  audio.setEnabled(profile.sound)
  audio.unlock()
  audio.play('perfect')
  saveProfile(profile)
  show(screen)
}

function readerFrame(time) {
  const inShop = screen === 'wardrobe'
  if (!inShop && screen !== 'home') return
  const canvas = byId(inShop ? 'fitting' : 'ruska')
  drawRuska(canvas, inShop ? ui.preview() : profile.outfit, time / 1000, reduced.matches)
  if (!reduced.matches) frameId = requestAnimationFrame(readerFrame)
}

function refreshReader() {
  if (screen !== 'home' && screen !== 'wardrobe') return
  cancelAnimationFrame(frameId)
  readerFrame(performance.now())
}

function show(next) {
  const previous = screen
  screen = next
  cancelAnimationFrame(frameId)
  home.hidden = screen !== 'home'
  field.hidden = !['play', 'pause', 'results'].includes(screen)
  field.inert = screen !== 'play'
  ui.show(screen, {game, profile, ...summary})
  if (screen === 'home') {
    game = summary = null
    refreshMenu()
    refreshReader()
    if (previous) byId(['settings','collection','wardrobe'].includes(previous) ? previous : 'start').focus()
  } else if (screen === 'play') {
    field.focus({preventScroll: true})
    draw()
    lastFrame = performance.now()
    frameId = requestAnimationFrame(frame)
  }
}

function start() {
  audio.unlock()
  summary = null
  game = createGame()
  show('play')
}

function pause() {
  if (screen === 'play') show('pause')
}

function resume() {
  if (screen !== 'pause' || document.hidden) return
  audio.unlock()
  show('play')
}

function draw() {
  renderer.draw(game, profile.styles, reduced.matches)
}

function processEvents() {
  for (const event of game.events) {
    if (event.type === 'over') {
      summary = finish(profile, game)
      saveProfile(profile)
      audio.play(summary.unlocks.length ? 'unlock' : 'over')
    } else {
      renderer.effect(event, game)
      audio.play(event.type)
    }
  }
  game.events.length = 0
  ui.update(game)
}

function frame(now) {
  if (screen !== 'play') return
  step(game, Math.max(0, now - lastFrame) / 1000)
  lastFrame = now
  if (game.events.length) processEvents()
  draw()
  if (game.phase === 'over') show('results')
  else frameId = requestAnimationFrame(frame)
}

// Фіксуємо саме положення з останнього показаного кадру.
function release() {
  if (screen !== 'play' || !drop(game)) return
  lastFrame = performance.now()
  audio.unlock()
  if (profile.tutorial) {
    profile.tutorial = false
    saveProfile(profile)
  }
  processEvents()
}

field.addEventListener('pointerdown', event => {
  if (event.isPrimary && event.button === 0) {
    event.preventDefault()
    release()
  }
})
document.addEventListener('keydown', event => {
  if (event.code === 'Space' && screen === 'play' && !event.target.closest('button')) {
    event.preventDefault()
    if (!event.repeat) release()
  } else if (event.key === 'Escape' && !event.repeat) {
    if (screen === 'play') pause()
    else if (screen === 'pause') resume()
    else if (screen !== 'home') show('home')
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
  else if (screen === 'home') refreshMenu()
})
window.addEventListener('pagehide', pause)
window.addEventListener('blur', pause)
window.addEventListener('resize', () => {
  if (screen === 'pause' || screen === 'results') draw()
  refreshReader()
})
reduced.addEventListener('change', refreshReader)

byId('start').onclick = start
byId('settings').onclick = () => show('settings')
byId('collection').onclick = () => show('collection')
byId('wardrobe').onclick = () => show('wardrobe')
show('home')

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
    .catch(error => console.warn('Офлайн-режим недоступний', error))
}
