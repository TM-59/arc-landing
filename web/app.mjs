// Copyright 2026 TM-59
// The screen of the static browser version: set speed and angle with the buttons (or arrow keys), throw.
import { HELP, ICONS, WORDS } from './i18n.mjs'
import {
  buttonLabel,
  hasNew,
  loadStoredRecords,
  mountRecords,
  observeThrow,
  percentOf,
  saveStoredRecords,
} from './records.mjs'
import { finished, hit, LEVELS, newGame, nextLevel, shoot, THROWS, trajectory } from './rules.mjs'

const $ = (id) => document.getElementById(id)
let game = newGame(1)
let speed = 15
let angle = 45
const records = loadStoredRecords()
// The language: the last choice, else the browser's. Storage can be blocked, then the choice lasts for this visit.
const KEY = 'arc-landing-lang'
let lang = navigator.language.startsWith('ja') ? 'ja' : 'en'
try {
  lang = localStorage.getItem(KEY) ?? lang
} catch {
  // Blocked storage: keep the browser's language
}
if (!(lang in WORDS)) lang = 'en'
const setLang = (code) => {
  lang = code
  try {
    localStorage.setItem(KEY, code)
  } catch {
    // Blocked storage: the choice still holds until the page closes
  }
  render()
}
$('lang').addEventListener('click', () => setLang(lang === 'ja' ? 'en' : 'ja'))

const set = (s, a) => {
  speed = Math.min(30, Math.max(1, Math.round(s * 2) / 2))
  angle = Math.min(89, Math.max(1, Math.round(a)))
  render()
}
$('slower').addEventListener('click', () => set(speed - 0.5, angle))
$('faster').addEventListener('click', () => set(speed + 0.5, angle))
$('lower').addEventListener('click', () => set(speed, angle - 1))
$('higher').addEventListener('click', () => set(speed, angle + 1))
$('throw').addEventListener('click', () => {
  game = shoot(game, speed, angle)
  if (observeThrow(records, game, angle)) saveStoredRecords(records)
  render()
})
$('retry').addEventListener('click', () => {
  game = newGame(game.level)
  render()
})
$('next').addEventListener('click', () => {
  game = nextLevel(game)
  render()
})
document.addEventListener('keydown', (e) => {
  if (recordsModal.isOpen()) return
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const keys = { ArrowLeft: 'slower', ArrowRight: 'faster', ArrowDown: 'lower', ArrowUp: 'higher', Enter: 'throw', r: 'retry', n: 'next' }
  const id = keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  if (id) {
    $(id).click()
    e.preventDefault()
  }
})

function draw(level) {
  // Inline SVG (no canvas): the plot scales with the page and its text stays readable
  const W = 720
  const H = 320
  const pts = game.points
  const xmax = Math.max(40, level.centre + level.half + 4, ...pts.map((p) => p[0]))
  const ymax = Math.max(5, ...pts.map((p) => p[1]))
  const X = (x) => 20 + (x / xmax) * (W - 40)
  const Y = (y) => H - 50 - (y / ymax) * (H - 80)
  const path = pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')
  const left = X(level.centre - level.half)
  $('plot').innerHTML =
    `<line x1="10" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="#2e3a55" stroke-width="2"/>` +
    `<rect x="${left}" y="${Y(0) - 6}" width="${X(level.centre + level.half) - left}" height="12" fill="#5cc98a"/>` +
    `<text x="${X(level.centre)}" y="${Y(0) + 38}" fill="#a8b3c9" font-size="30" text-anchor="middle">${level.centre} ± ${level.half} m</text>` +
    (pts.length ? `<polyline points="${path}" fill="none" stroke="${game.won ? '#5cc98a' : '#6fc3ff'}" stroke-width="3"/>` : '')
}

function render() {
  const w = WORDS[lang]
  document.documentElement.lang = lang
  document.documentElement.dataset.recordsPct = String(percentOf(records))
  $('records').textContent = buttonLabel(records, lang)
  $('records').classList.toggle('has-new', hasNew(records))
  $('help').textContent = w.help
  $('lang').textContent = w.other
  $('lead').textContent = w.lead
  $('plot').setAttribute('aria-label', w.plot)
  $('speed-name').textContent = w.speed
  $('angle-name').textContent = w.angle
  for (const id of ['slower', 'faster', 'lower', 'higher']) $(id).setAttribute('aria-label', w[id])
  for (const id of ['throw', 'retry', 'next']) $(id).textContent = w[id]
  const level = LEVELS[game.level - 1]
  const done = finished(game)
  const wind = level.wind === 0 ? w.calm : w.wind(level.wind)
  const name = w.level(game.level, LEVELS.length)
  $('status').textContent = game.won
    ? `${name}: ${w.hit}`
    : done
      ? `${name}: ${w.out}`
      : `${name} · ${wind} · ${w.turn(game.attempts + 1, THROWS)}`
  $('speed').textContent = speed.toFixed(1)
  $('angle').textContent = String(angle)
  for (const id of ['slower', 'faster', 'lower', 'higher', 'throw']) $(id).disabled = done
  const r = game.last
  $('result').textContent = r ? `${w.landed(r, level.centre)}\n${w.drift(r.range - r.calm, r.calm)}` : w.start
  draw(level)
}

const recordsModal = mountRecords({
  getRecords: () => records,
  getLang: () => lang,
  onViewed: () => {
    saveStoredRecords(records)
    render()
  },
})
$('records').addEventListener('click', () => recordsModal.open())

// The how-to-play page (help.js, a shared file copied unchanged). Nothing moves by itself in this game, so
// there is no clock to stop: help.js keeps the keys away from the page while it is open.
const help = window.TmHelp.mount({
  text: HELP,
  icons: ICONS,
  lang: () => lang,
  setLang,
  button: () => $('help'),
  pause: () => {},
  place: () => [game.level, game.attempts, speed, angle],
  clock: () => game.attempts,
  play: () => {},
})
$('help').addEventListener('click', help.open)

// Hook for the automated touch check (a headless browser taps the screen): the goal is a hit on the
// first level; hint() is the centre of the next button: step the speed towards a hitting throw, then throw.
const centre = (el) => {
  el.scrollIntoView({ block: 'center' })
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
window.__tmGate = {
  goal: () => game.won,
  hint: () => {
    if (finished(game)) return centre($('retry'))
    const level = LEVELS[game.level - 1]
    let best = null
    for (let s = 1; s <= 30; s += 0.5)
      if (hit(level, trajectory(s, angle, level.wind).range) && (best === null || Math.abs(s - speed) < Math.abs(best - speed)))
        best = s
    if (best === null || best === speed) return centre($('throw'))
    return centre($(best > speed ? 'faster' : 'slower'))
  },
}
render()
