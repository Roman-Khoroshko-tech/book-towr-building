// Відтворювана оцінка прогресу за одну годину, включно з перезапусками.
import { createGame, drop, step } from '../docs/engine.js'
import { rules } from '../docs/config.js'
import { finish, wardrobe } from '../docs/storage.js'

const cost = wardrobe.reduce((sum, item) => sum + item.price, 0)
console.log('Ціна гардероба в монетах', cost)

for (const error of [.06, .09, .12]) {
  let seed = 123
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2 ** 32
  }

  const runs = []
  for (let i = 0; i < 50; i++) {
    let seconds = 0
    const profile = { total: 0, record: 0, coins: 0, legacyTotal: 0 }
    while (seconds < 3600) {
      const game = createGame({ seed: ++seed })
      while (game.phase !== 'over' && seconds + game.time < 3600) {
        // Нормально розподілена похибка часу. Іноді пропускаємо перший прохід.
        const jitter = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(random() * 2 * Math.PI) * error
        const angle = Math.PI / 2 - rules.startAngle + (random() < .18 ? Math.PI : 0)
        step(game, Math.max(0, angle / game.speed + jitter))
        drop(game)
        step(game, rules.fallTime)
        step(game, game.phase === 'miss' ? rules.missTime : rules.settleTime)
        if (game.phase === 'collapse') step(game, rules.collapseTime)
      }
      seconds += game.time
      if (seconds <= 3600) finish(profile, game)
      seconds += 3
    }
    runs.push(profile.coins)
  }
  runs.sort((a, b) => a - b)
  const median = (runs[24] + runs[25]) / 2
  console.log(`Похибка ${error * 1000} мс, медіана ${median} монет за годину, гардероб за ~${Math.round(60 * cost / median)} хв`)
}
