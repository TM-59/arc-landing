// Copyright 2026 TM-59
// The words of the browser version in English and Japanese. web/i18n.test.mjs compares the numbers with web/rules.mjs.

/** m: metres with two decimals. */
const m = (x) => x.toFixed(2)
const signed = (x) => `${x < 0 ? '-' : '+'}${m(Math.abs(x))}`

export const WORDS = {
  en: {
    help: 'Help',
    records: 'Records',
    other: '日本語',
    lead: 'Choose a speed and an angle, then throw. Land inside the green target within three throws. The wind pushes the flight sideways; gravity is 9.81 m/s².',
    plot: 'Flight and target',
    speed: 'speed (m/s)',
    angle: 'angle (degrees)',
    slower: 'Slower',
    faster: 'Faster',
    lower: 'Lower angle',
    higher: 'Higher angle',
    throw: 'Throw',
    retry: 'Retry level (R)',
    next: 'Next level (N)',
    level: (n, of) => `Level ${n} of ${of}`,
    hit: 'on target!',
    out: 'out of throws',
    turn: (n, of) => `throw ${n} of ${of}`,
    calm: 'no wind',
    wind: (w) => `wind ${Math.abs(w)} m/s² to the ${w < 0 ? 'left' : 'right'}`,
    start: 'Set a speed and an angle, then throw.',
    landed: (r, centre) =>
      `Landed ${m(r.range)} m — ${r.short ? `short by ${m(r.short)} m, add speed` : r.long ? `long by ${m(r.long)} m, reduce speed` : `on target, ${m(Math.abs(r.range - centre))} m from the centre`}.`,
    drift: (d, calm) => `The wind moved the landing ${signed(d)} m (without wind: ${m(calm)} m).`,
  },
  ja: {
    help: '遊び方',
    records: '記録',
    other: 'English',
    lead: '速さと角度を選んで投げる。3 投以内に緑の的へ落とす。風が横から球を押す。重力は 9.81 m/s²。',
    plot: '球の道すじと的',
    speed: '速さ (m/s)',
    angle: '角度 (度)',
    slower: '遅く',
    faster: '速く',
    lower: '角度を下げる',
    higher: '角度を上げる',
    throw: '投げる',
    retry: 'やり直す (R)',
    next: '次の面 (N)',
    level: (n, of) => `面 ${n} / ${of}`,
    hit: '的に入った!',
    out: '3 投を使い切った',
    turn: (n, of) => `${n} 投目 / ${of}`,
    calm: '風なし',
    wind: (w) => `${w < 0 ? '左' : '右'}向きの風 ${Math.abs(w)} m/s²`,
    start: '速さと角度を決めて投げる。',
    landed: (r, centre) =>
      `${m(r.range)} m に落ちた。${r.short ? `${m(r.short)} m 届かない。速さを上げる` : r.long ? `${m(r.long)} m 行き過ぎ。速さを下げる` : `的の中。中心から ${m(Math.abs(r.range - centre))} m`}。`,
    drift: (d, calm) => `風で落ちる所が ${signed(d)} m ずれた(風が無ければ ${m(calm)} m)。`,
  },
}

/** The text of the how-to-play page (web/help.js draws it). */
export const HELP = {
  en: {
    goal: ['Throw the ball so that it lands on the green target.', 'You have 3 throws on each level. One hit clears it.'],
    first: [
      'Press "Throw" once as it is: 15.0 m/s and 45 degrees. The ball lands short.',
      'Read the line below the button: how far short, and which way to change the speed.',
      'Press + next to the speed twice, to 16.0, and throw again. It lands on the target.',
    ],
    loop: [
      'Read the wind and the distance of the target',
      'Set the speed and the angle',
      'Throw, and see where the ball lands',
      'Use the metres it was off by to correct the next throw',
    ],
    controls: [
      ['Change the speed', '← and →', '− and + by the speed'],
      ['Change the angle', '↓ and ↑', '− and + by the angle'],
      ['Throw', 'Enter', '"Throw"'],
      ['Retry the level', 'R', '"Retry level"'],
      ['Go to the next level', 'N', '"Next level"'],
      ['Change the language', 'Button to the right of "Help"', 'Button to the right of "Help"'],
    ],
    lose: [
      'After 3 misses the level is over. Press "Retry level" for the same target and wind with 3 new throws.',
      'Keep the angle and change only the speed. It is easier to see what each step does.',
      'One press changes the speed by 0.5 m/s. Near 45 degrees that moves the landing by about 2 m.',
      'You can skip a hard level with "Next level". After level 5 you return to level 1.',
    ],
    unique: [
      ['Target "30 ± 2 m"', 'The middle is 30 m away. Anything from 28 m to 32 m is a hit.'],
      ['Wind', 'It pushes the ball all the time it is in the air. A high throw stays up longer and drifts more.'],
      ['Angle', 'Without wind, 45 degrees goes the farthest. 30 and 60 degrees land in the same place.'],
      ['"The wind moved the landing"', 'How far the wind shifted this throw. + is to the right, - is to the left.'],
    ],
  },
  ja: {
    goal: ['球を投げて、緑の的の中に落とす。', '1 面につき 3 投。1 回入れば、その面は成功。'],
    first: [
      '15.0 m/s・45 度のまま「投げる」を 1 回押す。球は手前に落ちる。',
      'ボタンの下の文を読む。何 m 届かないかと、速さを上げるか下げるかが出る。',
      '速さの + を 2 回押して 16.0 にし、もう一度投げる。的に入る。',
    ],
    loop: ['風と、的までの距離を読む', '速さと角度を決める', '投げて、落ちた所を見る', '外れた距離を手がかりに、次の 1 投を直す'],
    controls: [
      ['速さを変える', '← と →', '速さの − と +'],
      ['角度を変える', '↓ と ↑', '角度の − と +'],
      ['投げる', 'Enter', '「投げる」'],
      ['面をやり直す', 'R', '「やり直す」'],
      ['次の面へ', 'N', '「次の面」'],
      ['言語を替える', '上の「English」', '上の「English」'],
    ],
    lose: [
      '3 投とも外すと、その面は終わり。「やり直す」で、同じ的と風にまた 3 投できる。',
      '角度は変えず、速さだけを変える。1 回押した効き目が分かりやすい。',
      '1 回押すと速さは 0.5 m/s 変わる。45 度の近くなら、落ちる所は約 2 m 動く。',
      '難しい面は「次の面」で飛ばせる。面 5 の次は面 1 に戻る。',
    ],
    unique: [
      ['的の「30 ± 2 m」', '真ん中が 30 m 先。28 m から 32 m までに落ちれば入る。'],
      ['風', '球が飛んでいる間ずっと押す。高く投げるほど長く飛び、大きくずれる。'],
      ['角度', '風が無ければ 45 度がいちばん遠くへ飛ぶ。30 度と 60 度は同じ所に落ちる。'],
      ['「風で落ちる所が…ずれた」', 'この 1 投を風がずらした距離。+ は右、- は左。'],
    ],
  },
}

const BALL = '#eef2fa'
const ARC = '#6fc3ff'
const TARGET = '#5cc98a'
const WARN = '#ffb36b'
const ground = '<path d="M3 34h58" stroke="#a8b3c9" stroke-width="2"/>'
const target = `<path d="M44 34h14" stroke="${TARGET}" stroke-width="5"/>`
const flight = (d, colour = ARC) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.5"/>`
const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${BALL}"/>`

/** One picture per step of the round. */
export const ICONS = [
  `${ground}${target}${flight('M8 10h14m-4-4 4 4-4 4M8 20h9m-3-3 3 3-3 3', WARN)}${flight('M51 28V8m-5 0h10', TARGET)}`,
  `${ground}${flight('M10 34 34 10m-9 1 9-1-1 9')}${flight('M24 34a14 14 0 0 0-4-10', WARN)}${ball(10, 34)}`,
  `${ground}${target}${flight('M6 34Q28-12 51 31')}${ball(51, 30)}`,
  `${ground}${target}${flight('M6 34Q20 0 34 32')}${ball(34, 31)}${flight('M36 24h12m-4-4 4 4-4 4', WARN)}`,
]

/** Text for the Records page (web/records.mjs). Locked hints never contain item titles or descriptions. */
export const RECORDS_TEXT = {
  en: {
    title: 'Records',
    close: 'Close',
    newLabel: 'NEW',
    lockedAria: (hint) => `Locked: ${hint}`,
    shelves: {
      levels: 'Levels',
      shots: 'Notable Shots',
      mastery: 'Wind and Course',
    },
    items: {
      'level.1': { name: 'Level 1', desc: 'Landed inside target 1.', hint: 'Hit the green zone in stage #1' },
      'level.2': { name: 'Level 2', desc: 'Landed inside target 2.', hint: 'Hit the green zone in stage #2' },
      'level.3': { name: 'Level 3', desc: 'Landed inside target 3.', hint: 'Hit the green zone in stage #3' },
      'level.4': { name: 'Level 4', desc: 'Landed inside target 4.', hint: 'Hit the green zone in stage #4' },
      'level.5': { name: 'Level 5', desc: 'Landed inside target 5.', hint: 'Hit the green zone in stage #5' },
      'shot.first_try': { name: 'First-Try Hit', desc: 'Cleared a stage on the opening throw.', hint: 'Score a hit on throw #1' },
      'shot.bullseye': { name: 'Bullseye', desc: 'Landed within 0.35 m of the target centre.', hint: 'Strike within 0.35 m of centre' },
      'shot.high_arc': { name: 'High Arc', desc: 'Scored a hit at 65 degrees or steeper.', hint: 'Hit the target at 65 deg or higher' },
      'shot.low_arc': { name: 'Low Arc', desc: 'Scored a hit at 30 degrees or flatter.', hint: 'Hit the target at 30 deg or lower' },
      'feat.headwind': { name: 'Against the Wind', desc: 'Scored a hit against a leftward wind.', hint: 'Hit a target while wind blows left' },
      'feat.tailwind': { name: 'Riding the Wind', desc: 'Scored a hit carried by a rightward wind.', hint: 'Hit a target while wind blows right' },
      'feat.all_levels': { name: 'Full Course', desc: 'Cleared all five stages of the course.', hint: 'Clear every stage in the set' },
    },
  },
  ja: {
    title: '記録',
    close: '閉じる',
    newLabel: '新',
    lockedAria: (hint) => `まだ: ${hint}`,
    shelves: {
      levels: '面の攻略',
      shots: '技のある一投',
      mastery: '風と全制覇',
    },
    items: {
      'level.1': { name: '面 1', desc: '1 番目の的を攻略した。', hint: '1 つ目の緑の的へ球を落とす' },
      'level.2': { name: '面 2', desc: '2 番目の的を攻略した。', hint: '2 つ目の緑の的へ球を落とす' },
      'level.3': { name: '面 3', desc: '3 番目の的を攻略した。', hint: '3 つ目の緑の的へ球を落とす' },
      'level.4': { name: '面 4', desc: '4 番目の的を攻略した。', hint: '4 つ目の緑の的へ球を落とす' },
      'level.5': { name: '面 5', desc: '5 番目の的を攻略した。', hint: '5 つ目の緑の的へ球を落とす' },
      'shot.first_try': { name: '一投必中', desc: '最初の 1 投だけで的に入れた。', hint: '1 投目で的の中へ落とす' },
      'shot.bullseye': { name: 'ど真ん中', desc: '的の中心から 0.35 m 以内に落とした。', hint: '中心との差 0.35 m 以内で当てる' },
      'shot.high_arc': { name: '高い放物線', desc: '65 度以上の高い角度で的に入れた。', hint: '角度 65 以上で的へ落とす' },
      'shot.low_arc': { name: '低い弾道', desc: '30 度以下の低い角度で的に入れた。', hint: '角度 30 以下で的へ落とす' },
      'feat.headwind': { name: '向かい風の攻略', desc: '左向きの風に逆らって的に入れた。', hint: '左へ押す風の面を当てる' },
      'feat.tailwind': { name: '追い風の攻略', desc: '右向きの風を読んで的に入れた。', hint: '右へ押す風の面を当てる' },
      'feat.all_levels': { name: '全面制覇', desc: '全 5 つの的をすべて攻略した。', hint: '用意された的をすべて当てる' },
    },
  },
}
