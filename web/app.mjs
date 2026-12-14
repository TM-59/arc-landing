// Copyright 2026 TM-59
// The screen of the static browser version: set speed and angle with the buttons (or arrow keys), throw.
import { finished, hit, LEVELS, newGame, nextLevel, shoot, THROWS, trajectory } from './rules.mjs'

const $ = (id) => document.getElementById(id)
let game = newGame(1)
let speed = 15
let angle = 45
const m = (x) => x.toFixed(2)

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
  const keys = { ArrowLeft: 'slower', ArrowRight: 'faster', ArrowDown: 'lower', ArrowUp: 'higher', Enter: 'throw' }
  if (keys[e.key]) {
    $(keys[e.key]).click()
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
  const level = LEVELS[game.level - 1]
  const done = finished(game)
  const wind = level.wind === 0 ? 'no wind' : `wind ${Math.abs(level.wind)} m/s² to the ${level.wind < 0 ? 'left' : 'right'}`
  $('status').textContent = game.won
    ? `Level ${game.level} of ${LEVELS.length}: on target!`
    : done
      ? `Level ${game.level} of ${LEVELS.length}: out of throws`
      : `Level ${game.level} of ${LEVELS.length} · ${wind} · throw ${game.attempts + 1} of ${THROWS}`
  $('speed').textContent = speed.toFixed(1)
  $('angle').textContent = String(angle)
  for (const id of ['slower', 'faster', 'lower', 'higher', 'throw']) $(id).disabled = done
  const r = game.last
  $('result').textContent = r
    ? `Landed ${m(r.range)} m — ${r.short ? `short by ${m(r.short)} m, add speed` : r.long ? `long by ${m(r.long)} m, reduce speed` : `on target, ${m(Math.abs(r.range - level.centre))} m from the centre`}.\nThe wind moved the landing ${r.range - r.calm < 0 ? '-' : '+'}${m(Math.abs(r.range - r.calm))} m (without wind: ${m(r.calm)} m).`
    : 'Set a speed and an angle, then throw.'
  draw(level)
}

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
