import test from 'node:test'
import assert from 'node:assert/strict'
import { rules } from '../docs/config.js'
import { createGame, drop, step, support } from '../docs/engine.js'
import { cameraAt } from '../docs/render.js'
import { ascent } from '../docs/scenes.js'

test('Кожна межа локацій плавно проходить через середину екрана', () => {
  assert.equal(ascent(0), 0)
  for (const [index, height] of [11, 26, 51, 81].entries()) {
    const middle = index + .5
    assert.equal(ascent(height), middle)
    const before = ascent(height - .001)
    const after = ascent(height + .001)
    assert.ok(before < middle && middle < after)
    assert.ok(after - before < .001)
  }
  assert.ok(ascent(181) > ascent(180))
})

test('Камера починає рух із попередньої опори й піднімається лише за вдалу посадку', () => {
  const game = createGame({seed:42})
  for (let i = 0; i < 100; i++) {
    const previous = cameraAt(game)
    const offset = i % 2 ? -20 : 20
    step(game, (Math.acos(offset/game.reach)-rules.startAngle)/game.speed)
    assert.ok(drop(game))
    step(game, rules.fallTime)
    const contact = cameraAt(game)
    assert.equal(contact.books, previous.books)
    assert.equal(contact.cy, previous.cy)
    assert.ok(Math.abs(contact.cx-previous.cx) < 1e-8)

    let lift = ascent(previous.books)
    for (let frame = 0; frame < 20; frame++) {
      step(game, rules.settleTime / 20)
      const next = ascent(cameraAt(game).books)
      assert.ok(next > lift && next-lift < .01)
      lift = next
    }
    const top = support(game)
    assert.equal(cameraAt(game).books, i+1)
    assert.equal(cameraAt(game).cy, top.y+top.h)
    assert.equal(cameraAt(game).cx, top.restX)
  }
  const previous = cameraAt(game)
  drop(game)
  step(game, rules.fallTime + rules.missTime)
  assert.equal(game.losses, 1)
  assert.deepEqual(cameraAt(game), previous)
})
