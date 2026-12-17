import test from 'node:test'
import assert from 'node:assert/strict'
import { rules } from '../docs/config.js'
import { collapsePose } from '../docs/render.js'

function tower(direction, count = 3) {
  const stack = Array.from({length: count}, (_, i) => ({
    x: direction * Math.min(i*43, 86), y: i*22, w: 112, h: 22,
  }))
  return { stack, phase: 'collapse', phaseTime: 0, collapse: {index: 1, direction} }
}

test('Завал починається без стрибка, рух дзеркальний і неперервний до підсумку', () => {
  for (const direction of [-1, 1]) {
    const game = tower(direction)
    const top = game.stack.at(-1)
    const snapshot = structuredClone(game.stack)
    let lastX = top.x
    for (let frame = 0; frame <= 100; frame++) {
      game.phaseTime = rules.collapseTime * (frame/100)
      const { x, y, angle } = collapsePose(game, 2)
      if (!frame) {
        assert.equal(x, top.x)
        assert.equal(y, top.y + top.h/2)
      } else {
        assert.ok(angle * direction > 0)
        assert.ok((x-lastX) * direction > 0 && Math.abs(x-lastX) < 6)
      }
      lastX = x
    }
    const end = collapsePose(game, 2)
    assert.ok(end.y < 0)
    game.phase = 'over'
    game.phaseTime = 0
    assert.deepEqual(collapsePose(game, 2), end)
    assert.deepEqual(game.stack, snapshot)
  }
})

test('Висока вежа залишається в кадрі під час нахилу, зменшений рух обмежує зсув', () => {
  const game = tower(-1, 500)
  const top = game.stack.at(-1)
  game.phaseTime = rules.collapseTime/2
  const pose = collapsePose(game, 499)
  assert.ok(top.x - pose.x < 150)
  game.phaseTime = rules.collapseTime
  const reduced = collapsePose(game, 499, true)
  assert.ok(top.x - reduced.x > 0 && top.x - reduced.x < 13)
  assert.equal(reduced.opacity, 0)
})
