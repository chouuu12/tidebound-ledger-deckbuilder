// Procedural SVG art: every card scene, creature and the lighthouse keeper
// are drawn from shapes at render time. No image files, no network.

const sky = (a, b) => `<defs><linearGradient id="g${a}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
const waves = (c, y = 66) => [0, 1, 2].map((i) =>
  `<path d="M-10 ${y + i * 9} Q 25 ${y - 8 + i * 9} 55 ${y + i * 9} T 120 ${y + i * 9} T 185 ${y + i * 9}"
   fill="none" stroke="${c}" stroke-width="3.4" opacity="${0.85 - i * 0.22}" stroke-linecap="round"/>`).join('');
const moon = (x = 128, y = 24, r = 13) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9b0"/><circle cx="${x - 5}" cy="${y - 4}" r="${r - 3}" fill="#0d4258" opacity=".35"/>`;
const stars = () => [[18, 16], [46, 30], [82, 12], [108, 40], [150, 48], [30, 48]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#cfeef2" opacity=".8"/>`).join('');

const SCENES = {
  harpoon: () => `${moon()}${waves('#3fa8b8')}<path d="M28 78 L118 18" stroke="#e8d9ae" stroke-width="5" stroke-linecap="round"/>
    <path d="M118 18 l-16 2 8 10z M104 30 l-14 1 7 9z" fill="#cfd8dc"/><circle cx="52" cy="60" r="4" fill="#ffd98c"/>`,
  hull: () => `${stars()}<path d="M20 84 Q80 60 140 84 L128 98 Q80 84 32 98z" fill="#8a5a2b"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${34 + i * 26} 80 l4 14" stroke="#5c3a16" stroke-width="4"/>`).join('')}${waves('#2b7f92', 88)}`,
  wave: () => `${moon(36, 26, 12)}<path d="M6 92 Q30 30 84 26 Q126 24 118 58 Q112 82 88 74 Q104 52 84 44 Q44 40 34 92z" fill="#1fb6c4" opacity=".92"/>
    <path d="M6 92 Q60 76 154 92 L154 104 L6 104z" fill="#0a5560"/>`,
  hook: () => `${stars()}${waves('#3fa8b8')}<path d="M84 6 v44 q0 26 -24 26 q-20 0 -20 -18" fill="none" stroke="#d9a84e" stroke-width="7" stroke-linecap="round"/>
    <path d="M40 58 l-8 -14 16 4z" fill="#d9a84e"/>`,
  lash: () => `${moon()}<path d="M14 88 Q70 10 146 34" fill="none" stroke="#7fe8dc" stroke-width="6" stroke-linecap="round"/>
    <path d="M14 96 Q80 34 150 62" fill="none" stroke="#1fb6c4" stroke-width="5" stroke-linecap="round"/>${waves('#2b7f92', 92)}`,
  anchor: () => `${stars()}<g stroke="#d9a84e" stroke-width="7" fill="none" stroke-linecap="round">
    <circle cx="80" cy="20" r="9"/><path d="M80 29 v52 M48 44 h64 M34 62 q4 26 46 26 q42 0 46 -26"/></g>
    <path d="M34 62 l-4 -16 16 6z M126 62 l4 -16 -16 6z" fill="#d9a84e"/>${waves('#2b7f92', 94)}`,
  undertow: () => `${moon(130, 22, 11)}<path d="M10 40 Q80 96 150 40 Q80 66 10 40z" fill="#14616c"/>
    <path d="M22 62 Q80 104 138 62" fill="none" stroke="#7fe8dc" stroke-width="5" stroke-linecap="round"/>${waves('#1fb6c4', 88)}`,
  dart: () => `${stars()}<path d="M22 84 L122 26" stroke="#e8d9ae" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M122 26 l-20 0 8 12z" fill="#9dff57"/><circle cx="132" cy="20" r="6" fill="#3d7a1e"/><circle cx="40" cy="72" r="5" fill="#3d7a1e" opacity=".7"/>`,
  cut: () => `${moon()}<path d="M30 90 Q60 20 138 14 Q96 44 66 96z" fill="#cfeef2"/><path d="M30 90 Q60 20 138 14" fill="none" stroke="#fff" stroke-width="3"/>${waves('#2b7f92', 94)}`,
  barnacle: () => `${stars()}${[46, 80, 114].map((x, i) => `<path d="M${x - 20} 96 Q${x} ${44 + i * 6} ${x + 20} 96z" fill="#b8a888"/>
    <circle cx="${x}" cy="${70 + i * 6}" r="7" fill="#6e5c3a"/>`).join('')}${waves('#3fa8b8', 92)}`,
  ink: () => `${stars()}<ellipse cx="80" cy="52" rx="34" ry="40" fill="#241040"/><ellipse cx="80" cy="52" rx="34" ry="40" fill="none" stroke="#7a4fd0" stroke-width="3"/>
    ${[-24, -8, 8, 24].map((dx) => `<path d="M${80 + dx} 86 q${dx} 14 ${dx * 1.6} 6" fill="none" stroke="#7a4fd0" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <circle cx="68" cy="46" r="5" fill="#c6ff7a"/><circle cx="92" cy="46" r="5" fill="#c6ff7a"/>`,
  keel: () => `${moon(34, 24, 11)}<path d="M16 30 Q80 108 144 30 L132 24 Q80 84 28 24z" fill="#8a5a2b"/>${waves('#1fb6c4', 78)}`,
  storm: () => `<path d="M86 4 L52 56 h24 L62 100 L112 40 H86z" fill="#ffd94e" stroke="#d9a84e" stroke-width="2"/>${waves('#3fa8b8', 90)}${stars()}`,
  bell: () => `${stars()}<path d="M80 12 v10 M52 78 q0 -44 28 -44 q28 0 28 44 l8 12 H44z" fill="#b08a3e"/>
    <circle cx="80" cy="96" r="8" fill="#7a5a1e"/>${waves('#2b7f92', 94)}`,
  tooth: () => `${moon()}<path d="M58 8 Q96 30 88 96 Q72 62 52 40 Q44 20 58 8z" fill="#fdf3d8"/><path d="M58 8 Q96 30 88 96" fill="none" stroke="#d9c48f" stroke-width="3"/>${waves('#2b7f92', 94)}`,
  knife: () => `${stars()}<path d="M36 92 L108 22 q16 -12 18 2 Q110 60 58 96z" fill="#8ff2e8" opacity=".9"/>
    <path d="M36 92 l-12 8 6 6 12 -8z" fill="#7a5a1e"/>`,
  net: () => `${moon(132, 22, 11)}<g stroke="#e8d9ae" stroke-width="2.4" opacity=".9">
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${26 + i * 27} 14 Q${40 + i * 27} 60 ${26 + i * 27} 100" fill="none"/>`).join('')}
    ${[0, 1, 2, 3].map((i) => `<path d="M18 ${26 + i * 22} Q80 ${40 + i * 22} 142 ${26 + i * 22}" fill="none"/>`).join('')}</g>`,
  coral: () => `${stars()}<g stroke="#ff8a7a" stroke-width="8" fill="none" stroke-linecap="round">
    <path d="M80 100 V44 M80 66 L52 40 M80 56 L110 30 M52 40 l-8 -16 M110 30 l6 -16"/></g>${waves('#2b7f92', 94)}`,
  lantern: () => `${stars()}<rect x="58" y="26" width="44" height="58" rx="8" fill="#33240c" stroke="#d9a84e" stroke-width="3"/>
    <ellipse cx="80" cy="55" rx="14" ry="20" fill="#ffd94e"/><circle cx="80" cy="55" r="30" fill="#ffd94e" opacity=".22"/>
    <path d="M66 26 q14 -18 28 0" fill="none" stroke="#d9a84e" stroke-width="4"/>`,
  wind: () => `${moon(36, 24, 11)}<g fill="none" stroke="#cfeef2" stroke-width="5" stroke-linecap="round">
    <path d="M16 44 H104 q20 0 12 -14 q-6 -10 -18 -4"/><path d="M10 70 H124 q20 0 12 14 q-6 10 -18 4"/></g>`,
  ward: () => `${stars()}<path d="M80 10 L124 26 v34 q0 34 -44 46 Q36 94 36 60 V26z" fill="#14616c" stroke="#7fe8dc" stroke-width="3"/>
    <path d="M80 26 v58 M54 44 h52" stroke="#ffe9b0" stroke-width="5" stroke-linecap="round"/>`,
  breath: () => `${moon()}<circle cx="52" cy="76" r="12" fill="none" stroke="#aee9ff" stroke-width="3"/>
    <circle cx="82" cy="56" r="9" fill="none" stroke="#aee9ff" stroke-width="3"/>
    <circle cx="106" cy="36" r="6" fill="none" stroke="#aee9ff" stroke-width="3"/>${waves('#2b7f92', 94)}`,
  chart: () => `<rect x="24" y="16" width="112" height="76" rx="6" fill="#ecd9a8"/>
    <path d="M34 76 Q62 40 92 58 T128 30" fill="none" stroke="#8c2f2f" stroke-width="3.4" stroke-dasharray="7 6"/>
    <circle cx="34" cy="76" r="5" fill="#14616c"/><path d="M122 24 l12 12 M134 24 l-12 12" stroke="#8c2f2f" stroke-width="4"/>`,
  fog: () => `${moon(128, 22, 12)}<g fill="#cfeef2" opacity=".75"><ellipse cx="56" cy="58" rx="48" ry="17"/>
    <ellipse cx="104" cy="74" rx="52" ry="16"/><ellipse cx="60" cy="88" rx="56" ry="14"/></g>`,
  bucket: () => `${stars()}<path d="M48 38 h64 l-8 58 H56z" fill="#8a5a2b"/><path d="M48 38 q32 -30 64 0" fill="none" stroke="#d9a84e" stroke-width="4"/>
    <path d="M52 58 h56" stroke="#5c3a16" stroke-width="5"/>${waves('#1fb6c4', 94)}`,
  plates: () => `${stars()}${[0, 1, 2].map((i) => `<rect x="${30 + i * 8}" y="${22 + i * 24}" width="100" height="20" rx="5"
    fill="#5b7c8c" stroke="#cfeef2" stroke-width="2"/>`).join('')}`,
  pact: () => `${stars()}<path d="M80 12 q26 34 26 52 a26 26 0 1 1 -52 0 q0 -18 26 -52z" fill="#8c1f2f"/>
    <circle cx="80" cy="68" r="9" fill="#241040"/>`,
  mirror: () => `${moon(80, 30, 16)}<ellipse cx="80" cy="82" rx="58" ry="16" fill="#14616c"/>
    <ellipse cx="80" cy="80" rx="40" ry="9" fill="#7fe8dc" opacity=".7"/>`,
  kelp: () => `${stars()}<g fill="none" stroke="#2e9e5b" stroke-width="9" stroke-linecap="round">
    <path d="M44 102 Q30 62 48 30"/><path d="M80 102 Q96 58 78 18"/><path d="M116 102 Q104 66 120 36"/></g>`,
  flare: () => `${stars()}<circle cx="104" cy="30" r="15" fill="#ffdf6b"/><circle cx="104" cy="30" r="28" fill="#ffdf6b" opacity=".25"/>
    <path d="M96 44 Q70 72 44 96" fill="none" stroke="#ff9a5c" stroke-width="5" stroke-linecap="round"/>${waves('#2b7f92', 96)}`,
  inkwell: () => `${stars()}<path d="M52 44 h56 l8 52 H44z" fill="#241040" stroke="#7a4fd0" stroke-width="3"/>
    <ellipse cx="80" cy="44" rx="28" ry="8" fill="#120826"/><path d="M96 12 q14 22 2 34" fill="none" stroke="#fdf3d8" stroke-width="6" stroke-linecap="round"/>`,
  heart: () => `${stars()}<path d="M80 94 Q28 60 36 32 Q42 12 64 18 Q78 22 80 34 Q82 22 96 18 Q118 12 124 32 Q132 60 80 94z" fill="#c62f3b"/>
    <path d="M44 58 Q80 44 116 58" fill="none" stroke="#7fe8dc" stroke-width="5" stroke-linecap="round"/>`,
  stormblood: () => `<path d="M80 96 Q28 62 36 32 Q42 12 64 18 Q78 22 80 34 Q82 22 96 18 Q118 12 124 32 Q132 62 80 96z" fill="#8c2f5b"/>
    <path d="M86 30 L66 58 h14 L70 82 L96 50 H82z" fill="#ffd94e"/>`,
  venom: () => `${stars()}<path d="M14 78 Q44 44 80 66 T146 52 L146 104 L14 104z" fill="#3d7a1e" opacity=".9"/>
    <circle cx="52" cy="62" r="7" fill="#c6ff7a"/><circle cx="104" cy="56" r="5" fill="#c6ff7a"/>`,
  lighthouse: () => `${stars()}<path d="M66 104 L74 34 h14 L96 104z" fill="#fdf3d8"/><path d="M70 66 h22 M73 46 h16" stroke="#c62f3b" stroke-width="9"/>
    <rect x="70" y="18" width="22" height="16" fill="#ffd94e"/><path d="M92 26 L152 8 L152 44z" fill="#ffd94e" opacity=".4"/>`,
  armor: () => `${stars()}<path d="M80 8 L126 26 v36 q0 36 -46 48 Q34 98 34 62 V26z" fill="#6e5c3a" stroke="#d9a84e" stroke-width="3"/>
    ${[58, 80, 102].map((x) => `<circle cx="${x}" cy="52" r="10" fill="#b8a888"/><circle cx="${x}" cy="52" r="4" fill="#33240c"/>`).join('')}`,
  moon: () => `<path d="M104 14 a40 40 0 1 0 30 62 a32 32 0 1 1 -30 -62z" fill="#ffe9b0"/>${stars()}${waves('#2b7f92', 92)}`,
};

export function cardArt(key) {
  const scene = SCENES[key] || SCENES.wave;
  return `<svg viewBox="0 0 160 104" preserveAspectRatio="xMidYMid slice">
    <rect width="160" height="104" fill="url(#cardsea)"/>${sky('#cardsea', '#06222f')}
    <rect width="160" height="104" fill="#0d4258"/>${scene()}</svg>`;
}

// ---- creatures: big readable silhouettes with glowing eyes ----
function eyes(x1, x2, y, c = '#ffd94e', r = 5) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/>
    <circle cx="${x1}" cy="${y}" r="${r * 2.1}" fill="${c}" opacity=".18"/><circle cx="${x2}" cy="${y}" r="${r * 2.1}" fill="${c}" opacity=".18"/>`;
}
const CREATURES = {
  hero: (s) => `<svg viewBox="0 0 200 240" width="${s}" height="${s * 1.2}">
    <path d="M100 30 q44 8 40 62 l10 96 q-50 20 -100 0 l10 -96 q-4 -54 40 -62z" fill="#14616c"/>
    <path d="M100 30 q44 8 40 62 l4 40 q-44 14 -88 0 l4 -40 q-4 -54 40 -62z" fill="#1b7f8c"/>
    <circle cx="100" cy="66" r="30" fill="#e8c39a"/>
    <path d="M64 58 q6 -40 36 -40 q30 0 36 40 l-14 -6 q-22 -12 -44 0z" fill="#33240c"/>
    <path d="M58 44 h84 l-8 -14 H66z" fill="#7a5a1e"/><rect x="66" y="18" width="68" height="14" rx="5" fill="#5c4312"/>
    ${eyes(88, 112, 68, '#33240c', 3.4)}
    <path d="M88 86 q12 8 24 0" fill="none" stroke="#8a5a2b" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M62 118 q38 16 76 0 l4 26 q-42 16 -84 0z" fill="#b08a3e"/>
    <rect x="84" y="150" width="34" height="44" rx="4" fill="#fdf3d8" stroke="#7a5a1e" stroke-width="3"/>
    <path d="M90 162 h22 M90 172 h22 M90 182 h14" stroke="#5c4a2a" stroke-width="3"/>
    <path d="M140 110 l44 -52" stroke="#e8d9ae" stroke-width="6" stroke-linecap="round"/>
    <path d="M184 58 l-18 2 9 12z" fill="#cfd8dc"/>
    <path d="M56 112 q-26 30 -14 62" fill="none" stroke="#14616c" stroke-width="17" stroke-linecap="round"/>
    <circle cx="44" cy="182" r="13" fill="#ffd94e"/><circle cx="44" cy="182" r="24" fill="#ffd94e" opacity=".2"/>
    <rect x="34" y="164" width="20" height="10" fill="#33240c"/></svg>`,
  crab: (s) => `<svg viewBox="0 0 220 180" width="${s}" height="${s * 0.82}">
    ${[-1, 1].map((d) => [0, 1, 2].map((i) => `<path d="M${110 + d * 52} ${118 + i * 8} q${d * 44} ${6 + i * 12} ${d * 58} ${34 + i * 8}"
      fill="none" stroke="#8c2f2f" stroke-width="11" stroke-linecap="round"/>`).join('')).join('')}
    <ellipse cx="110" cy="104" rx="66" ry="48" fill="#c0453a"/><ellipse cx="110" cy="92" rx="52" ry="36" fill="#d95f4e"/>
    ${[-1, 1].map((d) => `<path d="M${110 + d * 58} 84 q${d * 40} -34 ${d * 30} -62" fill="none" stroke="#c0453a" stroke-width="17" stroke-linecap="round"/>
      <circle cx="${110 + d * 82}" cy="34" r="25" fill="#d95f4e"/><path d="M${110 + d * 82} 12 l${d * 20} -12 -4 24z" fill="#fdf3d8"/>`).join('')}
    <path d="M92 62 v-20 M128 62 v-20" stroke="#8c2f2f" stroke-width="7" stroke-linecap="round"/>${eyes(92, 128, 38)}
    <path d="M84 122 q26 14 52 0" fill="none" stroke="#5c1a1a" stroke-width="5" stroke-linecap="round"/>
    <rect x="88" y="128" width="44" height="30" rx="3" fill="#fdf3d8" transform="rotate(-6 110 143)"/>
    <path d="M96 138 h28 M96 147 h20" stroke="#5c4a2a" stroke-width="3"/></svg>`,
  gull: (s) => `<svg viewBox="0 0 220 180" width="${s}" height="${s * 0.82}">
    <path d="M104 96 Q40 30 8 44 Q44 96 96 112z" fill="#9fb6c4"/><path d="M116 96 Q180 30 212 44 Q176 96 124 112z" fill="#b8cdd9"/>
    <ellipse cx="110" cy="112" rx="36" ry="46" fill="#e8eef2"/><circle cx="110" cy="62" r="27" fill="#f4f8fa"/>
    <path d="M110 70 L146 82 L110 92z" fill="#e8a33d"/>${eyes(100, 122, 58, '#c62f3b', 4.4)}
    <path d="M92 156 v16 M128 156 v16" stroke="#e8a33d" stroke-width="6" stroke-linecap="round"/></svg>`,
  eel: (s) => `<svg viewBox="0 0 220 180" width="${s}" height="${s * 0.82}">
    <path d="M30 150 Q60 60 120 74 Q176 86 168 40" fill="none" stroke="#241040" stroke-width="42" stroke-linecap="round"/>
    <path d="M30 150 Q60 60 120 74 Q176 86 168 40" fill="none" stroke="#4c2f78" stroke-width="26" stroke-linecap="round"/>
    <ellipse cx="170" cy="38" rx="30" ry="24" fill="#5b3a8c"/>${eyes(160, 184, 32, '#c6ff7a', 5)}
    <path d="M148 52 q22 12 44 0 l-8 14 h-28z" fill="#120826"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${158 + i * 10} 54 l4 12 5 -12z" fill="#fdf3d8"/>`).join('')}</svg>`,
  jelly: (s) => `<svg viewBox="0 0 220 190" width="${s}" height="${s * 0.86}">
    <path d="M44 96 a66 62 0 0 1 132 0 q-16 14 -33 0 q-16 14 -33 0 q-17 14 -33 0 q-17 14 -33 0z" fill="#e88bb8" opacity=".92"/>
    <path d="M62 84 a48 44 0 0 1 96 0 q-24 12 -48 0 q-24 12 -48 0z" fill="#f4b8d4"/>
    ${eyes(88, 132, 66, '#5b1a3d', 6)}
    ${[-44, -22, 0, 22, 44].map((dx, i) => `<path d="M${110 + dx} 100 q${i % 2 ? 16 : -16} 34 0 66"
      fill="none" stroke="#e88bb8" stroke-width="9" stroke-linecap="round" opacity=".85"/>`).join('')}
    <circle cx="110" cy="46" r="17" fill="#ffd94e"/><circle cx="110" cy="46" r="32" fill="#ffd94e" opacity=".22"/></svg>`,
  clerk: (s) => `<svg viewBox="0 0 200 240" width="${s}" height="${s * 1.2}">
    <path d="M100 44 q40 6 38 54 l8 92 q-46 18 -92 0 l8 -92 q-2 -48 38 -54z" fill="#2e4a3a"/>
    <circle cx="100" cy="72" r="29" fill="#a8c4a0"/>${eyes(88, 112, 70, '#c6ff7a', 4.6)}
    <path d="M86 94 q14 -8 28 0" fill="none" stroke="#2e4a3a" stroke-width="4"/>
    ${[-30, -10, 12, 30].map((dx) => `<path d="M${100 + dx} 40 q${dx / 3} 26 ${dx / 2} 44" fill="none" stroke="#2e9e5b" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <rect x="66" y="128" width="68" height="52" rx="4" fill="#fdf3d8" stroke="#7a5a1e" stroke-width="3"/>
    <path d="M76 144 h48 M76 156 h48 M76 168 h30" stroke="#5c4a2a" stroke-width="3.4"/>
    <path d="M138 120 l34 -40" stroke="#e8d9ae" stroke-width="5" stroke-linecap="round"/></svg>`,
  siren: (s) => `<svg viewBox="0 0 200 240" width="${s}" height="${s * 1.2}">
    <path d="M100 120 q-8 60 -34 96 q34 -8 34 -34 q0 26 34 34 q-26 -36 -34 -96z" fill="#1fb6c4"/>
    <path d="M100 52 q34 4 32 44 l6 34 q-38 14 -76 0 l6 -34 q-2 -40 32 -44z" fill="#7a4fd0"/>
    <circle cx="100" cy="74" r="27" fill="#cfe8dd"/>${eyes(89, 111, 72, '#241040', 4)}
    <path d="M88 92 q12 9 24 0" fill="none" stroke="#8c2f5b" stroke-width="4" stroke-linecap="round"/>
    ${[-34, -18, 18, 34].map((dx) => `<path d="M${100 + dx} 52 q${dx} 44 ${dx * 0.7} 84" fill="none" stroke="#14616c" stroke-width="11" stroke-linecap="round"/>`).join('')}
    <circle cx="100" cy="34" r="9" fill="#ffd98c"/></svg>`,
  angler: (s) => `<svg viewBox="0 0 240 190" width="${s}" height="${s * 0.79}">
    <ellipse cx="116" cy="112" rx="88" ry="60" fill="#33254d"/><ellipse cx="100" cy="100" rx="66" ry="44" fill="#463366"/>
    <path d="M36 118 q60 40 130 6 l-14 30 q-62 22 -102 -8z" fill="#120826"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${52 + i * 19} ${126 + (i % 2) * 6} l6 20 7 -20z" fill="#fdf3d8"/>`).join('')}
    ${eyes(76, 118, 84, '#ffd94e', 6)}
    <path d="M120 54 Q150 6 196 22" fill="none" stroke="#463366" stroke-width="8" stroke-linecap="round"/>
    <circle cx="200" cy="24" r="15" fill="#ffd94e"/><circle cx="200" cy="24" r="30" fill="#ffd94e" opacity=".25"/>
    <path d="M196 96 q34 -6 40 24 q-26 12 -44 -2z" fill="#33254d"/></svg>`,
  wraith: (s) => `<svg viewBox="0 0 200 240" width="${s}" height="${s * 1.2}">
    <path d="M100 22 q48 10 44 70 l12 108 l-24 -20 l-16 26 l-16 -26 l-16 26 l-16 -26 l-24 20 l12 -108 q-4 -60 44 -70z" fill="#173d2a" opacity=".96"/>
    <ellipse cx="100" cy="76" rx="32" ry="38" fill="#0c2417"/>${eyes(86, 114, 72, '#9dff57', 5.4)}
    <ellipse cx="100" cy="100" rx="10" ry="15" fill="#05140b"/>
    ${[-40, -16, 16, 40].map((dx) => `<path d="M${100 + dx} 130 q${dx / 2} 40 ${dx / 3} 70" fill="none" stroke="#2e9e5b" stroke-width="8" stroke-linecap="round" opacity=".8"/>`).join('')}</svg>`,
  husk: (s) => `<svg viewBox="0 0 220 220" width="${s}" height="${s}">
    <path d="M110 16 v18 M58 150 q0 -96 52 -96 q52 0 52 96 l14 22 H44z" fill="#8a6a2e"/>
    <path d="M58 150 q0 -96 52 -96 q52 0 52 96" fill="none" stroke="#d9a84e" stroke-width="6"/>
    ${eyes(88, 132, 104, '#ffd94e', 6.4)}
    <path d="M78 140 q32 16 64 0" fill="none" stroke="#33240c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="110" cy="192" r="17" fill="#5c4312"/>
    <path d="M40 120 q-30 26 -18 58 M180 120 q30 26 18 58" fill="none" stroke="#8a6a2e" stroke-width="17" stroke-linecap="round"/></svg>`,
  witch: (s) => `<svg viewBox="0 0 200 240" width="${s}" height="${s * 1.2}">
    <path d="M100 66 q38 6 36 50 l12 84 q-48 18 -96 0 l12 -84 q-2 -44 36 -50z" fill="#3d2a5c"/>
    <circle cx="100" cy="88" r="27" fill="#d8c8e8"/>${eyes(89, 111, 86, '#7a4fd0', 4.4)}
    <path d="M88 106 q12 -7 24 0" fill="none" stroke="#5b3a8c" stroke-width="4"/>
    <path d="M100 6 L138 66 H62z" fill="#241040"/><ellipse cx="100" cy="68" rx="52" ry="11" fill="#33254d"/>
    <circle cx="100" cy="34" r="8" fill="#c6ff7a"/>
    <path d="M136 128 l40 -52" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
    <circle cx="182" cy="68" r="13" fill="#c6ff7a"/><circle cx="182" cy="68" r="25" fill="#c6ff7a" opacity=".22"/></svg>`,
  kraken: (s) => `<svg viewBox="0 0 260 220" width="${s}" height="${s * 0.85}">
    ${[-86, -52, -18, 18, 52, 86].map((dx, i) => `<path d="M${130 + dx} 150 q${dx * 0.7} 44 ${dx * 1.15} ${i % 2 ? 30 : 52}"
      fill="none" stroke="#7a2f4d" stroke-width="21" stroke-linecap="round"/>`).join('')}
    <path d="M58 152 a72 84 0 0 1 144 0 q-36 18 -72 0 q-36 18 -72 0z" fill="#a83a5e"/>
    <path d="M78 140 a52 62 0 0 1 104 0 q-26 13 -52 0 q-26 13 -52 0z" fill="#c2547c"/>
    ${eyes(102, 158, 104, '#ffd94e', 8)}
    <path d="M104 140 q26 15 52 0" fill="none" stroke="#4d1428" stroke-width="6" stroke-linecap="round"/>
    ${[0, 1, 2, 3].map((i) => `<circle cx="${92 + i * 26}" cy="58" r="6" fill="#e88bb8" opacity=".8"/>`).join('')}</svg>`,
  admiral: (s) => `<svg viewBox="0 0 220 240" width="${s}" height="${s * 1.09}">
    <path d="M110 58 q46 8 44 62 l10 86 q-54 20 -108 0 l10 -86 q-2 -54 44 -62z" fill="#1c2f4d"/>
    <path d="M110 58 q46 8 44 62 l4 34 q-48 16 -96 0 l4 -34 q-2 -54 44 -62z" fill="#27436e"/>
    <circle cx="110" cy="88" r="31" fill="#b8c4a8"/>${eyes(97, 123, 86, '#ffd94e', 4.6)}
    <path d="M92 112 q18 12 36 0 l-6 22 q-12 8 -24 0z" fill="#5c6e52"/>
    <path d="M62 66 h96 l-10 -20 H72z" fill="#0f1c30"/><rect x="74" y="26" width="72" height="22" rx="6" fill="#16283f"/>
    <circle cx="110" cy="37" r="8" fill="#d9a84e"/>
    ${[0, 1, 2].map((i) => `<circle cx="110" cy="${140 + i * 22}" r="6" fill="#d9a84e"/>`).join('')}
    <path d="M154 128 l52 -64" stroke="#cfd8dc" stroke-width="8" stroke-linecap="round"/>
    <path d="M206 64 l-22 4 12 14z" fill="#e8eef2"/></svg>`,
  leviathan: (s) => `<svg viewBox="0 0 320 240" width="${s}" height="${s * 0.75}">
    <path d="M16 196 Q70 70 176 62 Q282 54 300 128 Q282 206 168 210 Q60 214 16 196z" fill="#0e3a4c"/>
    <path d="M40 188 Q86 92 178 84 Q262 78 278 130 Q260 188 168 192 Q84 196 40 188z" fill="#14616c"/>
    <path d="M52 196 Q160 168 292 140 Q250 208 150 212 Q84 212 52 196z" fill="#cfe8dd"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${76 + i * 30} ${182 - i * 6} l8 26 9 -26z" fill="#fdf3d8"/>`).join('')}
    ${eyes(196, 252, 112, '#ffd94e', 9)}
    <path d="M120 66 l-16 -44 40 26 M196 58 l6 -48 30 38" fill="#1b7f8c"/>
    ${[-1, 1].map((d) => `<path d="M${160 + d * 90} 196 q${d * 40} 30 ${d * 74} 16" fill="none" stroke="#14616c" stroke-width="20" stroke-linecap="round"/>`).join('')}
    <circle cx="160" cy="120" r="15" fill="#ffd98c"/><circle cx="160" cy="120" r="30" fill="#ffd98c" opacity=".2"/></svg>`,
};

export function creatureArt(key, size = 210) {
  return (CREATURES[key] || CREATURES.crab)(size);
}

// Title scene: lighthouse, moon, waves, a small boat with the keeper
export function titleArt() {
  return `<svg viewBox="0 0 760 250" width="760" height="250">
    <circle cx="640" cy="52" r="36" fill="#ffe9b0"/><circle cx="640" cy="52" r="64" fill="#ffe9b0" opacity=".16"/>
    ${[[70, 36], [150, 62], [250, 28], [360, 54], [470, 30], [540, 78]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="2.6" fill="#cfeef2" opacity=".85"/>`).join('')}
    <path d="M118 250 L142 74 h34 L200 250z" fill="#0d2f3e"/>
    <path d="M128 190 h64 M136 138 h52" stroke="#c62f3b" stroke-width="17"/>
    <rect x="136" y="40" width="46" height="36" rx="5" fill="#ffd94e"/>
    <path d="M182 58 L470 6 L470 118z" fill="#ffd94e" opacity=".20"/>
    <path d="M128 40 h62 l-12 -22 h-38z" fill="#082635"/>
    <path d="M330 214 q70 26 150 0 l-20 30 h-110z" fill="#5c3a16"/>
    <path d="M404 214 v-74" stroke="#e8d9ae" stroke-width="6"/>
    <path d="M404 142 q52 22 44 66 q-26 -6 -44 -22z" fill="#fdf3d8"/>
    <circle cx="372" cy="192" r="13" fill="#e8c39a"/><path d="M356 206 q16 -10 32 0 l4 16 h-40z" fill="#14616c"/>
    ${[0, 1, 2].map((i) => `<path d="M-10 ${224 + i * 11} Q 90 ${206 + i * 11} 190 ${224 + i * 11} T 390 ${224 + i * 11} T 590 ${224 + i * 11} T 790 ${224 + i * 11}"
      fill="none" stroke="#3fa8b8" stroke-width="4.5" opacity="${0.9 - i * 0.25}" stroke-linecap="round"/>`).join('')}
    <path d="M560 196 q26 -34 62 -30 q-8 30 -40 38z" fill="#a83a5e"/>
    <circle cx="596" cy="182" r="5" fill="#ffd94e"/></svg>`;
}
