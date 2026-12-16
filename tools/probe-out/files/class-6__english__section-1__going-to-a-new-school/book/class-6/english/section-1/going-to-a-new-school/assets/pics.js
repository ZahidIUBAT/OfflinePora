// Class 6 English · Unit 1 · pictures (inline SVG, no emoji). Palette: railway maroon, cream paper, kingfisher blue.
export const MAROON = '#8c2f2a';
export const CREAM = '#fbf4e6';
export const BLUE = '#1f6fb2';
export const ORANGE = '#e8702a';
export const GREEN = '#2f8f4e';
export const YELLOW = '#f2b705';
export const INK = '#2a1f1d';

const person = (x, y, body, head = '#c98a5b', h = 1) => `
  <g transform="translate(${x} ${y}) scale(${h})">
    <circle cx="0" cy="-58" r="11" fill="${head}" stroke="${INK}" stroke-width="2"/>
    <rect x="-13" y="-46" width="26" height="46" rx="8" fill="${body}" stroke="${INK}" stroke-width="2"/>
    <rect x="-11" y="0" width="9" height="34" fill="#3d3a4a" stroke="${INK}" stroke-width="2"/>
    <rect x="2" y="0" width="9" height="34" fill="#3d3a4a" stroke="${INK}" stroke-width="2"/>
  </g>`;

// Monik the kingfisher: head-and-beak avatar for the mascot slot.
export const monikSvg = () => `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="48" fill="${CREAM}" stroke="${MAROON}" stroke-width="4"/>
  <path d="M26 56 Q30 30 56 28 Q72 30 76 48 Q74 70 52 76 Q34 74 26 56Z" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <path d="M46 52 Q52 46 60 52 Q62 66 52 72 Q44 66 46 52Z" fill="${ORANGE}" stroke="${INK}" stroke-width="2"/>
  <path d="M30 50 L4 56 L30 60Z" fill="${ORANGE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="50" cy="42" r="3.5" fill="${INK}"/>
  <path d="M58 36 Q68 30 74 40" fill="none" stroke="${YELLOW}" stroke-width="3" stroke-linecap="round"/>
  <path d="M36 72 L30 84 M42 74 L40 88" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round"/>
</svg>`;

// Intro hero: a school gate on the left, Monik carrying a ticket, a train on the right.
export const heroScene = () => `
<svg viewBox="0 0 640 400" role="img" aria-label="Monik the kingfisher flies between a school gate and a railway train.">
  <defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f5"/><stop offset="1" stop-color="${CREAM}"/></linearGradient></defs>
  <rect width="640" height="400" fill="url(#hsky)"/>
  <circle cx="560" cy="70" r="36" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>
  <!-- school -->
  <rect x="30" y="150" width="210" height="170" fill="#e9d6b8" stroke="${INK}" stroke-width="3"/>
  <rect x="30" y="130" width="210" height="26" fill="${MAROON}" stroke="${INK}" stroke-width="3"/>
  <text x="135" y="149" text-anchor="middle" font-size="16" font-family="Fredoka, sans-serif" font-weight="600" fill="#fff">Jagati High School</text>
  ${[0, 1, 2].map((i) => `<rect x="${52 + i * 64}" y="176" width="36" height="34" fill="#9dc9e8" stroke="${INK}" stroke-width="2"/>`).join('')}
  <rect x="100" y="250" width="60" height="70" fill="${MAROON}" stroke="${INK}" stroke-width="3"/>
  <path d="M96 252 L135 220 L174 252" fill="none" stroke="${INK}" stroke-width="3"/>
  <!-- track and train -->
  <rect x="270" y="318" width="360" height="8" fill="#6d6a66"/>
  <rect x="270" y="330" width="360" height="5" fill="#6d6a66"/>
  <rect x="300" y="236" width="300" height="82" rx="14" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <rect x="300" y="262" width="300" height="12" fill="${YELLOW}"/>
  ${[0, 1, 2, 3].map((i) => `<rect x="${322 + i * 68}" y="260" width="46" height="26" rx="4" fill="#dff1ff" stroke="${INK}" stroke-width="2"/>`).join('')}
  <circle cx="340" cy="324" r="12" fill="${INK}"/><circle cx="410" cy="324" r="12" fill="${INK}"/><circle cx="520" cy="324" r="12" fill="${INK}"/>
  <!-- Monik with a ticket -->
  <g transform="translate(300 90)">
    <path d="M0 40 Q30 4 70 18 Q100 30 96 56 Q60 78 0 40Z" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
    <path d="M60 30 Q74 10 90 18" fill="${ORANGE}" stroke="${INK}" stroke-width="2"/>
    <path d="M-2 40 L-40 46 L-2 52Z" fill="${ORANGE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="20" cy="30" r="4" fill="${INK}"/>
    <rect x="70" y="40" width="46" height="24" rx="3" fill="#fff" stroke="${INK}" stroke-width="2" transform="rotate(-12 93 52)"/>
    <line x1="78" y1="50" x2="108" y2="44" stroke="${MAROON}" stroke-width="2" transform="rotate(-12 93 52)"/>
  </g>
  <path d="M150 150 Q210 60 300 110" fill="none" stroke="${MAROON}" stroke-width="3" stroke-dasharray="8 8"/>
</svg>`;

// Lesson 1 · B: the school gate picture (book p.2).
export const gateScene = () => `
<svg viewBox="0 0 640 340" role="img" aria-label="A school building with a sign, Jagati High School, and a student walking to the gate.">
  <rect width="640" height="340" fill="#e7f1e4"/>
  <rect x="0" y="300" width="640" height="40" fill="#c9b99a"/>
  <rect x="40" y="70" width="560" height="200" fill="#f4e7cf" stroke="${INK}" stroke-width="3"/>
  <rect x="40" y="48" width="560" height="26" fill="${MAROON}" stroke="${INK}" stroke-width="3"/>
  <text x="320" y="67" text-anchor="middle" font-size="18" font-family="Fredoka, sans-serif" font-weight="600" fill="#fff">Jagati High School</text>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${70 + i * 106}" y="100" width="60" height="48" fill="#9dc9e8" stroke="${INK}" stroke-width="2"/>`).join('')}
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${70 + i * 106}" y="172" width="60" height="48" fill="#9dc9e8" stroke="${INK}" stroke-width="2"/>`).join('')}
  <rect x="270" y="200" width="100" height="70" fill="${MAROON}" stroke="${INK}" stroke-width="3"/>
  <rect x="290" y="226" width="60" height="44" fill="#5b1f1b" stroke="${INK}" stroke-width="2"/>
  <rect x="236" y="270" width="168" height="10" fill="#b8ad98" stroke="${INK}" stroke-width="2"/>
  ${person(470, 300, BLUE, '#c98a5b', 1.3)}
  <rect x="496" y="276" width="20" height="20" rx="3" fill="${ORANGE}" stroke="${INK}" stroke-width="2"/>
</svg>`;

// Lesson 1 · C: the school yard at playtime (the poem picture).
export const playgroundScene = () => `
<svg viewBox="0 0 640 320" role="img" aria-label="Children run and play in a school yard after lessons are over.">
  <rect width="640" height="320" fill="#dff1ff"/>
  <rect x="0" y="250" width="640" height="70" fill="#bfe3b3"/>
  <rect x="0" y="40" width="640" height="130" fill="#f4e7cf" stroke="${INK}" stroke-width="2"/>
  ${[0, 1, 2, 3].map((i) => `<rect x="${40 + i * 150}" y="70" width="90" height="60" fill="#9dc9e8" stroke="${INK}" stroke-width="2"/>`).join('')}
  <line x1="580" y1="40" x2="580" y2="0" stroke="${INK}" stroke-width="3"/>
  <path d="M580 4 L620 14 L580 24Z" fill="${GREEN}" stroke="${INK}" stroke-width="2"/>
  ${person(120, 230, BLUE, '#c98a5b', 1.1)}
  ${person(230, 220, ORANGE, '#8a5a2b', 1.2)}
  ${person(340, 236, GREEN, '#c98a5b', 1)}
  ${person(470, 226, YELLOW, '#8a5a2b', 1.15)}
  ${person(560, 240, BLUE, '#c98a5b', 1)}
  <circle cx="300" cy="280" r="12" fill="${ORANGE}" stroke="${INK}" stroke-width="2"/>
</svg>`;

// Lesson 3 · A3: the railway platform (book p.8). Hotspots are transparent rectangles on top of the art.
export const platformScene = () => `
<svg viewBox="0 0 640 400" role="img" aria-label="A busy railway platform: a train with open doors, a woman with a child, a porter with a load, and a crowd.">
  <rect width="640" height="400" fill="#e4e8ea"/>
  <rect x="0" y="330" width="640" height="70" fill="#c8c2b6" stroke="${INK}" stroke-width="2"/>
  <rect x="0" y="70" width="640" height="170" fill="#b9c8d3"/>
  <rect x="0" y="190" width="640" height="26" fill="${MAROON}"/>
  <rect x="0" y="210" width="640" height="16" fill="${YELLOW}"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${24 + i * 108}" y="92" width="80" height="62" rx="6" fill="${i % 2 ? '#2b3a46' : '#3c5566'}" stroke="${INK}" stroke-width="3"/>`).join('')}
  <rect x="0" y="62" width="640" height="16" fill="${BLUE}"/>
  <rect x="0" y="150" width="640" height="8" fill="#6d6a66"/>
  <rect x="290" y="0" width="22" height="330" fill="#6d6a66" stroke="${INK}" stroke-width="2"/>
  <rect x="520" y="0" width="22" height="330" fill="#6d6a66" stroke="${INK}" stroke-width="2"/>
  <g id="pl-family">${person(200, 350, BLUE, '#8a5a2b', 1.35)}${person(240, 356, ORANGE, '#c98a5b', 0.8)}</g>
  <g id="pl-porter">${person(400, 350, GREEN, '#8a5a2b', 1.3)}<rect x="382" y="282" width="40" height="30" fill="${ORANGE}" stroke="${INK}" stroke-width="2"/></g>
  <g id="pl-crowd">${person(560, 350, YELLOW, '#c98a5b', 1.2)}${person(610, 360, BLUE, '#8a5a2b', 1.1)}</g>
  <rect x="330" y="236" width="36" height="34" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <rect x="322" y="256" width="60" height="22" fill="${MAROON}" stroke="${INK}" stroke-width="2"/>
</svg>`;

// Topbar badge: a signal post with ten lamps; a lamp turns green for each finished activity.
export const signalBadge = (n, total) => {
  const lamps = Array.from({ length: total }, (_, i) => {
    const cx = 8 + (i % 5) * 4.4, cy = 10 + Math.floor(i / 5) * 9;
    return `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${i < n ? GREEN : '#c9c3b8'}" stroke="${INK}" stroke-width=".8"/>`;
  }).join('');
  return `<rect x="4" y="2" width="26" height="30" rx="5" fill="${INK}"/>${lamps}`;
};

// Hotspot overlay for the platform: transparent boxes over the three figure groups and the train.
export const HOT_BOXES = {
  family: [170, 230, 110, 130],
  porter: [368, 270, 90, 110],
  train: [0, 60, 640, 120],
  crowd: [530, 280, 110, 110],
};
