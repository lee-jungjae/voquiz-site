// The app's own small pictures, in place of emoji (which look different on every device): drawn
// like the characters, a flat colour inside one dark line. art("fire") gives the picture as an
// element sized by the font size around it (1.15em); artUrl("fire") as an address for CSS.
// Every picture is drawn in a box of 24 x 24.
const NS = "http://www.w3.org/2000/svg";
const INK = "#3b3550";
const O = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const L = `fill="none" ${O}`;
const STAR = "m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z";
const petals = (fill) => Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(12 + Math.cos(a) * 5.4).toFixed(1)}" cy="${(12 + Math.sin(a) * 5.4).toFixed(1)}" r="4" fill="${fill}" ${O}/>`; }).join("");

const ART = {
  // ----- doing well -----
  fire: `<path d="M12 2.5c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.800 2.200-5 .3 1.500 1 2.300 1.800 2.500C10 8 10.500 5 12 2.500z" fill="#ff8a3c" ${O}/><path d="M12 13c1.200 1.300 2 2.300 2 3.600a2 2 0 0 1-4 0c0-1.300.8-2.300 2-3.600z" fill="#ffd84d"/>`,
  star: `<path d="${STAR}" fill="#ffd84d" ${O}/>`,
  spark: `<path d="M12 2.5c.8 5 2.500 7 9.500 9.500-7 2.500-8.700 4.500-9.500 9.500-.8-5-2.500-7-9.500-9.500 7-2.500 8.700-4.500 9.500-9.500z" fill="#ffd84d" ${O}/>`,
  party: `<path d="M4 20 8.500 9l6.500 6.500z" fill="#ff8fb8" ${O}/><circle cx="15" cy="5" r="1.400" fill="#ffd84d" ${O}/><circle cx="19.500" cy="9.500" r="1.400" fill="#7fd6c2" ${O}/><path d="M12.500 8c.5-2 2-3 3.500-3M16 12.500c1.500-.8 3-.5 4.500.5" ${L}/>`,
  crown: `<path d="M3.500 8l4 4L12 5l4.500 7 4-4L19 18.500H5z" fill="#ffd84d" ${O}/><path d="M6 15.500h12" ${L}/>`,
  gift: `<rect x="4" y="10" width="16" height="10.500" rx="1.500" fill="#ff8fb8" ${O}/><rect x="3" y="6.500" width="18" height="4" rx="1.200" fill="#ffc2d8" ${O}/><path d="M12 6.500v14" ${L}/><path d="M12 6.500C10 3 6.500 3.500 7.500 5.500c.5 1 2.500 1 4.500 1zm0 0c2-3.500 5.500-3 4.500-1-.5 1-2.500 1-4.500 1z" fill="#ffd84d" ${O}/>`,
  cap: `<path d="M6.500 12v4.500c1.500 1.500 3.500 2 5.500 2s4-.5 5.500-2V12" fill="#8f88d8" ${O}/><path d="M2 9.500 12 5l10 4.500L12 14z" fill="#655f9f" ${O}/><path d="M22 9.500V15" ${L}/>`,
  // ----- aims and news -----
  target: `<circle cx="11" cy="13" r="8.500" fill="#fff" ${O}/><circle cx="11" cy="13" r="5.300" fill="#ff8fb8" ${O}/><circle cx="11" cy="13" r="2" fill="#fff" ${O}/><path d="M11 13l8.500-8.500M17 4.500h2.500V7" ${L}/>`,
  flag: `<path d="M6 21.500V3" ${L}/><path d="M6 4h12l-2.700 3.800L18 11.500H6z" fill="#ff8fb8" ${O}/>`,
  finish: `<path d="M6 21.500V3" ${L}/><path d="M6 4h12v7.500H6z" fill="#fff" ${O}/><path d="M6 4h4v3.700H6zM10 7.700h4v3.800h-4zM14 4h4v3.700h-4z" fill="${INK}"/>`,
  letter: `<rect x="3" y="6" width="18" height="13" rx="2.500" fill="#fff" ${O}/><path d="M3.500 7.500 12 14l8.500-6.500" ${L}/><path d="M12 12c-1.300-.9-2.200-1.800-2.200-2.800a1.200 1.200 0 0 1 2.200-.5 1.200 1.200 0 0 1 2.200.5c0 1-.9 1.900-2.200 2.800z" fill="#e5386f"/>`,
  megaphone: `<path d="M4 10v4h3l8 4.500v-13L7 10z" fill="#ff8fb8" ${O}/><path d="M18 9.500c1 .7 1.500 1.500 1.500 2.500s-.5 1.800-1.500 2.500M8 14l1 5h2.500l-1-4.500" ${L}/>`,
  up: `<circle cx="12" cy="12" r="9" fill="#7fd6c2" ${O}/><path d="M12 17V7.500M7.800 11.500 12 7.200l4.200 4.300" ${L}/>`,
  door: `<rect x="6" y="3" width="12" height="18" rx="1.500" fill="#9aa5ff" ${O}/><circle cx="14.800" cy="12.500" r="1.100" fill="${INK}"/><path d="M3.500 21h17" ${L}/>`,
  sleep: `<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z" fill="#ffd84d" ${O}/><path d="M14.500 3.500h4l-4 4.500h4" ${L}/>`,
  mascot: `<path d="M12 4c4.700 0 8.500 3.300 8.500 7.500S16.700 19 12 19c-.8 0-1.600-.1-2.300-.3L6 20.500l.8-3.500C4.700 15.600 3.500 13.700 3.500 11.500 3.500 7.300 7.300 4 12 4z" fill="#b3aee6" ${O}/><circle cx="9.200" cy="11" r="1.100" fill="${INK}"/><circle cx="14.800" cy="11" r="1.100" fill="${INK}"/><path d="M10.500 13.800c1 .8 2 .8 3 0" ${L}/>`,
  search: `<circle cx="10.500" cy="10.500" r="6" fill="#eaf4ff" ${O}/><path d="M15 15l5.500 5.500" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`,
  pencil: `<path d="M4 20l1-4.500L15.500 5 19 8.500 8.500 19z" fill="#ffd84d" ${O}/><path d="M4 20l4.500-1L5 15.500z" fill="#fff" ${O}/><path d="M13.500 7l3.500 3.500" ${L}/>`,
  swords: `<path d="M5 4l10 10M19 4 9 14" fill="none" stroke="${INK}" stroke-width="3.600" stroke-linecap="round"/><path d="M5 4l10 10M19 4 9 14" fill="none" stroke="#dfe5f2" stroke-width="1.500" stroke-linecap="round"/><path d="M12.500 16.500l4-4M11.500 16.500l-4-4M17 17l2.500 2.500M7 17l-2.500 2.500" ${L}/>`,
  sun: `<circle cx="12" cy="12" r="4.500" fill="#ffd84d" ${O}/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700" ${L}/>`,
  sunrise: `<path d="M5 16a7 7 0 0 1 14 0z" fill="#ffd84d" ${O}/><path d="M2.500 16h19M6 19.500h12M12 4v2.500M4.500 8l1.800 1.800M19.500 8l-1.800 1.800" ${L}/>`,
  // ----- the stages of the streak challenge, and what drifts across them -----
  sprout: `<path d="M12 21v-9" ${L}/><path d="M12 13C12 9 9 6.500 4.500 6.500c0 4 3 6.500 7.500 6.500zm0-2c0-3.500 2.500-6 7.500-6 0 4-3 6-7.500 6z" fill="#8fcf6b" ${O}/>`,
  leaf: `<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z" fill="#8fcf6b" ${O}/><path d="M5 19l9-9" ${L}/>`,
  bolt: `<path d="M13.500 2.500 5 13.500h5.500l-1 8L19 10h-6z" fill="#ffd84d" ${O}/>`,
  storm: `<ellipse cx="12" cy="6" rx="8.500" ry="2.800" fill="#9aa5ff" ${O}/><ellipse cx="12.500" cy="11.500" rx="5.500" ry="2.200" fill="#b9c1ff" ${O}/><ellipse cx="13.500" cy="16.300" rx="3" ry="1.700" fill="#9aa5ff" ${O}/><path d="M14.500 20l-.8 1.500" ${L}/>`,
  wind: `<path d="M3 9h10a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7" ${L}/>`,
  rocket: `<path d="M12 2.500c3.500 2.500 5 6 5 9.500v4.500H7V12c0-3.500 1.500-7 5-9.500z" fill="#fff" ${O}/><circle cx="12" cy="9.500" r="2" fill="#9aa5ff" ${O}/><path d="M7 13l-3 3.500V19l3-1.500zm10 0 3 3.500V19l-3-1.500z" fill="#ff8fb8" ${O}/><path d="M10 16.500c0 2.500 1 4 2 5 1-1 2-2.500 2-5z" fill="#ffd84d" ${O}/>`,
  planet: `<circle cx="12" cy="12" r="6" fill="#ffa45c" ${O}/><ellipse cx="12" cy="12" rx="10" ry="3" ${L} transform="rotate(-18 12 12)"/>`,
  gem: `<path d="M7 4h10l4 5-9 11L3 9z" fill="#7cc6fe" ${O}/><path d="M3 9h18M9 9l3 11 3-11M7 4l2 5M17 4l-2 5" ${L}/>`,
  // ----- more scenery for the road of levels -----
  tree: `<rect x="10.800" y="14.500" width="2.400" height="6.500" rx="1" fill="#b98a5a" ${O}/><path d="M12 3c4 0 7 3 7 6.500S16 16 12 16s-7-3-7-6.500S8 3 12 3z" fill="#8fcf6b" ${O}/>`,
  butterfly: `<path d="M12 12C9 6 4 6 4 10c0 3 3 4 8 2zm0 0c3-6 8-6 8-2 0 3-3 4-8 2zm0 0c-3 1-5 3-4 5.500 1 2 3.500 0 4-5.500zm0 0c3 1 5 3 4 5.500-1 2-3.500 0-4-5.500z" fill="#ff8fb8" ${O}/><path d="M12 8v10" ${L}/>`,
  shell: `<path d="M12 20C6 20 3 15 3 11a9 9 0 0 1 18 0c0 4-3 9-9 9z" fill="#ffc2d8" ${O}/><path d="M12 20V6M12 20 6.500 8M12 20l5.500-12M12 20 4 12.500M12 20l8-7.500" ${L}/>`,
  fish: `<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z" fill="#ffa45c" ${O}/><circle cx="8" cy="11" r="1" fill="${INK}"/>`,
  pine: `<rect x="10.800" y="16" width="2.400" height="5" rx="1" fill="#b98a5a" ${O}/><path d="M12 2.500 6.500 10h3L5 16.500h14L14.500 10h3z" fill="#5fae6a" ${O}/>`,
  snowman: `<circle cx="12" cy="15.500" r="5.500" fill="#fff" ${O}/><circle cx="12" cy="7.500" r="3.800" fill="#fff" ${O}/><circle cx="10.700" cy="7" r=".7" fill="${INK}"/><circle cx="13.300" cy="7" r=".7" fill="${INK}"/><path d="M12 8.200l2.500.8-2.500.5z" fill="#ffa45c"/>`,
  moon: `<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z" fill="#ffe89a" ${O}/>`,
  balloon: `<path d="M12 2.500a7 7 0 0 1 7 7c0 3.500-3 6-5 7.500h-4c-2-1.500-5-4-5-7.500a7 7 0 0 1 7-7z" fill="#ff8fb8" ${O}/><path d="M12 2.500c-2 2-2.500 5-2.500 7s.5 5 1.500 7.500M12 2.500c2 2 2.500 5 2.500 7s-.5 5-1.500 7.500" ${L}/><rect x="10" y="18.500" width="4" height="3" rx=".8" fill="#b98a5a" ${O}/>`,
  mountain: `<path d="M2.500 20 9 7l4 7 2.500-4 6 10z" fill="#9aa5ff" ${O}/><path d="M9 7l-2 4 2 1 2-1z" fill="#fff" ${O}/>`,
  // ----- the lands of the league -----
  flower: `${petals("#ff8fb8")}<circle cx="12" cy="12" r="3" fill="#ffd84d" ${O}/>`,
  island: `<path d="M3 18.500c2-4 5-6 9-6s7 2 9 6z" fill="#ffd84d" ${O}/><path d="M12 12.500c0-3 .5-5 1.500-7" ${L}/><path d="M13.500 5.500c-2.500-1.500-5-1-6.500 1 2 .5 4.500.2 6.500-1zm0 0c2.500-1.500 5-.5 6 1.500-2 .3-4.500-.2-6-1.500z" fill="#8fcf6b" ${O}/><path d="M2.500 21h19" ${L}/>`,
  whale: `<path d="M3 13c0-4 3.500-6.500 8-6.500 5 0 8 3 8 6.500 1.500-.5 2.500-1.500 2.500-3 .8 3-.5 6-3.500 7.500-2 1-4.500 1.500-7 1.500-4.500 0-8-2-8-6z" fill="#7cc6fe" ${O}/><circle cx="7.500" cy="12.500" r="1" fill="${INK}"/><path d="M11 6.500C11 5 10 4 8.500 4M11 6.500C11 5 12 4 13.500 4" ${L}/>`,
  snow: `<circle cx="12" cy="12" r="9.500" fill="#e3f1fb" ${O}/><path d="M12 5.500v13M6.400 8.800l11.200 6.400M17.600 8.800 6.400 15.200" fill="none" stroke="#5aa9e6" stroke-width="1.800" stroke-linecap="round"/>`,
  rainbow: `<path d="M3.500 18a8.500 8.500 0 0 1 17 0" fill="none" stroke="#ff8fb8" stroke-width="3"/><path d="M6.500 18a5.500 5.500 0 0 1 11 0" fill="none" stroke="#ffd84d" stroke-width="3"/><path d="M9.500 18a2.500 2.500 0 0 1 5 0" fill="none" stroke="#7fd6c2" stroke-width="3"/><path d="M2 18a10 10 0 0 1 20 0M2 18h3M19 18h3" ${L}/>`,
  cloud: `<path d="M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.600-1A4.500 4.500 0 0 1 17 18.500z" fill="#fff" ${O}/>`,
};

export function art(name, cls = "") {
  const el = document.createElementNS(NS, "svg");
  el.setAttribute("viewBox", "0 0 24 24");
  el.setAttribute("class", `art-i ${cls}`.trim());
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = gloss(ART[name] || ART.star);
  return el;
}
// Flat colours running from light to deep, top to bottom: the look of the golden-capsule skins,
// for every small picture. gloss(markup) repaints fill="#colour" in a drawing; the gradients
// themselves live once in the page (an empty svg at the end of the body), named by their colour,
// so a drawing that is hidden never takes another one's colours away. White and the dark line
// colours stay as they are. strong: a deeper run, for big pictures (the road of levels).
const rgbOf = (hex) => { const v = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1); return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)); };
const toward = (hex, to, k) => { const a = rgbOf(hex), b = rgbOf(to); return `#${a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join("")}`; };
const plain = (hex) => { const [r, g, b] = rgbOf(hex), light = (r * 299 + g * 587 + b * 114) / 255000; return light > 0.97 || light < 0.3; };
const stops = (hex, strong) => `<stop offset="0" stop-color="${toward(hex, "#ffffff", strong ? 0.62 : 0.5)}"/><stop offset=".5" stop-color="${hex}"/><stop offset="1" stop-color="${toward(hex, "#4a2f7a", strong ? 0.42 : 0.26)}"/>`;
const made = new Set();
function gradientFor(hex, strong) {
  const id = `ag${strong ? "s" : ""}-${hex.slice(1).toLowerCase()}`;
  if (!made.has(id) && typeof document !== "undefined") {
    let store = document.getElementById("art-gradients");
    if (!store) { store = document.createElementNS(NS, "svg"); store.id = "art-gradients"; store.setAttribute("aria-hidden", "true"); store.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; store.innerHTML = "<defs></defs>"; (document.body || document.documentElement).append(store); }
    store.firstChild.insertAdjacentHTML("beforeend", `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(hex, strong)}</linearGradient>`);
    made.add(id);
  }
  return id;
}
export const gloss = (markup, strong = false) => markup.replace(/fill="(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))"/g, (all, hex) => (plain(hex) ? all : `fill="url(#${gradientFor(hex, strong)})"`));
// A picture already made, repainted with the deeper run.
export function glossy(el) {
  for (const node of el.querySelectorAll("[fill]")) {
    const fill = node.getAttribute("fill"), was = /^url\(#ags?-([0-9a-f]{3,6})\)$/.exec(fill);
    const hex = was ? `#${was[1]}` : fill;
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex) && !plain(hex)) node.setAttribute("fill", `url(#${gradientFor(hex, true)})`);
  }
  return el;
}
// A picture for the road of levels, in the manner of the golden-capsule skins: the deeper run of
// colour, a thin outline in a deeper shade of the shape's own colour (not the dark line of the
// small pictures), and, for the ones marked special, a soft light behind and twinkles.
const hexOf = (fill) => { const m = /^url\(#ags?-([0-9a-f]{3,6})\)$/.exec(fill || ""); return m ? `#${m[1]}` : /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(fill || "") ? fill : null; };
const twinkleAt = (x, y, r) => `<path d="M${x} ${y - r} q${r * 0.2} ${r * 0.8} ${r} ${r} q-${r * 0.8} ${r * 0.2} -${r} ${r} q-${r * 0.2} -${r * 0.8} -${r} -${r} q${r * 0.8} -${r * 0.2} ${r} -${r} z" fill="#ffe89a" stroke="#f2b84d" stroke-width=".4" stroke-linejoin="round"/>`;
// The outline colour of the road's pictures, for drawings made elsewhere in the same manner.
export const deeper = (hex) => toward(hex, "#4a2f7a", 0.42);
export const twinkleArt = twinkleAt;
export function scenic(el, special = false) {
  glossy(el);
  const shapes = [...el.querySelectorAll("*")];
  // The colour of the picture: that of its first (largest) shape. A white one (a snowman, a
  // cloud) takes a sky blue, not the colour of some small part of it such as a nose.
  const fills = shapes.map((node) => hexOf(node.getAttribute("fill"))).filter(Boolean);
  const main = fills.length && plain(fills[0]) ? "#8fc4f5" : fills.find((hex) => !plain(hex)) || "#9aa5ff";
  for (const node of shapes) {
    if ((node.getAttribute("stroke") || "").toLowerCase() !== INK) continue;
    const own = hexOf(node.getAttribute("fill"));
    node.setAttribute("stroke", toward(own && !plain(own) ? own : main, "#4a2f7a", own ? 0.42 : 0.5));
    node.setAttribute("stroke-width", own ? "1" : "1.2");
  }
  if (special) {
    el.insertAdjacentHTML("afterbegin", `<circle cx="12" cy="12" r="15" fill="${main}" opacity=".14"/><circle cx="12" cy="12" r="11.5" fill="${main}" opacity=".18"/>`);
    el.insertAdjacentHTML("beforeend", twinkleAt(21.5, 3.5, 2.4) + twinkleAt(2.5, 8, 1.5) + twinkleAt(20, 21, 1.3));
  }
  return el;
}
// On its own (a picture used as a CSS address), the gradients go inside the drawing.
const glossAlone = (markup) => { const defs = []; return markup.replace(/fill="(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))"/g, (all, hex) => { if (plain(hex)) return all; const id = `g${defs.length}`; defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(hex)}</linearGradient>`); return `fill="url(#${id})"`; }).replace(/^/, () => `<defs>${defs.join("")}</defs>`); };
export const artUrl = (name) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="0 0 24 24">${glossAlone(ART[name] || ART.star)}</svg>`)}")`;
// The pictures CSS draws by itself (before a streak count, on the urgent band).
export function artToCss() {
  for (const name of ["fire", "megaphone"]) document.documentElement.style.setProperty(`--art-${name}`, artUrl(name));
}
