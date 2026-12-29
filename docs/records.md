# Records Page (`web/records.mjs`)

## Shelves and Catalog (12 items)

| Shelf | Count | Entries |
|---|---:|---|
| Levels (`levels`) | 5 | Clear Level 1 through Level 5 |
| Notable Shots (`shots`) | 4 | First-Try Hit (1st throw), Bullseye (within 0.35 m of centre), High Arc (>= 65 deg), Low Arc (<= 30 deg) |
| Wind and Course (`mastery`) | 3 | Against the Wind (wind < 0), Riding the Wind (wind > 0), Full Course (all 5 levels cleared) |

## Storage and Completion Rules

- Storage key: `localStorage['arc-landing.collection.v1']` (independent from `arc-landing-lang`).
- Percentage: `0%` when empty, `100%` when all 12 items are unlocked, and `Math.min(99, Math.floor(got * 100 / total))` while any item remains locked.
- Resilience: Unknown IDs are preserved across saves; malformed JSON falls back cleanly to an empty record.

## Locked Redaction and Rendering

- `buildRecordsView` places only `"???"` and a non-spoiler hint on locked cards; real titles and descriptions are omitted from locked view models.
- All icons and lock symbols are drawn with geometric inline SVG (no emoji).
- The overlay opens from the header Records button and closes with the Close button or `Escape`.

## Verification

```bash
make web
node --test web/rules.test.mjs web/i18n.test.mjs web/records.test.mjs
```
