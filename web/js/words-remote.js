// The recommended words (wordlists.js) and their short definitions (worddefs.js) can be corrected
// without a new version of the app: the newest ones are a file on the homepage (made by
// tools/words_file.rb), fetched at most once a day and kept in this browser. Until it arrives, and
// whenever it cannot be had or is not in the right form, the lists that came with the app are used.
// Only words and sentences are taken from it, never code.
import { WORD_LISTS } from "./wordlists.js?v=0.1.31-tpmo61";
import { WORD_DEFS } from "./worddefs.js?v=0.1.31-tpmo61";
import { WORDS_BUILT } from "./words-built.js?v=0.1.31-tpmo61";

const URL_ = "https://lee-jungjae.github.io/voquiz-site/words.json";
const KEY = "wb_words";
const DAY = 86400000;
const text = (x, most) => typeof x === "string" && x.length > 0 && x.length <= most;
function rightForm(data) {
  if (!data || typeof data !== "object" || !Number.isFinite(data.made) || !data.lists || !data.defs || typeof data.defs !== "object") return false;
  for (let grade = 3; grade <= 12; grade++) {
    const list = data.lists[grade];
    if (!Array.isArray(list) || list.length < 20 || list.length > 5000) return false;
    if (!list.every((pair) => Array.isArray(pair) && pair.length === 2 && text(pair[0], 40) && text(pair[1], 80))) return false;
  }
  return Object.entries(data.defs).every(([word, pair]) => text(word, 40) && Array.isArray(pair) && pair.length === 2 && text(pair[0], 300) && text(pair[1], 300));
}
function use(data) {
  for (let grade = 3; grade <= 12; grade++) WORD_LISTS[grade] = data.lists[grade];
  for (const word of Object.keys(WORD_DEFS)) delete WORD_DEFS[word];
  Object.assign(WORD_DEFS, data.defs);
}
let using = WORDS_BUILT;
try {
  const kept = JSON.parse(localStorage.getItem(KEY) || "null")?.lists;
  if (kept && rightForm(kept) && kept.made > WORDS_BUILT) { use(kept); using = kept.made; }
} catch { /* nothing kept, or it is broken: the lists of the app */ }

export async function refreshWords() {
  try {
    const at = JSON.parse(localStorage.getItem(KEY) || "null")?.at || 0;
    if (Date.now() - at < DAY) return false;
    const res = await fetch(URL_, { cache: "no-cache" });
    if (!res.ok) return false;
    const data = await res.json();
    if (!rightForm(data)) return false;
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), lists: data.made > WORDS_BUILT ? data : null })); }
    catch { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), lists: null })); } // no room to keep it: fetched again next time
    if (data.made > using) { use(data); using = data.made; return true; }
  } catch { /* offline, or the file is not there: the lists of the app stay */ }
  return false;
}
