// What makes a golden-capsule skin look special (0.1.29): a pattern on the body and something
// behind the character. Every drawing takes one colour and fits the shared 200 x 150 frame, so
// any character can wear any of them; skins-themed.js says which skin gets which.
import { twinkle, heart } from "./wear-art.js?v=0.1.29-tp95zj";

const at = (points, draw) => points.map((p) => draw(...p)).join("");
const line = (d, c, w = 2, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const leaf = (x, y, turn, c, s = 1) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" d="M0 0 q7 -9 14 0 q-7 9 -14 0 z" fill="${c}"/>`;
const petal = (x, y, turn, c, s = 1) => `<ellipse transform="translate(${x} ${y}) rotate(${turn})" rx="${5 * s}" ry="${2.8 * s}" fill="${c}"/>`;
const bolt = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M4 0 l-8 13 h6 l-4 11 l13 -16 h-6 l5 -8 z" fill="${c}"/>`;
const flake = (x, y, r, c) => line(`M${x - r} ${y} h${2 * r} M${x} ${y - r} v${2 * r} M${x - r * 0.7} ${y - r * 0.7} l${r * 1.4} ${r * 1.4} M${x + r * 0.7} ${y - r * 0.7} l-${r * 1.4} ${r * 1.4}`, c, 1.5);
const RAINBOW = ["#ff8a8a", "#ffb86b", "#ffe45c", "#7ed492", "#6bb8ff", "#b58fff"];
const EDGE = [[70, 58], [128, 56], [100, 47], [64, 98], [136, 100], [112, 114], [85, 115]]; // around the face, not on it

// ----- on the body (clipped to its shape by whoever draws it) -----
export const PATTERNS = {
  stars: (c) => at(EDGE, (x, y) => twinkle(x, y, 2.2 + ((x + y) % 3) * 0.6, c)),
  constellation: (c) => line("M66 60 L84 50 L104 57 L124 49 L137 66 M64 102 L80 113 L102 109", c, 1.1, ' opacity=".7"')
    + at([[66, 60], [84, 50], [104, 57], [124, 49], [137, 66], [64, 102], [80, 113], [102, 109]], (x, y) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${c}"/>`) + twinkle(126, 106, 3, c),
  stripes: (c) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => line(`M${44 + i * 22} 30 L${14 + i * 22} 132`, c, 8, ' opacity=".42"')).join(""),
  tiger: (c) => [60, 76, 92, 106].map((y, i) => `<path d="M52 ${y} l${19 - i * 2} 5 l-${19 - i * 2} 4 z M148 ${y} l-${19 - i * 2} 5 l${19 - i * 2} 4 z" fill="${c}"/>`).join("")
    + `<path d="M91 38 l3 13 l3 -13 z M103 38 l3 13 l3 -13 z" fill="${c}"/>`,
  spots: (c) => at([[70, 58, 5], [128, 60, 6], [100, 47, 4], [63, 86, 4], [138, 86, 5], [72, 109, 6], [125, 110, 5], [100, 117, 4]], (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".85"/>`),
  scales: (c) => { let out = ""; for (let row = 0; row < 8; row++) for (let x = 46 + (row % 2) * 6; x < 156; x += 12) out += `M${x} ${42 + row * 11} a6 6 0 0 0 12 0 `; return line(out, c, 1.5, ' opacity=".75"'); },
  lava: (c) => ["M62 56 l8 10 l-5 8 l9 9", "M138 54 l-9 10 l6 9 l-8 8", "M90 120 l6 -9 l8 5 l6 -8", "M100 40 l-4 8 l6 5", "M58 104 l8 -5 l4 7"].map((d) => line(d, c, 3.2) + line(d, "#ffe08a", 1.1)).join(""),
  circuit: (c) => line("M56 62 h13 v9 M144 60 h-13 v11 M62 108 h11 v-8 M138 108 h-12 v-7 M100 40 v9 M112 118 h-12", c, 1.6)
    + at([[69, 71], [131, 71], [73, 100], [126, 101], [100, 49], [100, 118]], (x, y) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${c}"/>`),
  waves: (c) => [50, 61, 107, 118].map((y) => line(`M46 ${y} q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0`, c, 2, ' opacity=".8"')).join(""),
  gem: (c) => `<path d="M52 36 h34 l-44 56 z M152 132 h-30 l36 -46 z M96 36 h12 l-58 76 l-4 -10 z" fill="${c}" opacity=".38"/>` + twinkle(126, 57, 4.2, c) + twinkle(72, 108, 3, c),
  rainbow: () => RAINBOW.map((c, i) => `<rect x="40" y="${36 + i * 16}" width="120" height="16" fill="${c}" opacity=".6"/>`).join(""),
  aurora: (c) => [[52, c], [64, "#b58fff"], [110, "#7fd0ff"], [120, c]].map(([y, colour]) => line(`M44 ${y} q14 -12 28 0 t28 0 t28 0 t28 0`, colour, 8, ' opacity=".45"')).join(""),
  drip: (c) => `<path d="M40 30 H160 V55 q-7 15 -14 0 q-6 -8 -12 0 q-7 19 -14 0 q-6 -8 -12 0 q-7 12 -14 0 q-6 -8 -12 0 q-7 17 -14 0 q-6 -8 -12 0 q-5 10 -10 0 H40 z" fill="${c}"/>`,
  hearts: (c) => at([[70, 55, 4], [128, 55, 5], [66, 102, 4], [133, 104, 4], [100, 43, 3.4], [100, 112, 3.4]], (x, y, s) => heart(x, y, s, c, ' opacity=".85"')),
  bubbles: (c) => at([[70, 60, 5], [130, 56, 7], [64, 97, 4], [136, 100, 6], [100, 47, 3.5], [113, 115, 5], [84, 113, 3]], (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="1.5"/>`),
  bolt: (c) => bolt(66, 46, 0.9, c) + bolt(124, 96, 0.8, c) + bolt(128, 44, 0.6, c) + bolt(66, 100, 0.55, c),
  honeycomb: (c) => { let out = ""; for (let row = 0; row < 8; row++) for (let x = 44 + (row % 2) * 8; x < 160; x += 16) { const y = 40 + row * 12; out += `M${x} ${y} l8 -4 l8 4 v8 l-8 4 l-8 -4 z `; } return line(out, c, 1.4, ' opacity=".7"'); },
  pixel: (c) => at([[58, 52], [70, 58], [64, 100], [76, 106], [124, 50], [136, 56], [130, 104], [118, 110], [94, 42], [106, 116], [142, 92], [54, 86]], (x, y) => `<rect x="${x}" y="${y}" width="6" height="6" fill="${(x + y) % 4 ? c : "#fff"}" opacity=".9"/>`),
  sprinkles: (c) => at([[66, 56, 30], [78, 48, -40], [124, 52, 60], [136, 62, -20], [62, 96, -50], [74, 110, 20], [128, 108, -30], [138, 94, 70], [100, 44, 0], [98, 116, 40], [114, 114, -60]],
    (x, y, turn) => `<rect transform="translate(${x} ${y}) rotate(${turn})" x="-3.5" y="-1.3" width="7" height="2.6" rx="1.3" fill="${(x + turn) % 3 ? c : ["#7fd0ff", "#ff8fb8", "#ffffff"][(x + y) % 3]}"/>`),
  plaid: (c) => { let out = ""; for (let v = 46; v < 160; v += 14) out += `M${v} 30 V132 `; for (let v = 40; v < 132; v += 14) out += `M40 ${v} H160 `; return line(out, c, 2.6, ' opacity=".45"'); },
  petals: (c) => at([[68, 56, 30], [128, 54, -40], [100, 45, 80], [63, 98, -20], [137, 100, 50], [112, 115, 10], [84, 114, -60]], (x, y, turn) => petal(x, y, turn, c)),
  flame: (c) => `<path d="M40 134 V110 q6 -14 10 -2 q4 -20 11 -3 q6 -22 12 0 q5 -13 10 0 q6 -20 12 0 q4 -14 10 0 q6 -22 12 1 q5 -18 11 0 q4 -12 10 0 q5 -16 12 4 V134 z" fill="${c}" opacity=".75"/>`,
  leaves: (c) => at([[62, 58, -30], [122, 50, 20], [58, 100, 40], [128, 106, -40], [94, 44, 70], [98, 118, -10]], (x, y, turn) => leaf(x, y, turn, c, 0.8)),
};

// ----- behind the character -----
const around = (n, from, to, draw) => Array.from({ length: n }, (_, i) => draw(from + ((to - from) * i) / (n - 1))).join("");
const dark = (hex) => { // a deeper shade, for an outline
  const n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * 0.78).toString(16).padStart(2, "0")).join("")}`;
};
const wing = (c) => `<path d="M68 80 q-22 -42 -50 -36 q9 5 9 14 q-9 -4 -13 4 q9 1 11 9 q-8 -1 -9 7 q8 0 11 7 q22 8 41 -5 z" fill="${c}" stroke="${dark(c)}" stroke-width="2" stroke-linejoin="round"/>`
  + line("M56 74 q-14 -14 -26 -14 M56 84 q-12 -6 -24 -3", dark(c), 1.4);
const note = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="3.2" fill="${c}" transform="rotate(-20 ${x} ${y})"/>` + line(`M${x + 3.6} ${y - 1} v-15 q6 2 7 8`, c, 2);
export const AURAS = {
  glow: (c) => `<circle cx="100" cy="80" r="58" fill="${c}" opacity=".16"/><circle cx="100" cy="80" r="48" fill="${c}" opacity=".2"/>`,
  rays: (c) => around(12, 0, 330, (a) => `<path transform="rotate(${a} 100 80)" d="M95 30 L100 6 L105 30 z" fill="${c}" opacity="${a % 60 ? 0.55 : 0.9}"/>`),
  ring: (c) => `<g transform="rotate(-14 100 84)"><ellipse cx="100" cy="84" rx="66" ry="15" fill="none" stroke="${c}" stroke-width="5"/><ellipse cx="100" cy="84" rx="56" ry="10.5" fill="none" stroke="${c}" stroke-width="1.6" opacity=".7"/></g>`,
  flames: (c) => around(7, -78, 78, (a) => `<path transform="rotate(${a} 100 84) translate(100 84)" d="M-9 -34 q-7 -18 5 -36 q1 10 7 13 q-1 -9 4 -14 q9 20 2 37 z" fill="${c}" opacity="${a % 52 ? 0.85 : 0.6}"/>`),
  wings: (c) => wing(c) + `<g transform="translate(200 0) scale(-1 1)">${wing(c)}</g>`,
  sparkles: (c) => at([[38, 52, 5], [164, 44, 6], [32, 98, 4], [169, 100, 5], [100, 20, 4], [60, 26, 3], [146, 22, 3]], (x, y, r) => twinkle(x, y, r, c)),
  moon: (c) => `<path d="M152 14 a22 22 0 1 0 22 30 a17 17 0 0 1 -22 -30 z" fill="${c}"/>` + twinkle(38, 44, 4, c) + twinkle(30, 92, 3, c),
  snow: (c) => at([[36, 40, 5], [166, 34, 6], [28, 86, 4], [172, 84, 5], [56, 20, 4], [140, 16, 4], [100, 14, 3]], (x, y, r) => flake(x, y, r, c)),
  bubbles: (c) => at([[36, 50, 7], [166, 42, 9], [28, 92, 5], [170, 94, 6], [58, 24, 4], [142, 20, 5], [46, 118, 4]], (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="1.6"/>`),
  bolts: (c) => bolt(30, 38, 1.15, c) + bolt(160, 26, 1.3, c) + bolt(164, 86, 0.8, c) + bolt(26, 90, 0.75, c),
  petals: (c) => at([[36, 44, 30], [164, 38, -40], [28, 90, -20], [171, 92, 50], [60, 22, 70], [142, 20, 10], [44, 120, -50], [158, 122, 30]], (x, y, turn) => petal(x, y, turn, c, 1.25)),
  clouds: (c) => `<path d="M40 120 a13 13 0 0 1 8 -23 a17 17 0 0 1 30 -8 a19 19 0 0 1 36 0 a17 17 0 0 1 32 7 a13 13 0 0 1 12 24 z" fill="${c}" stroke="${dark(c)}" stroke-width="1.6" stroke-linejoin="round"/>`,
  notes: (c) => note(34, 58, c) + note(160, 46, c) + note(164, 102, c) + note(40, 106, c),
  leaves: (c) => at([[30, 46, -30], [158, 34, 30], [22, 94, 40], [164, 96, -40], [54, 22, 70], [138, 18, -10]], (x, y, turn) => leaf(x, y, turn, c, 1.15)),
  hearts: (c) => at([[36, 44, 6], [164, 38, 7], [30, 92, 5], [170, 92, 5], [58, 18, 4], [144, 14, 4]], (x, y, s) => heart(x, y, s, c)),
  tails: (c) => around(9, -84, 84, (a) => `<g transform="rotate(${a} 100 106) translate(100 106)"><path d="M0 0 q-19 -36 0 -74 q19 38 0 74 z" fill="${c}" stroke="${dark(c)}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -46 q-9 -14 0 -26 q9 12 0 26 z" fill="#ff9a5a"/></g>`),
};
