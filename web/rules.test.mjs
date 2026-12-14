// Copyright 2026 TM-59
// node --test web/rules.test.mjs : the browser physics agree with the Julia module (web/vectors.json).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { finished, LEVELS, newGame, nextLevel, shoot, trajectory } from './rules.mjs'

const vectors = JSON.parse(readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'))
const close = (a, b, what) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${what}: ${a} vs ${b}`)

test('the five levels are the ones the Julia module makes from seed 11', () => {
  assert.deepEqual(LEVELS, vectors.levels)
})

test('range, time, height and samples agree with Julia for 1275 throws', () => {
  for (const [speed, angle, wind, range, time, height, samples] of vectors.flights) {
    const f = trajectory(speed, angle, wind)
    const what = `${speed} m/s ${angle} deg wind ${wind}`
    close(f.range, range, what)
    close(f.time, time, what)
    close(f.height, height, what)
    assert.equal(f.points.length, samples, what)
  }
  assert.equal(vectors.flights.length, 1275)
})

test('invalid throws are refused; three misses finish a level; next level wraps round', () => {
  assert.throws(() => trajectory(0, 45), RangeError)
  assert.throws(() => trajectory(10, 90), RangeError)
  let g = newGame(1)
  for (let i = 0; i < 3; i++) g = shoot(g, 5, 45)
  assert.ok(finished(g) && !g.won)
  assert.equal(shoot(g, 16.5, 45), g) // a finished level takes no throw
  assert.equal(shoot(newGame(1), 16.5, 45).won, true) // the README's winning throw
  assert.equal(nextLevel(newGame(5)).level, 1)
})
