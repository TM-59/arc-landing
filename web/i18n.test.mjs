// Copyright 2026 TM-59
// node --test web/i18n.test.mjs : the numbers and button names on the how-to-play page are the ones of the game.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { HELP, ICONS, WORDS } from './i18n.mjs'
import { hit, LEVELS, newGame, nextLevel, shoot, THROWS, trajectory } from './rules.mjs'

const app = readFileSync(new URL('./app.mjs', import.meta.url), 'utf8')
const all = (lang) => JSON.stringify(HELP[lang])
const says = (what, en, ja) => {
  assert.ok(all('en').includes(en), `en: ${what}: ${en}`)
  assert.ok(all('ja').includes(ja), `ja: ${what}: ${ja}`)
}

test('both languages have the same words and the same rows', () => {
  assert.deepEqual(Object.keys(WORDS.ja), Object.keys(WORDS.en))
  for (const id of Object.keys(HELP.en)) assert.equal(HELP.ja[id].length, HELP.en[id].length, id)
  assert.equal(ICONS.length, HELP.en.loop.length)
  assert.doesNotMatch(all('en').replaceAll('"日本語\\"', ''), /[぀-ヿ一-鿿]/)
})

test('the first throws of the page go as it says: short, then a hit after two presses', () => {
  const [, speed] = app.match(/^let speed = (\d+)$/m)
  const [, angle] = app.match(/^let angle = (\d+)$/m)
  const [, step] = app.match(/set\(speed \+ ([\d.]+), angle\)/)
  assert.ok(shoot(newGame(1), Number(speed), Number(angle)).last.short > 0)
  assert.ok(shoot(newGame(1), Number(speed) + 2 * Number(step), Number(angle)).won)
  says('start', `${Number(speed).toFixed(1)} m/s and ${angle} degrees`, `${Number(speed).toFixed(1)} m/s・${angle} 度`)
  says('second throw', `to ${(Number(speed) + 2 * Number(step)).toFixed(1)}`, `${(Number(speed) + 2 * Number(step)).toFixed(1)} に`)
  says('step', `by ${step} m/s`, `${step} m/s 変わる`)
})

test('throws, levels, the first target and the effect of one press', () => {
  says('throws', `${THROWS} throws on each level`, `1 面につき ${THROWS} 投`)
  says('last level', `After level ${LEVELS.length} you return to level 1`, `面 ${LEVELS.length} の次は面 1`)
  assert.equal(nextLevel(newGame(LEVELS.length)).level, 1)
  const { centre, half } = LEVELS[0]
  says('target', `${centre} ± ${half} m`, `${centre} ± ${half} m`)
  says('edges', `from ${centre - half} m to ${centre + half} m`, `${centre - half} m から ${centre + half} m`)
  assert.ok(hit(LEVELS[0], centre - half) && hit(LEVELS[0], centre + half))
  for (const speed of [15, 18, 20]) {
    const moved = trajectory(speed + 0.5, 45).range - trajectory(speed, 45).range
    assert.ok(moved > 1.5 && moved < 2.5, `${speed} m/s: ${moved}`)
  }
})

test('what the page says about angle and wind holds', () => {
  const range = (angle, wind) => trajectory(15, angle, wind).range
  for (let angle = 1; angle < 90; angle++) assert.ok(range(angle, 0) <= range(45, 0) + 1e-3, `${angle}`)
  assert.ok(Math.abs(range(30, 0) - range(60, 0)) < 1e-2)
  assert.ok(range(70, 1.2) - range(70, 0) > range(30, 1.2) - range(30, 0))
})

test('the keys of the page are the keys of the game, and the buttons have the names on the screen', () => {
  for (const [key, id] of [['ArrowLeft', 'slower'], ['ArrowRight', 'faster'], ['ArrowDown', 'lower'], ['ArrowUp', 'higher'], ['Enter', 'throw'], ['r', 'retry'], ['n', 'next']])
    assert.ok(app.includes(`${key}: '${id}'`), `${key} → ${id}`)
  const cells = (lang) => HELP[lang].controls.map((row) => row.join(' ')).join('\n')
  for (const id of ['throw', 'retry', 'next']) {
    assert.ok(cells('en').includes(`"${WORDS.en[id].replace(/ \(.\)$/, '')}"`), id)
    assert.ok(cells('ja').includes(`「${WORDS.ja[id].replace(/ \(.\)$/, '')}」`), id)
  }
  assert.ok(cells('en').includes(`"${WORDS.en.other}"`) && cells('ja').includes(`「${WORDS.ja.other}」`))
})
