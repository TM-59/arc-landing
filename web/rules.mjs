// Copyright 2026 TM-59
// The physics and game of src/ArcLanding.jl, for the static browser version (no server).
// web/rules.test.mjs checks them against web/vectors.json, which the Julia module writes
// (scripts/web_vectors.jl) and test/runtests.jl keeps in step.
export const G = 9.81
export const THROWS = 3

const rad = (deg) => (deg * Math.PI) / 180
// Julia's cosd/sind are exact at multiples of 90; the game's angles are 1..89 so plain cos/sin suffice
const cosd = (deg) => Math.cos(rad(deg))
const sind = (deg) => Math.sin(rad(deg))

function parameters(speed, angle) {
  if (!(Number.isFinite(speed) && Number.isFinite(angle) && speed >= 1 && speed <= 30 && angle >= 1 && angle <= 89))
    throw new RangeError('speed 1..30 m/s; angle 1..89 degrees')
}

/** Fixed-step velocity Verlet with constant horizontal wind; the last ground crossing is interpolated. */
export function trajectory(speed, angle, wind = 1.2, step = 0.02) {
  parameters(speed, angle)
  let x = 0
  let y = 0
  let t = 0
  let vx = speed * cosd(angle)
  let vy = speed * sind(angle)
  const dt = Math.min(step, vy / G) // at least one airborne sample, even at shallow launches
  const points = [[x, y]]
  for (;;) {
    const nx = x + vx * dt + (wind * dt ** 2) / 2
    const ny = y + vy * dt - (G * dt ** 2) / 2
    if (ny <= 0) {
      const fraction = y / (y - ny)
      x += fraction * (nx - x)
      t += fraction * dt
      points.push([x, 0])
      return { range: x, time: t, height: Math.max(...points.map((p) => p[1])), points }
    }
    x = nx
    y = ny
    t += dt
    vx += wind * dt
    vy -= G * dt
    points.push([x, y])
  }
}

/** splitmix64 (BigInt): the same sequence as the Julia module. */
function mix(state) {
  const M = (1n << 64n) - 1n
  let z = (state + 0x9e3779b97f4a7c15n) & M
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & M
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & M
  return z ^ (z >> 31n)
}

/** Five placements: the first is 30 ± 2 m with wind +1.2; the others follow from the seed. */
export function levels(seed = 11) {
  let state = BigInt(seed)
  const made = [{ centre: 30, half: 2, wind: 1.2 }]
  for (let i = 2; i <= 5; i++) {
    state = mix(state)
    const centre = 12 + Number(state % 37n)
    state = mix(state)
    const half = 1 + Number(state % 3n) / 2
    state = mix(state)
    const wind = (Number(state % 41n) - 20) / 10
    made.push({ centre, half, wind })
  }
  return made
}
export const LEVELS = levels()

export const hit = (level, range) => level.centre - level.half <= range && range <= level.centre + level.half

/** A fresh game on one level (1-based). */
export function newGame(level = 1) {
  return { level, attempts: 0, won: false, last: null, points: [] }
}
export const finished = (g) => g.won || g.attempts >= THROWS

/** One throw: the flight with the level's wind, the calm landing and whether it hit. Finished games stay. */
export function shoot(game, speed, angle) {
  if (finished(game)) return game
  const level = LEVELS[game.level - 1]
  const f = trajectory(speed, angle, level.wind)
  const calm = trajectory(speed, angle, 0).range
  const low = level.centre - level.half
  const high = level.centre + level.half
  return {
    level: game.level,
    attempts: game.attempts + 1,
    won: hit(level, f.range),
    last: { range: f.range, calm, short: f.range < low ? low - f.range : 0, long: f.range > high ? f.range - high : 0 },
    points: f.points,
  }
}
export const nextLevel = (game) => newGame((game.level % LEVELS.length) + 1)
