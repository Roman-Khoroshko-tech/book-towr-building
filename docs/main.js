import { createGame, drop, step } from './engine.js'
import { createRenderer } from './render.js'
import { createUI, modes } from './ui.js'
import { createAudio } from './audio.js'
import { loadProfile, saveProfile, getRecord, owns, finish } from './storage.js'

const byId = id => document.getElementById(id)
const field = byId('field')
const home = byId('home')
const renderer = createRenderer(field)
const profile = loadProfile()
const audio = createAudio()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const modeIds = Object.keys(modes)
let mode = modeIds[0]
let screen, game, summary, lastFrame, frameId
const ui = createUI(byId('ui'), {
  start, pause, resume, sound,
  home: () => show('home'),
  select(kind, id) {
    if (!owns(profile, kind, id)) return
    profile.styles[kind] = id
    saveProfile(profile)
    show('collection')
  },
})
audio.setEnabled(profile.sound)

function refreshMenu() {
  byId('sound').setAttribute('aria-pressed', profile.sound)
  byId('mode').textContent = modes[mode]
  byId('best').textContent = getRecord(profile, mode, new Date().toISOString().slice(0,10))
}

function switchMode(direction) {
  mode = modeIds[(modeIds.indexOf(mode) + direction + modeIds.length) % modeIds.length]
  refreshMenu()
}

function sound() {
  profile.sound = !profile.sound
  audio.setEnabled(profile.sound)
  audio.unlock()
  audio.play('perfect')
  saveProfile(profile)
  if (screen === 'home') refreshMenu()
  else show(screen)
}

function show(next) {
  const previous = screen
  screen = next
  cancelAnimationFrame(frameId)
  home.hidden = screen !== 'home'
  field.hidden = !['play', 'pause', 'results'].includes(screen)
  field.inert = screen !== 'play'
  ui.show(screen, {game, profile, mode, ...summary})
  if (screen === 'home') {
    game = summary = null
    refreshMenu()
    if (previous) byId(['settings','collection'].includes(previous) ? previous : 'start').focus()
  } else if (screen === 'play') {
    field.focus({preventScroll: true})
    draw()
    lastFrame = performance.now()
    frameId = requestAnimationFrame(frame)
  }
}

function start(selected) {
  audio.unlock()
  mode = selected
  summary = null
  game = createGame({mode})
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
})

byId('prev').onclick = () => switchMode(-1)
byId('next').onclick = () => switchMode(1)
byId('start').onclick = () => start(mode)
byId('settings').onclick = () => show('settings')
byId('collection').onclick = () => show('collection')
byId('sound').onclick = sound

for (let i = 0; i < 30; i++) {
  const star = document.createElement('i')
  star.style.left = (i * 61.8 % 100) + '%'
  star.style.top = (i * 47 % 90 + 5) + '%'
  star.style.animationDelay = (-i * .37) + 's'
  byId('glints').append(star)
}
show('home')

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
    .catch(error => console.warn('Офлайн-режим недоступний', error))
}
