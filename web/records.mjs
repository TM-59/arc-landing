// Copyright 2026 TM-59
// Records catalog, independent storage, and DOM overlay for the static browser version.
// Locked entries expose only "???" and a hint; real titles and descriptions are never placed in locked view models.
import { RECORDS_TEXT, WORDS } from './i18n.mjs'
import { LEVELS } from './rules.mjs'

export const RECORDS_KEY = 'arc-landing.collection.v1'
export const RECORDS_VERSION = 1

export const SHELVES = [
  { id: 'levels', items: ['level.1', 'level.2', 'level.3', 'level.4', 'level.5'] },
  { id: 'shots', items: ['shot.first_try', 'shot.bullseye', 'shot.high_arc', 'shot.low_arc'] },
  { id: 'mastery', items: ['feat.headwind', 'feat.tailwind', 'feat.all_levels'] },
]

export const ALL_IDS = SHELVES.flatMap((s) => s.items)

export function calcPercent(got, total) {
  if (total <= 0 || got <= 0) return 0
  if (got >= total) return 100
  return Math.min(99, Math.floor((got * 100) / total))
}

export function emptyRecords() {
  return { v: RECORDS_VERSION, unlocked: [], seen: [] }
}

export function parseRecords(raw) {
  if (typeof raw !== 'string' || !raw) return emptyRecords()
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return emptyRecords()
    const clean = (arr) => {
      if (!Array.isArray(arr)) return []
      const out = []
      for (const x of arr) {
        if (typeof x === 'string' && x && !out.includes(x)) out.push(x)
      }
      return out
    }
    return { v: RECORDS_VERSION, unlocked: clean(parsed.unlocked), seen: clean(parsed.seen) }
  } catch {
    return emptyRecords()
  }
}

export function encodeRecords(rec) {
  return JSON.stringify({ v: RECORDS_VERSION, unlocked: rec.unlocked, seen: rec.seen })
}

export function unlockId(rec, id) {
  if (!id || rec.unlocked.includes(id)) return false
  rec.unlocked.push(id)
  return true
}

export function countsOf(rec) {
  let got = 0
  for (const id of ALL_IDS) {
    if (rec.unlocked.includes(id)) got += 1
  }
  return { got, total: ALL_IDS.length }
}

export function percentOf(rec) {
  const { got, total } = countsOf(rec)
  return calcPercent(got, total)
}

export function hasNew(rec) {
  return ALL_IDS.some((id) => rec.unlocked.includes(id) && !rec.seen.includes(id))
}

export function markViewed(rec) {
  let changed = false
  for (const id of rec.unlocked) {
    if (!rec.seen.includes(id)) {
      rec.seen.push(id)
      changed = true
    }
  }
  return changed
}

/** Records any newly earned badges from a completed throw. */
export function observeThrow(rec, game, angle) {
  if (!game || !game.won || !game.last) return false
  const level = LEVELS[game.level - 1]
  if (!level) return false
  let changed = false
  changed = unlockId(rec, `level.${game.level}`) || changed
  if (game.attempts === 1) changed = unlockId(rec, 'shot.first_try') || changed
  if (Math.abs(game.last.range - level.centre) <= 0.35) changed = unlockId(rec, 'shot.bullseye') || changed
  if (angle >= 65) changed = unlockId(rec, 'shot.high_arc') || changed
  if (angle <= 30) changed = unlockId(rec, 'shot.low_arc') || changed
  if (level.wind < 0) changed = unlockId(rec, 'feat.headwind') || changed
  if (level.wind > 0) changed = unlockId(rec, 'feat.tailwind') || changed
  if (SHELVES[0].items.every((id) => rec.unlocked.includes(id))) {
    changed = unlockId(rec, 'feat.all_levels') || changed
  }
  return changed
}

export function buttonLabel(rec, lang) {
  const w = WORDS[lang] ?? WORDS.en
  return `${w.records} ${percentOf(rec)}%`
}

/** Builds a redacted view model for the overlay. Locked entries never include real names or descriptions. */
export function buildRecordsView(rec, lang) {
  const code = lang in RECORDS_TEXT ? lang : 'en'
  const text = RECORDS_TEXT[code]
  const { got, total } = countsOf(rec)
  const pct = calcPercent(got, total)
  const shelves = SHELVES.map((sh) => {
    let shGot = 0
    const items = sh.items.map((id) => {
      const unlocked = rec.unlocked.includes(id)
      const isNew = unlocked && !rec.seen.includes(id)
      const meta = text.items[id]
      if (unlocked) {
        shGot += 1
        return {
          id,
          shelf: sh.id,
          unlocked: true,
          isNew,
          title: meta.name,
          text: meta.desc,
          aria: `${meta.name}: ${meta.desc}`,
        }
      }
      return {
        id,
        shelf: sh.id,
        unlocked: false,
        isNew: false,
        title: '???',
        text: meta.hint,
        aria: text.lockedAria(meta.hint),
      }
    })
    return {
      id: sh.id,
      title: text.shelves[sh.id],
      got: shGot,
      total: sh.items.length,
      pct: calcPercent(shGot, sh.items.length),
      items,
    }
  })
  return {
    lang: code,
    title: text.title,
    close: text.close,
    newLabel: text.newLabel,
    got,
    total,
    pct,
    shelves,
  }
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function iconSvg(shelf, unlocked) {
  const fg = unlocked ? '#eef2fa' : '#101522'
  const acc = unlocked ? '#6fc3ff' : '#101522'
  const ok = unlocked ? '#5cc98a' : '#101522'
  let body = ''
  if (shelf === 'levels') {
    body =
      `<line x1="6" y1="30" x2="34" y2="30" stroke="${fg}" stroke-width="2.2"/>` +
      `<rect x="19" y="27" width="12" height="6" rx="1.5" fill="${ok}"/>` +
      `<path d="M8 29Q17 8 25 27" fill="none" stroke="${acc}" stroke-width="2.6"/>`
  } else if (shelf === 'shots') {
    body =
      `<circle cx="20" cy="20" r="11" fill="none" stroke="${fg}" stroke-width="2.4"/>` +
      `<circle cx="20" cy="20" r="5" fill="${ok}"/>` +
      `<path d="M20 6v4M20 30v4M6 20h4M30 20h4" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/>`
  } else {
    body =
      `<path d="M7 15h17a4 4 0 1 0-4-4M7 22h21a4 4 0 1 1-4 4M7 28h12" fill="none" stroke="${acc}" stroke-width="2.5" stroke-linecap="round"/>`
  }
  const lock = unlocked
    ? ''
    : '<rect x="26" y="25" width="10" height="9" rx="2" fill="#101522" stroke="#dce4f4" stroke-width="1.5"/>' +
      '<path d="M28.5 25v-2.5a2.5 2.5 0 0 1 5 0V25" fill="none" stroke="#dce4f4" stroke-width="1.5"/>'
  return `<svg class="alrec-svg" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${body}${lock}</svg>`
}

export function loadStoredRecords() {
  try {
    return parseRecords(localStorage.getItem(RECORDS_KEY))
  } catch {
    return emptyRecords()
  }
}

export function saveStoredRecords(rec) {
  try {
    localStorage.setItem(RECORDS_KEY, encodeRecords(rec))
  } catch {
    // Storage may be unavailable; keep playing.
  }
}

/** Mounts the modal overlay and returns open / close / isOpen controls. */
export function mountRecords({ getRecords, getLang, onViewed }) {
  let overlay = null
  let openFlag = false

  function ensureOverlay() {
    if (overlay) return overlay
    const st = document.createElement('style')
    st.id = 'alrec-style'
    st.textContent =
      '#al-records{position:fixed;inset:0;z-index:9000;background:rgba(14,19,32,.97);color:#eef2fa;overflow:auto;' +
      'font:16px/1.5 system-ui,-apple-system,sans-serif;padding:16px;box-sizing:border-box;touch-action:pan-y}' +
      '#al-records[hidden]{display:none}' +
      '.alrec-inner{max-width:860px;margin:0 auto;padding-bottom:28px}' +
      '.alrec-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}' +
      '.alrec-h{margin:0;font-size:22px;color:#6fc3ff}' +
      '.alrec-close{font:inherit;font-size:16px;font-weight:700;min-height:48px;min-width:96px;padding:8px 18px;' +
      'border-radius:10px;border:2px solid #6fc3ff;background:#6fc3ff;color:#0e1320;cursor:pointer}' +
      '.alrec-summary{border:1px solid #2e3a55;border-radius:12px;padding:12px 14px;background:#182033;margin-bottom:16px}' +
      '.alrec-summary-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}' +
      '.alrec-pct{font-size:26px;font-weight:700;color:#5cc98a}' +
      '.alrec-count{font-size:16px;color:#a8b3c9}' +
      '.alrec-meter{height:10px;border-radius:999px;background:#26314a;overflow:hidden}' +
      '.alrec-fill{display:block;height:100%;background:#5cc98a}' +
      '.alrec-shelf{margin-top:20px}' +
      '.alrec-shelf-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}' +
      '.alrec-shelf-head h3{margin:0;font-size:18px;color:#eef2fa}' +
      '.alrec-shelf-stat{font-size:15px;color:#a8b3c9}' +
      '.alrec-grid{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}' +
      '.alrec-card{display:flex;align-items:flex-start;gap:12px;border:1px solid #2e3a55;border-radius:12px;padding:12px;background:#182033}' +
      '.alrec-card.locked{border-style:dashed;border-color:#445478;background:#121828}' +
      '.alrec-icon{flex:0 0 48px;width:48px;height:48px;border-radius:12px;display:grid;place-items:center;' +
      'background:#22304d;border:1px solid #6fc3ff}' +
      '.alrec-icon.locked{background:#7e8aa1;border:2px solid #b6c2d9}' +
      '.alrec-svg{display:block;width:40px;height:40px}' +
      '.alrec-body{min-width:0;flex:1}' +
      '.alrec-title-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
      '.alrec-title{font-size:16px;font-weight:700;color:#eef2fa}' +
      '.alrec-new{font-size:14px;font-weight:700;background:#5cc98a;color:#0e1320;border-radius:6px;padding:0 6px}' +
      '.alrec-text{margin:4px 0 0;font-size:14px;color:#c3cde0}'
    document.head.appendChild(st)

    overlay = document.createElement('div')
    overlay.id = 'al-records'
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.hidden = true
    overlay.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.alrec-close')) close()
    })
    document.body.appendChild(overlay)
    window.addEventListener('keydown', (e) => {
      if (openFlag && e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    })
    return overlay
  }

  function renderView(view) {
    let html =
      `<div class="alrec-inner">` +
      `<div class="alrec-bar"><h2 class="alrec-h">${esc(view.title)}</h2>` +
      `<button type="button" class="alrec-close">${esc(view.close)}</button></div>` +
      `<div class="alrec-summary"><div class="alrec-summary-row">` +
      `<span class="alrec-pct">${view.pct}%</span>` +
      `<span class="alrec-count">${view.got} / ${view.total}</span></div>` +
      `<div class="alrec-meter" role="progressbar" aria-valuenow="${view.pct}" aria-valuemin="0" aria-valuemax="100">` +
      `<span class="alrec-fill" style="width:${view.pct}%"></span></div></div>`
    for (const sh of view.shelves) {
      html +=
        `<section class="alrec-shelf" data-shelf="${esc(sh.id)}">` +
        `<div class="alrec-shelf-head"><h3>${esc(sh.title)}</h3>` +
        `<span class="alrec-shelf-stat">${sh.got} / ${sh.total} · ${sh.pct}%</span></div>` +
        `<div class="alrec-meter" aria-hidden="true"><span class="alrec-fill" style="width:${sh.pct}%"></span></div>` +
        `<ul class="alrec-grid">`
      for (const card of sh.items) {
        const lk = card.unlocked ? '' : ' locked'
        html +=
          `<li class="alrec-card${lk}" data-record-id="${esc(card.id)}" aria-label="${esc(card.aria)}">` +
          `<div class="alrec-icon${lk}">${iconSvg(card.shelf, card.unlocked)}</div>` +
          `<div class="alrec-body"><div class="alrec-title-row"><span class="alrec-title">${esc(card.title)}</span>` +
          (card.isNew ? `<span class="alrec-new">${esc(view.newLabel)}</span>` : '') +
          `</div><p class="alrec-text">${esc(card.text)}</p></div></li>`
      }
      html += `</ul></section>`
    }
    html += `</div>`
    return html
  }

  function open() {
    const rec = getRecords()
    const view = buildRecordsView(rec, getLang())
    const el = ensureOverlay()
    el.lang = view.lang
    el.setAttribute('aria-label', view.title)
    el.innerHTML = renderView(view)
    el.hidden = false
    openFlag = true
    if (markViewed(rec) && onViewed) onViewed()
  }

  function close() {
    if (!openFlag) return
    if (overlay) overlay.hidden = true
    openFlag = false
  }

  return { open, close, isOpen: () => openFlag }
}
