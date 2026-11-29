import { stroke, twinkle } from "./wear-art.js?v=0.1.29-tp96cu";
// More things for the head (hats and hair). Rule: rare 1 (200 points) and rare 2 (400 points) can be bought; rare 3 comes from capsules only.

// A thin band of hair lying along the top of the head (used by the hairstyles below).
const hairCap = (fill, line) => `<path d="M72 62 q4 -14 28 -14 q24 0 28 14 q-28 -10 -56 0 z" fill="${fill}" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/>`;
// One tapered lock of tall hair: base centred on x = base at y 58, tip at (tipX, tipY).
const lock = ([base, tipX, tipY, fill, line]) => `<path d="M${base - 7} 58 Q${base - 14} ${tipY + 18} ${tipX} ${tipY} Q${base + 14} ${tipY + 18} ${base + 7} 58 z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>`;

// Troll hair: real hair standing on end. Many long, thin locks grow from the top of the head and
// lean together to a point, the tall ones behind and shorter ones in front, so that it reads as
// hair gathered into one tuft (not as separate blades, and not as a curly cloud). `shades` are
// the colours the locks take in turn; `lean` tips the tuft to one side.
const round = (n) => Math.round(n * 10) / 10;
function hairLock(x, tipX, tipY, half, fill, line) {
  const out = (x - 100) * 0.85; // the locks at the sides bow outwards before they meet the others
  const midY = (60 + tipY) / 2 + 4;
  return `<path d="M${round(x - half)} 61 Q${round(x - half * 1.5 + out)} ${round(midY)} ${round(tipX)} ${round(tipY)} Q${round(x + half * 1.5 + out)} ${round(midY)} ${round(x + half)} 61 z" fill="${fill}" stroke="${line}" stroke-width="1" stroke-linejoin="round"/>`;
}
function trollTuft(shades, line, lean, colourOf) {
  const rows = [ // [locks, half width, tip height at the middle, how much lower at the sides, how far the tips spread]
    [9, 5.4, -10, 1.5, 5.6],
    [8, 5.2, 6, 1.3, 6.4],
    [7, 5, 22, 1.1, 7],
  ];
  let n = 0;
  const locks = rows.map(([count, half, top, fallOff, spread], row) => Array.from({ length: count }, (_, i) => {
    const k = i - (count - 1) / 2; // place from the middle
    const x = 100 + k * (56 / count);
    const tipX = 100 + lean * (1 - row * 0.25) + k * spread + (i % 2 ? 1.2 : -1.2);
    const tipY = top + k * k * fallOff + (i % 3) * 1.6;
    n += 1;
    return hairLock(x, tipX, tipY, half, colourOf ? colourOf(k, count, row) : shades[(n + row) % shades.length], line);
  }).join("")).join("");
  // where it grows from: a band that sits on the head, with the hairline drawn as strands
  const band = `<path d="M72 63 q4 -9 28 -9 q24 0 28 9 q-28 -8 -56 0 z" fill="${shades[0]}"/>`;
  return locks + band;
}

export const HEAD_WEARS = [
  // tall, upswept troll hair
  { id: "tallpink", name: "솟은 분홍 머리", tr: ["Tall pink hair", "冲天粉色头发"], slot: "head", rare: 2, added: 22,
    art: trollTuft(["#ff5fa8", "#ff7dbb", "#f04a98"], "#c9337a", 3) },
  { id: "tallsky", name: "솟은 하늘 머리", tr: ["Tall sky hair", "冲天天蓝头发"], slot: "head", rare: 2, added: 22,
    art: trollTuft(["#6cc4f5", "#8dd3f8", "#52b3ea"], "#2f86c4", -3) },
  { id: "tallrainbow", name: "무지개 솟은 머리", tr: ["Rainbow hair", "冲天彩虹头发"], slot: "head", rare: 3, added: 22,
    art: trollTuft(["#ff6b6b"], "rgba(60,40,80,.45)", 2, (k, count) => ["#ff6b6b", "#ff9a4d", "#ffd84d", "#7ccf6b", "#5fb6f2", "#9c7df0"][Math.max(0, Math.min(5, Math.floor(((k + (count - 1) / 2) / (count - 1)) * 5.99)))])
      + twinkle(134, 12, 3.4, "#fff") },
  // hair
  { id: "twinbuns", name: "만두머리", tr: ["Twin buns", "丸子头"], slot: "head", rare: 1, added: 22,
    art: `<g fill="#7a4a2e" stroke="#55301a" stroke-width="2.2"><circle cx="74" cy="49" r="11"/><circle cx="126" cy="49" r="11"/></g>` + hairCap("#7a4a2e", "#55301a") + `<circle cx="81" cy="57" r="2.6" fill="#ff8fb8"/><circle cx="119" cy="57" r="2.6" fill="#ff8fb8"/>` },
  { id: "ponytail", name: "묶은 머리", tr: ["Ponytail", "马尾辫"], slot: "head", rare: 1, added: 22,
    art: `<path d="M126 52 q16 -8 22 6 q4 12 -4 26 q-2 -12 -8 -16 q-6 -6 -10 -16 z" fill="#f2a03d" stroke="#c9781e" stroke-width="2.2" stroke-linejoin="round"/>` + hairCap("#f2a03d", "#c9781e") + `<circle cx="128" cy="55" r="3.6" fill="#ff5c8a" stroke="#d63d73" stroke-width="1.4"/>` },
  { id: "bobhair", name: "단발머리", tr: ["Bob hair", "波波头"], slot: "head", rare: 1, added: 22,
    art: `<path d="M64 72 q-4 -27 36 -27 q40 0 36 27 q-5 2 -9 -2 q-1 -13 -27 -15 q-26 2 -27 15 q-4 4 -9 2 z" fill="#4a4460" stroke="#2f2a45" stroke-width="2.2" stroke-linejoin="round"/>` + stroke("M84 51 q8 -2.5 16 -2.5", "rgba(255,255,255,.55)", 2) },
  // hats
  { id: "chefhat", name: "요리사 모자", tr: ["Chef hat", "厨师帽"], slot: "head", rare: 1, added: 22,
    art: `<path d="M80 46 q-12 -4 -8 -16 q4 -10 14 -8 q4 -10 14 -10 q10 0 14 10 q10 -2 14 8 q4 12 -8 16 z" fill="#fff" stroke="#aab3c8" stroke-width="2.2" stroke-linejoin="round"/>` + stroke("M91 43 v-8 M109 43 v-8", "#cfd5e2", 2) + `<rect x="78" y="44" width="44" height="13" rx="3" fill="#fff" stroke="#aab3c8" stroke-width="2.2"/>` },
  { id: "strawhat", name: "밀짚모자", tr: ["Straw hat", "草帽"], slot: "head", rare: 1, added: 22,
    art: `<path d="M80 56 q2 -22 20 -22 q18 0 20 22 z" fill="#f6d98a" stroke="#d0a440" stroke-width="2.2" stroke-linejoin="round"/><path d="M58 57 q42 -11 84 0 q-42 11 -84 0 z" fill="#f2cc6e" stroke="#d0a440" stroke-width="2" stroke-linejoin="round"/>` + stroke("M82 49 q18 -4 36 0", "#ff8fb8", 4) },
  { id: "piratehat", name: "해적 모자", tr: ["Pirate hat", "海盗帽"], slot: "head", rare: 3, added: 22,
    art: `<path d="M66 56 q4 -14 16 -14 q4 -16 18 -16 q14 0 18 16 q12 0 16 14 q-34 -8 -68 0 z" fill="#3b3550" stroke="#26213a" stroke-width="2.4" stroke-linejoin="round"/>` + stroke("M73 51 q27 -6 54 0", "#ffd84d", 2.2) + `<circle cx="100" cy="38" r="5.5" fill="#fff"/><circle cx="98" cy="38" r="1.2" fill="#26213a"/><circle cx="102" cy="38" r="1.2" fill="#26213a"/>` },
  // headbands and other things
  { id: "catears", name: "고양이 귀", tr: ["Cat ears", "猫耳发箍"], slot: "head", rare: 1, added: 22,
    art: stroke("M72 62 q28 -22 56 0", "#d98a3a", 3.5) + `<path d="M78 54 l2 -18 l16 10 z M122 54 l-2 -18 l-16 10 z" fill="#ffb36b" stroke="#d98a3a" stroke-width="2.2" stroke-linejoin="round"/><path d="M82 49 l1 -8 l7 5 z M118 49 l-1 -8 l-7 5 z" fill="#ffd9e6"/>` },
  { id: "bunnyears", name: "토끼 귀", tr: ["Bunny ears", "兔耳发箍"], slot: "head", rare: 2, added: 22,
    art: stroke("M72 62 q28 -22 56 0", "#e58fb0", 3.5) + `<path d="M84 52 q-10 -30 -2 -40 q10 6 12 38 z M116 52 q10 -30 2 -40 q-10 6 -12 38 z" fill="#fff7fa" stroke="#e58fb0" stroke-width="2.2" stroke-linejoin="round"/><path d="M86 46 q-5 -20 -2 -27 q5 6 6 26 z M114 46 q5 -20 2 -27 q-5 6 -6 26 z" fill="#ffc2d8"/>` },
  { id: "headphones", name: "헤드폰", tr: ["Headphones", "耳机"], slot: "head", rare: 2, added: 22,
    art: stroke("M66 76 q-2 -30 34 -30 q36 0 34 30", "#5a6078", 4) + `<g fill="#ff7a59" stroke="#d9552f" stroke-width="2.2"><rect x="57" y="68" width="12" height="24" rx="6"/><rect x="131" y="68" width="12" height="24" rx="6"/></g>` },
  { id: "flowercrown", name: "화관", tr: ["Flower crown", "花环"], slot: "head", rare: 2, added: 22,
    art: stroke("M74 59 q26 -13 52 0", "#4f9a58", 3) + [[78, 56, "#ff8fb8", "#e0569a"], [89, 52, "#fff", "#c9b8e8"], [100, 50.5, "#b99cf0", "#8a6fd0"], [111, 52, "#fff", "#c9b8e8"], [122, 56, "#ff8fb8", "#e0569a"]].map(([x, y, fill, line]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${fill}" stroke="${line}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2" fill="#ffd84d"/>`).join("") },
  { id: "halo", name: "천사 고리", tr: ["Halo", "天使光环"], slot: "head", rare: 3, added: 22,
    art: `<ellipse cx="100" cy="36" rx="20" ry="6" fill="none" stroke="#e0a82e" stroke-width="6.5"/><ellipse cx="100" cy="36" rx="20" ry="6" fill="none" stroke="#ffe37a" stroke-width="3.2"/>` + twinkle(128, 26, 3.2, "#fff3b0") + twinkle(74, 28, 2.4, "#fff3b0") },
];
