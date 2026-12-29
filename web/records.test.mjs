// Copyright 2026 TM-59
// node --test web/records.test.mjs : verifies records catalog, percentage rules, non-leakage, reachability, and storage.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RECORDS_TEXT } from './i18n.mjs'
import {
  ALL_IDS,
  buildRecordsView,
  buttonLabel,
  emptyRecords,
  encodeRecords,
  observeThrow,
  parseRecords,
  percentOf,
  unlockId,
} from './records.mjs'
import { hit, LEVELS, newGame, shoot, trajectory } from './rules.mjs'

test('catalog IDs are unique and every item has EN and JA text', () => {
  assert.equal(new Set(ALL_IDS).size, ALL_IDS.length)
  assert.equal(ALL_IDS.length, 12)
  for (const lang of ['en', 'ja']) {
    for (const id of ALL_IDS) {
      const item = RECORDS_TEXT[lang].items[id]
      assert.ok(item && item.name && item.desc && item.hint, `${lang}: ${id}`)
    }
  }
})

test('percent is 0% fresh, at most 99% with one left, and 100% when complete', () => {
  const rec = emptyRecords()
  assert.equal(percentOf(rec), 0)
  assert.equal(buttonLabel(rec, 'en'), 'Records 0%')
  assert.equal(buttonLabel(rec, 'ja'), `${RECORDS_TEXT.ja.title} 0%`)
  for (const id of ALL_IDS.slice(0, -1)) unlockId(rec, id)
  assert.ok(percentOf(rec) > 0 && percentOf(rec) <= 99)
  unlockId(rec, ALL_IDS[ALL_IDS.length - 1])
  assert.equal(percentOf(rec), 100)
})

test('locked view never leaks real titles or descriptions in EN or JA', () => {
  const rec = emptyRecords()
  for (const lang of ['en', 'ja']) {
    const view = buildRecordsView(rec, lang)
    assert.equal(view.pct, 0)
    const serialized = JSON.stringify(view)
    for (const id of ALL_IDS) {
      const { name, desc } = RECORDS_TEXT[lang].items[id]
      assert.ok(!serialized.includes(name), `${lang}: leaked name for ${id}: ${name}`)
      assert.ok(!serialized.includes(desc), `${lang}: leaked desc for ${id}: ${desc}`)
    }
  }
})

test('real throws can reach 100% of the records catalog', () => {
  const rec = emptyRecords()
  const findHit = (levelIdx, angleFilter) => {
    const lv = LEVELS[levelIdx]
    for (let angle = 5; angle <= 85; angle += 1) {
      if (angleFilter && !angleFilter(angle)) continue
      for (let speed = 1; speed <= 30; speed += 0.5) {
        const range = trajectory(speed, angle, lv.wind).range
        if (hit(lv, range)) return { speed, angle, err: Math.abs(range - lv.centre) }
      }
    }
    return null
  }

  for (let i = 0; i < LEVELS.length; i += 1) {
    const shot = findHit(i)
    assert.ok(shot, `level ${i + 1} should be hittable`)
    const g = shoot(newGame(i + 1), shot.speed, shot.angle)
    observeThrow(rec, g, shot.angle)
  }
  const high = findHit(0, (a) => a >= 65)
  assert.ok(high, 'high arc shot should exist')
  observeThrow(rec, shoot(newGame(1), high.speed, high.angle), high.angle)

  const low = findHit(0, (a) => a <= 30)
  assert.ok(low, 'low arc shot should exist')
  observeThrow(rec, shoot(newGame(1), low.speed, low.angle), low.angle)

  // Find a bullseye throw within 0.35 m of centre on level 1.
  let bull = null
  for (let angle = 15; angle <= 75 && !bull; angle += 1) {
    for (let speed = 1; speed <= 30; speed += 0.5) {
      const range = trajectory(speed, angle, LEVELS[0].wind).range
      if (Math.abs(range - LEVELS[0].centre) <= 0.35) {
        bull = { speed, angle }
        break
      }
    }
  }
  assert.ok(bull, 'bullseye shot should exist')
  observeThrow(rec, shoot(newGame(1), bull.speed, bull.angle), bull.angle)

  assert.equal(percentOf(rec), 100, `missing: ${ALL_IDS.filter((id) => !rec.unlocked.includes(id))}`)
})

test('unknown IDs are preserved and malformed JSON is handled safely', () => {
  const rec = parseRecords('{"v":1,"unlocked":["future.arc"],"seen":[]}')
  assert.equal(percentOf(rec), 0)
  unlockId(rec, 'level.1')
  const round = parseRecords(encodeRecords(rec))
  assert.ok(round.unlocked.includes('future.arc'))
  assert.ok(round.unlocked.includes('level.1'))

  const broken = parseRecords('{bad json')
  assert.equal(percentOf(broken), 0)
})
