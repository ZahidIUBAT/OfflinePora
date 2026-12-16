// Class 1 Math · Section 1 · তুলনা করি — picture library ("টুটুর খেলনা-বাক্স").
// Every object is drawn in a 120×120 box standing on the line y = 116, centred on x = 60, so pairs line up.
// draw(name, opts) → inner SVG markup (for scenes); pic(name, opts) → a full <svg> (for HTML).
export const INK = '#2a2246';
export const C = {
  ink: INK, coral: '#ff5f6d', sun: '#ffc53d', mint: '#22b8a0', grape: '#7c5cff', sky: '#4fb3ff',
  cream: '#fff6d8', water: '#7cc8ff', leaf: '#3fae4a', leafDark: '#2b8a3a', clay: '#c8643c', wood: '#b87442',
  tutu: '#c7bbff', tutuDark: '#a796f5', pink: '#ffb3c1',
};
const O = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let uid = 0;
const num = (v, d) => (v === undefined || v === '' || Number.isNaN(+v) ? d : +v);
// scale an object about its foot point (60,116)
const sc = (s, inner) => (s === 1 ? inner : `<g transform="translate(60 116) scale(${s}) translate(-60 -116)">${inner}</g>`);
const dots = (cx, cy, rx, ry, n, fill, r = 2.6, seed = 3) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 137.5 + seed * 31) * Math.PI / 180, k = Math.sqrt((i + .5) / n);
    o += `<circle cx="${(cx + Math.cos(a) * rx * k).toFixed(1)}" cy="${(cy + Math.sin(a) * ry * k).toFixed(1)}" r="${r}" fill="${fill}"/>`;
  }
  return o;
};
const FOOD = {
  rice: ['#fff3cf', '#e2cf9a'], shak: ['#45b54f', '#27843a'], dal: ['#ff8a73', '#dd5a47'], flower: ['#ffd23d', '#9b59d0'],
};

const D = {
  glass({ level = .7 }) {
    const id = `cg${++uid}`, top = 112 - level * 94;
    const path = 'M28 14 H92 L85 110 Q84 116 78 116 H42 Q36 116 35 110 Z';
    return `<clipPath id="${id}"><path d="${path}"/></clipPath>
      <path d="${path}" fill="#eef8ff"/>
      <rect class="water" clip-path="url(#${id})" x="20" y="${top.toFixed(1)}" width="80" height="120" fill="${C.water}"/>
      <rect class="water-top" clip-path="url(#${id})" x="20" y="${top.toFixed(1)}" width="80" height="5" fill="#b8e2ff"/>
      <path d="${path}" fill="none" ${O()}/>
      <path d="M38 24 L42 100" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
  },
  bottle({ level = .7 }) {
    const id = `cb${++uid}`, top = 114 - level * 70;
    const path = 'M44 22 H76 V36 Q90 44 90 58 V108 Q90 116 82 116 H38 Q30 116 30 108 V58 Q30 44 44 36 Z';
    return `<clipPath id="${id}"><path d="${path}"/></clipPath>
      <path d="${path}" fill="#eef8ff"/>
      <rect class="water" clip-path="url(#${id})" x="20" y="${top.toFixed(1)}" width="80" height="120" fill="${C.water}"/>
      <path d="${path}" fill="none" ${O()}/>
      <rect x="42" y="6" width="36" height="17" rx="4" fill="${C.mint}" ${O()}/>
      <path d="M38 62 V100" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
  },
  bowl({ heap = .6, food = 'rice', color = '#ffffff' }) {
    const [f, d] = FOOD[food] || FOOD.rice, h = 8 + heap * 44;
    return `<path d="M18 72 Q20 ${72 - h * 1.3} 60 ${72 - h} Q100 ${72 - h * 1.3} 102 72 Z" fill="${f}" ${O()}/>
      <g>${dots(60, 72 - h * .45, 30, h * .32, 12 + Math.round(heap * 12), d)}</g>
      <path d="M10 70 H110 Q108 114 60 114 Q12 114 10 70 Z" fill="${color}" ${O()}/>
      <path d="M26 84 Q60 98 94 84" fill="none" stroke="${food === 'shak' ? '#bfe9c4' : food === 'dal' ? '#ffc7cf' : '#c8e6ff'}" stroke-width="5" stroke-linecap="round"/>`;
  },
  plate({ heap = .6, food = 'flower' }) {
    const [f, d] = FOOD[food] || FOOD.flower, h = 6 + heap * 34;
    return `<path d="M22 96 Q26 ${96 - h * 1.25} 60 ${96 - h} Q94 ${96 - h * 1.25} 98 96 Z" fill="${f}" ${O(2.5)}/>
      <g>${dots(60, 96 - h * .45, 28, h * .3, 8 + Math.round(heap * 14), d, 3)}</g>
      <path d="M6 94 Q60 84 114 94 Q110 112 60 112 Q10 112 6 94 Z" fill="${C.clay}" ${O()}/>
      <path d="M20 99 Q60 92 100 99" fill="none" stroke="#e08a5c" stroke-width="4" stroke-linecap="round"/>`;
  },
  ball({ s = 1 }) {
    return sc(s, `<circle cx="60" cy="62" r="52" fill="#fff" ${O()}/>
      <path d="M60 44 L77 56 L71 76 H49 L43 56 Z" fill="${INK}"/>
      <path d="M60 44 V22 M77 56 L98 48 M71 76 L84 96 M49 76 L36 96 M43 56 L22 48" stroke="${INK}" stroke-width="3" fill="none"/>
      <path d="M48 12 L60 22 L72 12 M106 52 L98 48 L104 72 M92 104 L84 96 L66 112 M28 104 L36 96 L54 112 M14 52 L22 48 L16 72" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  },
  pencil({ len = 1, color = C.coral }) {
    const top = 116 - len * 108;
    return `<rect x="51" y="${top}" width="18" height="10" rx="3" fill="${C.pink}" ${O(2.5)}/>
      <rect x="51" y="${top + 9}" width="18" height="7" fill="#c9c9d6" ${O(2.5)}/>
      <rect x="51" y="${top + 16}" width="18" height="${Math.max(4, 96 - top - 16)}" fill="${color}" ${O(2.5)}/>
      <path d="M57 ${top + 18} V94" stroke="#fff" stroke-width="3" opacity=".6"/>
      <path d="M51 96 L60 116 L69 96 Z" fill="#f6d6a8" ${O(2.5)}/>
      <path d="M57.5 110 L60 116 L62.5 110 Z" fill="${INK}"/>`;
  },
  tree({ s = 1 }) {
    return sc(s, `<path d="M52 116 L55 70 H65 L68 116 Z" fill="${C.wood}" ${O()}/>
      <circle cx="40" cy="58" r="26" fill="${C.leaf}" ${O()}/><circle cx="80" cy="58" r="26" fill="${C.leaf}" ${O()}/>
      <circle cx="60" cy="38" r="30" fill="#5cc85f" ${O()}/>
      <circle cx="48" cy="34" r="5" fill="#9be38f"/><circle cx="74" cy="60" r="4" fill="#9be38f"/><circle cx="36" cy="62" r="4" fill="#9be38f"/>
      <path d="M30 116 H90" stroke="${C.leafDark}" stroke-width="5" stroke-linecap="round"/>`);
  },
  palm({ h = 1 }) {
    const top = 116 - h * 92;
    const fr = (dx, dy, c) => `<path d="M60 ${top} Q${60 + dx * .55} ${top + dy - 14} ${60 + dx} ${top + dy}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M60 ${top} Q${60 + dx * .55} ${top + dy - 14} ${60 + dx} ${top + dy}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`;
    return `<path d="M57 116 Q55 ${(top + 116) / 2} 58.5 ${top} H61.5 Q65 ${(top + 116) / 2} 63 116 Z" fill="#d9b27c" ${O(2.5)}/>
      ${fr(-30, 10, C.leaf)}${fr(30, 10, C.leaf)}${fr(-22, -6, '#5cc85f')}${fr(22, -6, '#5cc85f')}${fr(-4, -18, C.leaf)}${fr(-34, 26, '#5cc85f')}${fr(34, 26, '#5cc85f')}
      <circle cx="58" cy="${top + 8}" r="4" fill="${C.sun}" ${O(2)}/><circle cx="64" cy="${top + 9}" r="4" fill="${C.sun}" ${O(2)}/>`;
  },
  pillar({ h = 1 }) {
    const top = 116 - h * 100;
    return `<path d="M44 ${top + 6} V112 Q60 120 76 112 V${top + 6}" fill="${C.clay}" ${O()}/>
      <ellipse cx="60" cy="${top + 6}" rx="16" ry="6" fill="#e08a5c" ${O()}/>
      <path d="M50 ${top + 16} V108" stroke="#f0a77d" stroke-width="4" stroke-linecap="round"/>`;
  },
  ladder({ h = 1 }) {
    const top = 116 - h * 106;
    let rungs = '';
    for (let y = 108; y > top + 6; y -= 13) rungs += `<path d="M42 ${y} H78" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M42 ${y} H78" stroke="${C.wood}" stroke-width="3.5" stroke-linecap="round"/>`;
    return `${rungs}<rect x="34" y="${top}" width="9" height="${116 - top}" rx="3" fill="${C.wood}" ${O(2.5)}/><rect x="77" y="${top}" width="9" height="${116 - top}" rx="3" fill="${C.wood}" ${O(2.5)}/>`;
  },
  ruler({ len = 1 }) {
    const w = 18 + len * 96, x = 60 - w / 2;
    let t = '';
    for (let xx = x + 6, i = 0; xx < x + w - 3; xx += 6, i++) t += `<path d="M${xx} 50 v${i % 5 ? 6 : 11}" stroke="${INK}" stroke-width="1.6"/>`;
    return `<rect x="${x}" y="50" width="${w}" height="22" rx="3" fill="${C.sun}" ${O(2.5)}/>${t}`;
  },
  gbottle({ s = 1 }) {
    return sc(s, `<path d="M50 8 H70 V34 Q86 44 86 62 V108 Q86 116 78 116 H42 Q34 116 34 108 V62 Q34 44 50 34 Z" fill="#2f9a4a" ${O()}/>
      <rect x="48" y="4" width="24" height="10" rx="3" fill="${C.sun}" ${O(2.5)}/>
      <rect x="34" y="70" width="52" height="26" fill="${C.sun}" ${O(2.5)}/><path d="M44 83 H76" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M42 56 V64" stroke="#9fe0ae" stroke-width="5" stroke-linecap="round"/>`);
  },
  feather({ s = 1 }) {
    return sc(s, `<path d="M28 108 C40 70 70 30 100 14 C104 40 86 80 40 100 Z" fill="${C.pink}" ${O()}/>
      <path d="M22 116 C44 80 70 44 98 18" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M52 76 L64 82 M62 62 L76 66 M72 48 L86 50 M44 72 L36 62 M56 56 L50 46 M68 42 L64 32" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
  },
  jackfruit({ s = 1 }) {
    let bumps = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const x = 36 + c * 12 + (r % 2) * 6, y = 34 + r * 13; if (((x - 60) / 32) ** 2 + ((y - 66) / 46) ** 2 < .82) bumps += `<path d="M${x - 3} ${y + 2} L${x} ${y - 3} L${x + 3} ${y + 2}" fill="none" stroke="#7e8f2a" stroke-width="2" stroke-linecap="round"/>`; }
    return sc(s, `<path d="M58 22 Q56 12 62 6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="60" cy="68" rx="38" ry="48" fill="#b9c94a" ${O()}/>${bumps}
      <path d="M36 50 Q34 66 40 84" stroke="#e3ec98" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  },
  book({ s = 1 }) {
    return sc(s, `<path d="M14 74 L66 52 L108 70 L56 94 Z" fill="#ff8b96" ${O()}/>
      <path d="M14 74 V92 L56 112 V94 Z" fill="#fff" ${O()}/><path d="M56 94 V112 L108 88 V70 Z" fill="${C.coral}" ${O()}/>
      <path d="M20 82 L52 98 M20 88 L52 104" stroke="#ccc6dd" stroke-width="2"/>
      <path d="M48 70 L76 60" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
  },
  sunflower({ s = 1 }) {
    let p = '';
    for (let i = 0; i < 12; i++) p += `<ellipse cx="60" cy="26" rx="7" ry="15" fill="${C.sun}" ${O(2)} transform="rotate(${i * 30} 60 46)"/>`;
    return sc(s, `<path d="M60 64 Q56 92 60 116" fill="none" stroke="${C.leafDark}" stroke-width="6" stroke-linecap="round"/>
      <path d="M59 96 Q38 80 26 94 Q42 106 59 98 Z" fill="${C.leaf}" ${O(2.5)}/>
      ${p}<circle cx="60" cy="46" r="14" fill="#8a5a2b" ${O(2.5)}/>${dots(60, 46, 9, 9, 8, '#5a3a1a', 1.8)}`);
  },
  mango({ s = 1 }) {
    return sc(s, `<path d="M62 26 C96 26 104 70 88 96 C76 116 44 118 32 100 C20 82 30 62 44 50 C52 42 50 26 62 26 Z" fill="#ffb02e" ${O()}/>
      <path d="M78 40 C90 52 92 74 84 90" fill="none" stroke="#ff8a1f" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <path d="M62 26 Q62 16 66 10" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M66 14 Q84 4 94 14 Q80 24 66 14 Z" fill="${C.leaf}" ${O(2.5)}/>
      <path d="M44 62 Q40 72 44 82" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`);
  },
  eggplant({ s = 1 }) {
    return sc(s, `<path d="M58 34 C84 34 92 64 88 88 C84 112 40 118 34 96 C28 76 40 66 44 52 C47 40 50 34 58 34 Z" fill="#7b3fb0" ${O()}/>
      <path d="M42 30 Q58 20 76 32 Q66 44 58 40 Q50 44 42 30 Z" fill="${C.leaf}" ${O(2.5)}/>
      <path d="M58 26 V12" stroke="${C.leafDark}" stroke-width="6" stroke-linecap="round"/>
      <path d="M48 64 Q42 78 46 92" stroke="#b88be0" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  },
  lamppost() {
    return `<rect x="30" y="20" width="9" height="92" fill="#8b8fa8" ${O(2.5)}/><path d="M34 22 Q36 8 62 10 H82" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M34 22 Q36 8 62 10 H82" fill="none" stroke="#8b8fa8" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M68 10 H96 L90 18 H74 Z" fill="${C.sun}" ${O(2.5)}/><rect x="24" y="108" width="21" height="8" rx="2" fill="#6f7390" ${O(2.5)}/>`;
  },
  rickshaw() {
    return `<circle cx="24" cy="98" r="15" fill="none" ${O(4)}/><circle cx="92" cy="98" r="15" fill="none" ${O(4)}/>
      <circle cx="24" cy="98" r="3" fill="${INK}"/><circle cx="92" cy="98" r="3" fill="${INK}"/>
      <path d="M24 98 L46 72 H62 M46 72 L58 98 M24 98 H58" fill="none" ${O(3)}/>
      <path d="M66 40 Q74 18 104 26 L106 70 H70 Z" fill="${C.coral}" ${O()}/>
      <rect x="66" y="66" width="40" height="12" rx="3" fill="${C.sun}" ${O(2.5)}/><path d="M92 78 V98 M70 78 L60 98" stroke="${INK}" stroke-width="3"/>
      <circle cx="44" cy="40" r="8" fill="#a8744d" ${O(2.5)}/><path d="M40 50 L46 72 M44 52 L30 62 L40 66 M46 72 L36 88" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M38 48 H52 V66 H40 Z" fill="#fff" ${O(2.5)}/>`;
  },
  car({ color = C.coral }) {
    return `<path d="M8 96 V78 Q8 70 18 68 L34 48 Q38 42 48 42 H76 Q84 42 90 50 L102 66 Q112 68 112 78 V96 Z" fill="${color}" ${O()}/>
      <path d="M40 66 L50 52 H62 V66 Z M68 66 V52 H80 L88 66 Z" fill="#cdeeff" ${O(2.5)}/>
      <circle cx="32" cy="98" r="12" fill="#3b3550" ${O()}/><circle cx="88" cy="98" r="12" fill="#3b3550" ${O()}/><circle cx="32" cy="98" r="4" fill="#ddd"/><circle cx="88" cy="98" r="4" fill="#ddd"/>
      <rect x="100" y="74" width="10" height="6" rx="2" fill="${C.sun}"/>`;
  },
  bus() {
    return `<rect x="6" y="40" width="108" height="58" rx="10" fill="${C.sky}" ${O()}/>
      <rect x="14" y="50" width="20" height="18" rx="3" fill="#e9f6ff" ${O(2.5)}/><rect x="40" y="50" width="20" height="18" rx="3" fill="#e9f6ff" ${O(2.5)}/><rect x="66" y="50" width="20" height="18" rx="3" fill="#e9f6ff" ${O(2.5)}/><rect x="92" y="50" width="16" height="30" rx="3" fill="#e9f6ff" ${O(2.5)}/>
      <path d="M6 78 H92" stroke="${C.sun}" stroke-width="6"/><circle cx="30" cy="100" r="11" fill="#3b3550" ${O()}/><circle cx="90" cy="100" r="11" fill="#3b3550" ${O()}/>`;
  },
  // the mascot: টুটু, a lavender baby elephant with a sunflower cap (viewBox 0 0 120 120 like the rest)
  tutu({ mood = 'happy' }) {
    const mouth = mood === 'wow' ? `<ellipse cx="66" cy="72" rx="5" ry="6" fill="#7a2a45" ${O(2)}/>` : `<path d="M58 70 Q66 78 74 70" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    return `<g class="tt">
      <g class="tt-body"><ellipse cx="60" cy="96" rx="34" ry="20" fill="${C.tutu}" ${O()}/>
        <rect x="34" y="98" width="15" height="18" rx="6" fill="${C.tutu}" ${O()}/><rect x="71" y="98" width="15" height="18" rx="6" fill="${C.tutu}" ${O()}/>
        <path d="M37 113 h9 M74 113 h9" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
      <g class="tt-ear tt-ear-l"><ellipse cx="28" cy="52" rx="22" ry="25" fill="${C.tutuDark}" ${O()}/><ellipse cx="30" cy="53" rx="13" ry="16" fill="${C.pink}"/></g>
      <g class="tt-ear tt-ear-r"><ellipse cx="92" cy="52" rx="22" ry="25" fill="${C.tutuDark}" ${O()}/><ellipse cx="90" cy="53" rx="13" ry="16" fill="${C.pink}"/></g>
      <circle cx="60" cy="54" r="30" fill="${C.tutu}" ${O()}/>
      <g class="tt-trunk"><path d="M60 66 C58 84 64 96 78 94 C86 93 87 85 81 84" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M60 66 C58 84 64 96 78 94 C86 93 87 85 81 84" fill="none" stroke="${C.tutu}" stroke-width="9" stroke-linecap="round"/></g>
      <ellipse cx="48" cy="52" rx="6" ry="7.5" fill="#fff" ${O(2)}/><ellipse cx="72" cy="52" rx="6" ry="7.5" fill="#fff" ${O(2)}/>
      <circle cx="49" cy="54" r="3.6" fill="${INK}"/><circle cx="71" cy="54" r="3.6" fill="${INK}"/><circle cx="50.3" cy="52.4" r="1.3" fill="#fff"/><circle cx="72.3" cy="52.4" r="1.3" fill="#fff"/>
      <circle cx="40" cy="64" r="5" fill="${C.pink}" opacity=".8"/><circle cx="82" cy="64" r="5" fill="${C.pink}" opacity=".8"/>
      ${mouth}
      <path d="M38 34 Q60 12 82 34 Z" fill="${C.sun}" ${O()}/><path d="M78 32 Q92 30 96 36 L80 37 Z" fill="${C.mint}" ${O(2.5)}/><circle cx="60" cy="20" r="4.5" fill="${C.coral}" ${O(2)}/>
    </g>`;
  },
};

export const draw = (name, opts = {}) => (D[name] ? D[name](opts) : '');
export const pic = (name, opts = {}, label = '') =>
  `<svg class="pic pic-${name}" viewBox="0 0 120 120" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false">${draw(name, opts)}</svg>`;
// read options from data-* attributes: data-pic="glass" data-level=".8" data-food="shak" data-s=".6"
export const picFromData = (el) => {
  const o = {};
  for (const [k, v] of Object.entries(el.dataset)) if (k !== 'pic' && k !== 'label') o[k] = num(v, v);
  return pic(el.dataset.pic, o, el.dataset.label || '');
};
// hand-drawn tick and circle marks (no ✓ glyph: we draw it)
export const tickMark = () => `<svg class="mark mark-tick" viewBox="0 0 100 100" aria-hidden="true"><path d="M18 54 L42 78 L84 24" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 54 L42 78 L84 24" fill="none" stroke="${C.mint}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>`;
export const ringMark = () => `<svg class="mark mark-ring" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="50" rx="40" ry="38" fill="none" stroke="#fff" stroke-width="18"/><ellipse cx="50" cy="50" rx="40" ry="38" fill="none" stroke="${C.coral}" stroke-width="10" pathLength="1"/></svg>`;
