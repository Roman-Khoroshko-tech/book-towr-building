import { rules } from './config.js'
import { drawPreview } from './render.js'
import { drawGarment } from './ruska.js'
import { items, owns, wardrobe } from './storage.js'

const paths = {
  book: 'M4 4h16v13H6a2 2 0 0 0 0 4h14M4 4v15M8 4v13M19 17v4M12 8h5',
  spark: 'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z',
  play: 'M6 3v18l14-9Z',
  replay: 'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
  home: 'M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9',
  check: 'M3 12l6 6L21 5',
  speaker: 'M3 9h4l6-5v16l-6-5H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  cup: 'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v4M7 21h10',
}

function icon(name) {
  const filled = ['play', 'spark'].includes(name)
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true"
    fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor"
    stroke-width="${filled ? 1 : 2}" stroke-linecap="round" stroke-linejoin="round">
    <path d="${paths[name]}"/></svg>`
}

function hud(profile) {
  const heart = `<svg class="heart" viewBox="0 0 26 24" aria-hidden="true">
    <path d="M13 22C10 20 2 14 2 8a6 6 0 0 1 11-3.3A6 6 0 0 1 24 8c0 6-8 12-11 14Z"/>
    <path class="shine" d="M5.5 8A2.5 2.5 0 0 1 8 5.5" fill="none" stroke="#fff5ee" stroke-linecap="round"/>
  </svg>`
  return `<div class="hud">
    <div class="hearts" role="img">${heart.repeat(rules.maxLosses)}</div>
    <div class="stats">
      <span>Рахунок<b data-stat="score"></b></span>
      <span>Книжки<b data-stat="height"></b></span>
      <span>Серія<b data-stat="streak"></b></span>
    </div>
  </div>
  ${profile.tutorial ? '<p class="hint">Торкнися поля, щоб скинути книжку</p>' : ''}`
}

function soundSwitch(profile) {
  return `<button data-action="sound" role="switch" aria-checked="${profile.sound}">
    ${icon('speaker')} Звукові ефекти <span class="knob"></span>
  </button>`
}

const back = `<button data-action="home">${icon('home')} Головне меню</button>`

function settings({ profile }) {
  return `<h2>Налаштування</h2>
    ${soundSwitch(profile)}
    <div class="how">
      <h3>Як грати</h3>
      <p>Скидай книжку дотиком, кліком або пробілом. Опора має покривати хоча б половину книжки. Третя втрата завершує гру.</p>
      <p>Якщо вежа хилиться вліво, змісти наступну книжку трохи вправо, і навпаки. Завал вежі завершує гру навіть із трьома серцями.</p>
      <p>У серії ідеальних влучань кожне третє дає ще ${rules.bonusPoints} балів, а кожне п’яте зменшує хиткість.</p>
      <p>Кожна книжка у вежі дає монету для гардероба Руськи.</p>
    </div>${back}`
}

function pause({ profile }) {
  return `<h2>Пауза</h2>
    ${soundSwitch(profile)}
    <button class="primary" data-action="resume">${icon('play')} Продовжити</button>
    ${back}`
}

function results({ game, unlocks, record, newRecord, earned }) {
  const collapse = game.collapse
    ? `<small>Вежа впала ${game.collapse.direction < 0 ? 'ліворуч' : 'праворуч'}</small>` : ''
  const prizes = unlocks.length ? `<p class="prizes">${icon('spark')} Нове в колекції
    <strong>${unlocks.map(item => item.name).join(' · ')}</strong></p>` : ''
  return `<h2>${newRecord ? 'Новий рекорд!' : 'Гру завершено'}${collapse}</h2>
    <div class="result">
      <div>${icon('spark')} Рахунок <strong>${game.score}</strong></div>
      <div>${icon('book')} Книжки <strong>${game.height}</strong></div>
      <div>${icon('cup')} Рекорд <strong>${record}</strong></div>
      <div>${coin} Монети <strong>+${earned}</strong></div>
    </div>
    ${prizes}
    <button class="primary" data-action="start">${icon('replay')} Грати ще</button>
    ${back}`
}

function card(profile, { kind, id, name, threshold }) {
  const books = profile.styles.book
  const selected = kind === 'book' ? books.includes(id) : profile.styles[kind] === id
  const locked = !owns(profile, kind, id)
  let label = selected ? `${icon('check')} Обрано` : 'Обрати'
  if (kind === 'book' && !selected) label = 'Додати'
  if (kind === 'book' && selected && books.length > 1) label = `${icon('check')} Прибрати`
  if (locked) label = `${icon('lock')} ${threshold} книжок`
  return `<button class="item" data-action="select" data-id="${id}"
      aria-pressed="${selected}" ${locked || (kind === 'book' && selected && books.length === 1) ? 'disabled' : ''}>
    <canvas aria-hidden="true"></canvas>
    <strong>${name}</strong>
    <span>${label}</span>
  </button>`
}

function collection({ profile }, category) {
  return `<h2>Колекція</h2>
    <p class="progress">Складено книжок <b>${profile.total}</b></p>
    <div class="kinds">
      <button data-action="category" data-id="book" aria-pressed="${category === 'book'}">Книжки</button>
      <button data-action="category" data-id="hanger" aria-pressed="${category === 'hanger'}">Підвіси</button>
      <button data-action="category" data-id="table" aria-pressed="${category === 'table'}">Столики</button>
      <button data-action="category" data-id="effect" aria-pressed="${category === 'effect'}">Ефекти</button>
    </div>
    ${category === 'book' ? '<p class="mix">Вибрані палітурки чергуються у вежі</p>' : ''}
    <div class="shelf">
      ${items.filter(item => item.kind === category).map(item => card(profile, item)).join('')}
    </div>
    ${back}`
}

const coin = '<span aria-hidden="true" class="coin"></span>'
const categories = { reading: 'Книжки', frames: 'Оправи', hat: 'Шапки', bag: 'Шопери' }

function fittingRoom({profile}, kind, id) {
  const options = wardrobe.filter(item => item.kind === kind)
  const selected = options.find(item => item.id === id)
  const owned = owns(profile, kind, id)
  const worn = profile.outfit[kind] === id
  const short = !owned && selected.price > profile.coins
  let action = worn ? 'Обрано' : 'Обрати'
  if (!owned) action = short ? `Бракує монет · ${selected.price - profile.coins}` : `Купити за ${selected.price} монет`
  return `<div class="shop-title">
      <h2>Гардероб</h2>
      <span class="balance" aria-live="polite">${coin} Монети <b>${profile.coins}</b></span>
    </div>
    <div class="fitting-room">
      <canvas id="fitting" role="img" aria-label="Примірка. ${selected.name}"></canvas>
      ${id === 'none' ? '' : `<canvas id="detail" width="360" height="${kind === 'bag' ? 525 : 240}" aria-hidden="true"></canvas>`}
    </div>
    <div class="kinds">
      ${Object.entries(categories).map(([key,label]) =>
        `<button data-action="category" data-id="${key}" aria-pressed="${key === kind}">${label}</button>`
      ).join('')}
    </div>
    <div class="garments">
      ${options.map(item => {
        const status = profile.outfit[kind] === item.id ? 'Обрано'
          : owns(profile,kind,item.id) ? 'Є в гардеробі' : `${coin} ${item.price} монет`
        return `<button data-action="try" data-id="${item.id}" aria-pressed="${id === item.id}">
          ${item.name}<small>${status}</small>
        </button>`
      }).join('')}
    </div>
    <p class="rate">Одна монета за кожну складену книжку</p>
    <button class="primary" data-action="dress" ${short || worn ? 'disabled' : ''}>${action}</button>
    ${back}`
}

const panels = { pause, settings, results, collection, wardrobe: fittingRoom }

export function createUI(root, actions) {
  let current, model, hint, hearts, stats, trying
  let category = 'book'

  root.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || button.disabled) return
    const { action, id } = button.dataset
    switch (action) {
      case 'category':
        category = id
        trying = model.profile.outfit[category]
        show(current, model)
        break
      case 'try':
        trying = id
        show(current, model)
        break
      case 'dress':
        actions.dress(category, trying)
        break
      case 'select':
        actions.select(category, id)
        break
      case 'start':
        actions.start()
        break
      case 'resume':
      case 'sound':
      case 'home':
        actions[action]()
        break
    }
  })

  function show(screen, next) {
    const previous = current
    current = screen
    model = next
    if (screen === 'home') {
      root.replaceChildren()
      return
    }
    if (screen === 'play') {
      root.innerHTML = hud(model.profile)
      hearts = root.querySelector('.hearts')
      stats = root.querySelectorAll('[data-stat]')
      hint = root.querySelector('.hint')
      update(model.game)
      return
    }

    const focus = previous === screen && document.activeElement.closest('#ui button')
    const scroll = focus ? root.firstElementChild.scrollTop : 0
    if (screen === 'collection' && previous !== screen) category = 'book'
    if (screen === 'wardrobe' && previous !== screen) {
      category = 'reading'
      trying = model.profile.outfit[category]
    }
    root.innerHTML = `<div class="veil"><section class="${screen}" aria-labelledby="panel-title">
      ${panels[screen](model, category, trying)}
    </section></div>`
    root.querySelector('h2').id = 'panel-title'
    if (screen === 'wardrobe') {
      actions.refreshReader()
      const detail = root.querySelector('#detail')
      if (detail) drawGarment(detail, category, trying)
    }
    for (const preview of root.querySelectorAll('.item canvas')) {
      drawPreview(preview, category, preview.parentElement.dataset.id)
    }
    const restore = focus && root.querySelector(`[data-action="${focus.dataset.action}"]${
      focus.dataset.id ? `[data-id="${focus.dataset.id}"]` : ''}`)
    root.firstElementChild.scrollTop = scroll
    const target = (restore && !restore.disabled && restore) || root.querySelector('.garments [aria-pressed="true"], .primary:enabled, .kinds [aria-pressed="true"]') || root.querySelector('button')
    target.focus({ preventScroll: true })
  }

  function update(game) {
    if (current !== 'play') return
    for (const stat of stats) {
      const value = String(game[stat.dataset.stat])
      if (stat.textContent !== value) stat.textContent = value
    }
    const count = rules.maxLosses - game.losses
    const label = `Залишилося спроб: ${count}`
    if (hearts.getAttribute('aria-label') !== label) {
      hearts.setAttribute('aria-label', label)
      Array.from(hearts.children).forEach((heart, i) => heart.classList.toggle('lost', i >= count))
    }
    if (hint && game.phase !== 'swing') {
      hint.remove()
      hint = null
    }
  }

  function preview() {
    return {...model.profile.outfit, [category]: trying}
  }

  return { show, update, preview }
}
