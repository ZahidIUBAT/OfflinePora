// Class 3 BGS · Section 5 — drawn pictures (no photos): continent scenes (300×200) and landform tiles (120×80).
const INK = '#14304f';
const s = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

const kangarooShape = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-30 30 C-60 34 -80 44 -96 60 C-78 52 -58 46 -36 44Z" fill="#b5651d" ${s}/>
  <path d="M-36 44 C-44 14 -30 -16 -6 -24 C10 -30 20 -42 22 -58 L30 -64 L28 -50 C40 -46 46 -40 44 -34 C36 -32 30 -30 26 -24 C24 -6 20 16 10 30 C2 42 -20 50 -36 44Z" fill="#c8743a" ${s}/>
  <path d="M22 -58 L18 -76 L28 -62Z M28 -60 L30 -78 L34 -60Z" fill="#c8743a" ${s}/>
  <circle cx="32" cy="-46" r="2.5" fill="${INK}"/>
  <path d="M8 -4 C14 2 14 10 8 14" fill="none" ${s}/>
  <path d="M-10 6 C-4 8 2 14 0 20 C-6 22 -12 16 -10 6Z" fill="#e0a070" ${s}/>
  <circle cx="-3" cy="6" r="5" fill="#d98a52" ${s}/><circle cx="-1" cy="5" r="1.2" fill="${INK}"/>
  <path d="M-6 40 L18 40 L22 46 L-6 46Z" fill="#a85a1a" ${s}/>
</g>`;

const PENG = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
  <ellipse cx="0" cy="0" rx="18" ry="30" fill="#1d2b3a" ${s}/>
  <ellipse cx="0" cy="6" rx="12" ry="22" fill="#fff"/>
  <circle cx="0" cy="-22" r="13" fill="#1d2b3a" ${s}/>
  <circle cx="-4" cy="-24" r="2.5" fill="#fff"/><circle cx="5" cy="-24" r="2.5" fill="#fff"/>
  <path d="M-1 -18 L9 -16 L-1 -13Z" fill="#f2a43a" ${s}/>
  <path d="M-8 30 L-2 30 M2 30 L8 30" stroke="#f2a43a" stroke-width="5" stroke-linecap="round"/>
  <path d="M-17 -6 C-26 4 -24 14 -18 18" fill="#1d2b3a" ${s}/><path d="M17 -6 C26 4 24 14 18 18" fill="#1d2b3a" ${s}/>
</g>`;

export const SCENE = {
  asia: () => `<rect width="300" height="200" fill="#cfe7f7"/>
    <g fill="#fff" ${s}><path d="M30 40 q10 -14 24 -4 q14 -6 18 6 q10 2 6 10 h-48 q-8 -6 0 -12Z"/></g>
    <path d="M0 200 L70 120 L110 150 L170 30 L230 130 L262 105 L300 150 V200Z" fill="#8a99a8" ${s}/>
    <path d="M170 30 L150 70 L160 66 L170 78 L182 64 L192 72Z" fill="#fff" ${s}/>
    <path d="M70 120 L60 134 L72 130 L80 136Z M262 105 L254 118 L266 114 L272 120Z" fill="#fff" ${s}/>
    <path d="M170 30 V8" ${s}/><path d="M170 8 L190 13 L170 18Z" fill="#e4572e" ${s}/>
    <rect x="0" y="182" width="300" height="18" fill="#6aa66b"/>
    <text x="150" y="196" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="Noto Serif Bengali, serif">মাউন্ট এভারেস্ট</text>`,
  africa: () => `<rect width="300" height="200" fill="#fde8b0"/>
    <circle cx="245" cy="45" r="24" fill="#f6b73c" ${s}/>
    <path d="M0 130 Q60 95 120 125 T240 115 T300 120 V200 H0Z" fill="#f0c36a" ${s}/>
    <path d="M0 165 Q80 135 160 160 T300 150 V200 H0Z" fill="#e2a94c" ${s}/>
    <g transform="translate(150 118)"><path d="M-30 0 C-28 -14 -14 -18 -6 -10 C0 -22 14 -22 18 -8 C22 -14 30 -26 36 -30 L42 -26 C38 -18 34 -6 30 4 L28 26 M22 6 L22 26 M-24 4 L-26 26 M-16 6 L-14 26" fill="none" ${s}/>
      <path d="M-30 0 C-28 -14 -14 -18 -6 -10 C0 -22 14 -22 18 -8 C24 -4 28 2 26 8 C10 12 -14 12 -30 6Z" fill="#a8743f" ${s}/>
      <circle cx="39" cy="-29" r="5" fill="#a8743f" ${s}/></g>
    <text x="150" y="192" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" font-family="Noto Serif Bengali, serif">সাহারা মরুভূমি</text>`,
  namerica: () => `<rect width="300" height="200" fill="#dbeefa"/>
    <g fill="#fff">${[20, 70, 120, 200, 260].map((x, i) => `<circle cx="${x}" cy="${20 + (i % 3) * 18}" r="3"/>`).join('')}</g>
    <path d="M0 150 Q150 130 300 150 V200 H0Z" fill="#fff" ${s}/>
    <path d="M40 152 A62 62 0 0 1 164 152Z" fill="#f4fbff" ${s}/>
    <path d="M54 130 H150 M68 110 H136 M86 96 H118 M102 152 V130 M78 130 V110 M126 130 V110 M102 110 V96" fill="none" stroke="${INK}" stroke-width="1.8"/>
    <path d="M86 152 A16 18 0 0 1 118 152Z" fill="#355" ${s}/>
    <g transform="translate(222 120)"><path d="M-26 50 C-26 20 -14 6 0 6 C14 6 26 20 26 50Z" fill="#c0392b" ${s}/>
      <circle cx="0" cy="-8" r="22" fill="#d8c4a0" ${s}/><circle cx="0" cy="-7" r="14" fill="#e6b088" ${s}/>
      <circle cx="-5" cy="-9" r="2" fill="${INK}"/><circle cx="5" cy="-9" r="2" fill="${INK}"/><path d="M-4 -2 Q0 1 4 -2" fill="none" stroke="${INK}" stroke-width="2"/></g>
    <text x="150" y="192" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" font-family="Noto Serif Bengali, serif">বরফের ঘর (ইগলু) আর এস্কিমো শিশু</text>`,
  samerica: () => `<rect width="300" height="200" fill="#d7f0d0"/>
    ${[[20, 60], [70, 40], [240, 50], [285, 70]].map(([x, y]) => `<path d="M${x} 200 V${y + 40}" stroke="#7a5230" stroke-width="8"/><circle cx="${x}" cy="${y + 20}" r="30" fill="#3e8e41" ${s}/>`).join('')}
    <path d="M0 150 Q150 135 300 150 V200 H0Z" fill="#6fb3c9" ${s}/>
    <path d="M30 160 C70 120 110 190 150 150 S230 120 262 150 C270 158 282 156 288 148" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M30 160 C70 120 110 190 150 150 S230 120 262 150 C270 158 282 156 288 148" fill="none" stroke="#5d7a2a" stroke-width="10" stroke-linecap="round"/>
    <path d="M30 160 C70 120 110 190 150 150 S230 120 262 150" fill="none" stroke="#2f3f14" stroke-width="3" stroke-dasharray="4 9" stroke-linecap="round"/>
    <circle cx="288" cy="148" r="9" fill="#5d7a2a" ${s}/><circle cx="291" cy="145" r="2" fill="${INK}"/>
    <text x="150" y="192" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" font-family="Noto Serif Bengali, serif">বৃহদাকার সাপ এনাকোন্ডা</text>`,
  antarctica: () => `<rect width="300" height="200" fill="#e6f3fb"/>
    <path d="M0 120 L40 90 L80 110 L130 80 L180 112 L240 86 L300 115 V200 H0Z" fill="#fff" ${s}/>
    <path d="M0 160 Q150 140 300 160 V200 H0Z" fill="#d6ecf5" ${s}/>
    ${PENG(110, 138, 1.15)}${PENG(160, 146, .9)}${PENG(200, 152, .6)}
    <text x="150" y="194" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" font-family="Noto Serif Bengali, serif">বরফে ঢাকা মহাদেশে পেঙ্গুইন</text>`,
  europe: () => `<rect width="300" height="200" fill="#d8ecfb"/>
    <path d="M0 60 L60 30 L120 60 L180 20 L250 55 L300 40 V200 H0Z" fill="#b8c8d8" ${s}/>
    <path d="M0 200 L0 90 L300 170 V200Z" fill="#fff" ${s}/>
    ${[[30, 100], [60, 110], [250, 150]].map(([x, y]) => `<path d="M${x} ${y - 34} L${x - 14} ${y} H${x + 14}Z" fill="#2f6f4a" ${s}/>`).join('')}
    <g transform="translate(150 128) rotate(15)">
      <path d="M-40 26 L44 26" stroke="#e4572e" stroke-width="5" stroke-linecap="round"/>
      <path d="M-6 0 L-14 24 M6 0 L12 24" ${s}/>
      <path d="M-10 -26 L10 -26 L8 2 L-8 2Z" fill="#2a6fdb" ${s}/>
      <circle cx="0" cy="-36" r="9" fill="#e6b088" ${s}/><path d="M-9 -38 Q0 -50 9 -38Z" fill="#e4572e" ${s}/>
      <path d="M-10 -20 L-26 4 M10 -20 L26 6" ${s}/><path d="M-26 4 L-30 26 M26 6 L32 26" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <text x="150" y="194" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" font-family="Noto Serif Bengali, serif">বরফে স্কিইং — উত্তরে খুব ঠান্ডা</text>`,
  oceania: () => `<rect width="300" height="200" fill="#fde2c4"/>
    <circle cx="60" cy="45" r="22" fill="#f6b73c" ${s}/>
    <path d="M0 150 Q150 130 300 150 V200 H0Z" fill="#d98b4a" ${s}/>
    <path d="M250 150 V100" stroke="#7a5230" stroke-width="7"/><circle cx="250" cy="92" r="22" fill="#7fae5b" ${s}/>
    ${kangarooShape(170, 116, .9)}
    <text x="150" y="192" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}" font-family="Noto Serif Bengali, serif">ক্যাঙ্গারু ও তার ছানা</text>`,
};

export const LANDFORM = {
  plain: () => `<rect width="120" height="80" fill="#d7eef7"/><rect y="50" width="120" height="30" fill="#8cc56a" ${s}/>
    <path d="M10 64 H40 M60 70 H100 M30 58 H50" stroke="#5d8f3e" stroke-width="2"/>`,
  plateau: () => `<rect width="120" height="80" fill="#d7eef7"/><path d="M0 80 V66 L22 30 H96 L120 66 V80Z" fill="#c69a5a" ${s}/>
    <path d="M22 30 H96" stroke="#6aa66b" stroke-width="5"/>`,
  hill: () => `<rect width="120" height="80" fill="#d7eef7"/><path d="M0 80 Q30 34 60 62 Q86 30 120 70 V80Z" fill="#6aa66b" ${s}/>`,
  mountain: () => `<rect width="120" height="80" fill="#d7eef7"/><path d="M0 80 L40 14 L64 50 L86 22 L120 80Z" fill="#8a99a8" ${s}/>
    <path d="M40 14 L32 28 L42 26 L48 32Z M86 22 L80 32 L88 30 L92 34Z" fill="#fff" ${s}/>`,
  desert: () => `<rect width="120" height="80" fill="#fde8b0"/><circle cx="96" cy="20" r="11" fill="#f6b73c" ${s}/>
    <path d="M0 62 Q30 40 60 58 T120 54 V80 H0Z" fill="#f0c36a" ${s}/>`,
};
