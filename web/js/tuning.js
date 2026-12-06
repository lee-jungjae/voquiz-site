// Numbers that may need tuning after release: points, limits, odds. The ones below are built in.
// The server can replace any of them (app_config(), 0018_tuning_and_point_cap.sql), so that such a
// change does not need a new version of the app. The last answer is kept on this computer and
// used at once the next time the app opens.
const DEFAULTS = {
  // Streak challenge: a stage every `step` right answers. points[i] is what a right answer pays in
  // stage i + 1 (the last number holds for every later stage); bonus[i] is paid on reaching stage i + 2.
  streak: { step: 10, points: [3, 4, 5, 6, 7], bonus: [10, 20, 30, 40, 50], tries: 3 },
  // The week's goal pays perWord points for every word of the goal, never less than min.
  weekly: { perWord: 20, min: 200 },
  // The daily present: [points, how often] (relative). The average is about 67; 1,000 comes up
  // in about one box in 125. picks / plusPicks: how many boxes a day a free / a Plus student opens.
  gift: { prizes: [[10, 23.5], [20, 24], [30, 20], [50, 14], [80, 8], [100, 4], [150, 2.5], [200, 2], [300, 1.2], [500, 0.5], [1000, 0.3]], picks: 1, plusPicks: 2 },
  // The weekly league, when a week is settled: what a promotion pays, and what finishing first,
  // second and third pays (the medals). These are presents: they do not count as points earned in
  // the new week's league.
  // up[i]: what moving up INTO league i pays (bond.js; `promotion` is what it paid in every league until 0.1.31).
  league: { promotion: 100, medals: [300, 200, 100], up: [0, 150, 200, 300, 400, 500, 1000] },
  // The bond with a character: what each thing adds to it, and how many strokes a day count.
  love: { search: 1, quiz: 2, streak: 2, duel: 3, gift: 2, tap: 1, tapMax: 3, goal: 5, learn: 1, dayMax: 20 }, // dayMax: the most it rises in a day
  // The most questions in one word quiz; a wider range is cut down at random.
  quiz: { max: 15 },
  // Points for the everyday things (app.js): a search, the most search points in a day, a word
  // nobody had looked up before, the word of the day, the first time a word is learned, sharing,
  // the bonus of the sunrise background and of the lion, and what the first change of name costs.
  points: { search: 5, searchMax: 100, discovery: 10, dailyWord: 20, learn: 10, share: 30, sunrise: 5, lion: 10, nameCost: 50 },
  // Playing: points a quiz question costs and how many quizzes are free, the time to answer (ms),
  // the goals a week can have and the one chosen at first, how often a tap on the character pays
  // and the most it pays in a day, and the most points a catch in the yard pays and its daily total.
  play: { quizFee: 3, freeQuizzes: 3, questionMs: 10000, typedMs: 20000, weekGoals: [10, 20, 35, 50, 70], weekDefault: 10, tapChance: 0.1, tapMax: 20, catchMost: 5, catchDaily: 10 },
  // The shop: what a common and a rare prop cost, the hearts a basic capsule takes, the points it
  // pays when nothing is left to give, and the points a golden capsule costs.
  shop: { wearCommon: 200, wearRare: 400, basicHearts: 5, basicAgain: 40, goldPoints: 600 },
};
const KEY = "wb_tuning";
let remote = {};
try { remote = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* nothing saved */ }

const positive = (n) => typeof n === "number" && Number.isFinite(n) && n > 0;
const whole = (n) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 100000;
const numbers = (list) => Array.isArray(list) && list.length > 0 && list.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0);
// What a group may contain. Anything else that arrives is ignored, so a typo on the server
// cannot break the app: the built-in number stays.
const CHECKS = {
  streak: { step: positive, points: numbers, bonus: numbers, tries: positive },
  weekly: { perWord: positive, min: (n) => typeof n === "number" && n >= 0 },
  gift: { prizes: (list) => Array.isArray(list) && list.length > 0 && list.every((p) => Array.isArray(p) && positive(p[0]) && positive(p[1])), picks: positive, plusPicks: positive },
  quiz: { max: positive },
  points: { search: whole, searchMax: whole, discovery: whole, dailyWord: whole, learn: whole, share: whole, sunrise: whole, lion: whole, nameCost: whole },
  play: { quizFee: whole, freeQuizzes: whole, questionMs: (n) => whole(n) && n >= 3000 && n <= 120000, typedMs: (n) => whole(n) && n >= 3000 && n <= 120000,
    weekGoals: (list) => numbers(list) && list.length <= 6 && list.every((n) => positive(n) && Number.isInteger(n)), weekDefault: positive,
    tapChance: (n) => typeof n === "number" && n >= 0 && n <= 1, tapMax: whole, catchMost: positive, catchDaily: whole },
  shop: { wearCommon: positive, wearRare: positive, basicHearts: (n) => positive(n) && Number.isInteger(n) && n <= 50, basicAgain: whole, goldPoints: positive },
  league: { promotion: (n) => typeof n === "number" && n >= 0, medals: numbers, up: numbers },
  love: { search: whole, quiz: whole, streak: whole, duel: whole, gift: whole, tap: whole, tapMax: whole, goal: whole, learn: whole, dayMax: whole },
};

export function tuning(group) {
  const out = { ...DEFAULTS[group] };
  const sent = remote?.[group];
  if (sent && typeof sent === "object") {
    for (const [key, ok] of Object.entries(CHECKS[group])) if (key in sent && ok(sent[key])) out[key] = sent[key];
  }
  return out;
}

// Takes what the server sent. Returns true if anything changed (the screen should be drawn again).
export function setTuning(config) {
  const next = config && typeof config === "object" && !Array.isArray(config) ? config : {};
  const changed = JSON.stringify(next) !== JSON.stringify(remote);
  remote = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full or off */ }
  return changed;
}
