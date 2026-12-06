import { clockNow } from "./clock.js?v=0.1.33-tpnatz";
// Quiz rules (no UI, no network).
// - A quiz covers the words in the chosen range PLUS every word still marked "needs review".
// - A wrong answer marks the word "needs review" and resets its streak.
// - MASTER_STREAK correct answers in a row, at least one of them typed, make a word "learned"
//   (mastered_at): it leaves the review pile and is not asked again.
// - A learned word can be put back into the quizzes once RETEST_DAYS have passed.
export const MASTER_STREAK = 3;
export const RETEST_DAYS = 3;
const DAY = 24 * 60 * 60 * 1000;
export const isLearned = (word) => Boolean(word.mastered_at);
// A word learned once keeps its mark (0033_first_learned.sql): first_mastered_at is the day it was
// first learned, kept by the server. mastered_at is empty again while the word is back in the
// quizzes (answered wrong at a check, or put back). Before 0033 only mastered_at is known.
export const learnedAt = (word) => word.first_mastered_at || word.mastered_at || null;
export const everLearned = (word) => Boolean(learnedAt(word));
export const backInQuiz = (word) => everLearned(word) && !isLearned(word); // learned once, being reviewed now
// Being reviewed: answered wrong and not cleared yet, or learned once and back in the quizzes
// (also when the student put it back by hand). These ride along with every range.
export const inReview = (word) => Boolean(word.needs_review) || backInQuiz(word);
export const canRetest = (word, now = clockNow()) => isLearned(word) && now - new Date(word.mastered_at).getTime() >= RETEST_DAYS * DAY;
// Learned, and neither learned nor asked again in the last RETEST_DAYS: ready for a check-up quiz.
// A learned word comes back for a check at growing intervals: a day after it was learned, then
// three days after that check, then a week, then three weeks. Every right answer after learning
// adds one to its streak, so the streak says which check is next.
export const REVIEW_DAYS = [1, 3, 7, 21];
export const reviewGap = (word) => REVIEW_DAYS[Math.min(REVIEW_DAYS.length - 1, Math.max(0, (word.streak || 0) - MASTER_STREAK))];
export const isRested = (word, now = clockNow()) => isLearned(word) &&
  now - Math.max(new Date(word.mastered_at).getTime(), new Date(word.last_reviewed_at || 0).getTime()) >= reviewGap(word) * DAY;
// What to save to put a learned word back into the quizzes.
export const retestPatch = (word) => ({ mastered_at: null, streak: 0, typed_ok: false, ...(word && coreSenses(word).length ? { sense_state: null } : {}) });

// ---- A word with several meanings is learned meaning by meaning (0.1.29) ----
// - Its first CORE_SENSES meanings count: each needs MASTER_STREAK right answers in a row.
// - Typing is asked once for the word (not once for each meaning).
// - The word is learned when every one of those meanings is, and it has been typed once.
// - Meanings after those come up now and then as extra questions and change nothing.
// The record is kept beside the word as sense_state = { at, of: { key: { s, r } } } (s: right
// answers in a row, r: answered wrong and not cleared yet). The fields of the word itself stay a
// summary of it (the lowest streak, any review mark), so older versions of the app read on as before.
// A meaning without a record, and every meaning when an older version answered after the record
// was written, starts from the summary of the word.
export const CORE_SENSES = 3;
const EXTRA_CHANCE = 0.15;
const meaningsOf = (word) => (word.content?.senses || []).filter((one) => one?.definition_ko || one?.definition_en);
// A meaning is told by what it says, not by its place, so a rewritten entry does not mix records up.
export function senseKey(sense) {
  const text = String(sense?.definition_en || sense?.definition_ko || "").trim().toLowerCase();
  let n = 5381;
  for (let i = 0; i < text.length; i++) n = ((n * 33) ^ text.charCodeAt(i)) >>> 0;
  return n.toString(36);
}
// The meanings that count toward learning the word ([] for a word with one meaning).
export const coreSenses = (word) => { const all = meaningsOf(word); return all.length > 1 ? all.slice(0, CORE_SENSES) : []; };
const isCore = (word, sense) => coreSenses(word).some((one) => senseKey(one) === senseKey(sense));
const time = (iso) => (iso ? new Date(iso).getTime() : 0);
const recordOf = (word) => {
  const saved = word.sense_state;
  if (!saved?.of) return null;
  return time(word.last_reviewed_at) > time(saved.at) + 1000 ? null : saved.of; // an older version answered since
};
export function senseState(word, sense) {
  const saved = recordOf(word)?.[senseKey(sense)];
  return saved ? { s: saved.s || 0, r: Boolean(saved.r) } : { s: word.streak || 0, r: Boolean(word.needs_review) };
}
// An answer that does not count (a hint was used): only the time moves, and the record with it.
export function touchPatch(word, now = new Date(clockNow())) {
  const last_reviewed_at = now.toISOString(), of = recordOf(word);
  return { last_reviewed_at, ...(of ? { sense_state: { at: last_reviewed_at, of } } : {}) };
}
// How many of the counted meanings are learned: { done, all } (null for a word with one meaning).
export function senseProgress(word) {
  const core = coreSenses(word);
  if (!core.length) return null;
  return { done: isLearned(word) ? core.length : core.filter((one) => senseState(word, one).s >= MASTER_STREAK).length, all: core.length };
}
// The meaning to ask this time: { sense, extra }.
function pickSense(word) {
  const all = meaningsOf(word);
  if (all.length < 2) return { sense: null, extra: false };
  const core = all.slice(0, CORE_SENSES), rest = all.slice(CORE_SENSES);
  if (rest.length && !isLearned(word) && Math.random() < EXTRA_CHANCE) return { sense: rest[Math.floor(Math.random() * rest.length)], extra: true };
  const states = core.map((sense) => ({ sense, ...senseState(word, sense) }));
  const open = isLearned(word) ? states : states.filter((one) => one.s < MASTER_STREAK);
  const from = open.length ? open : states;
  // One marked for review first, then the one with the fewest right answers.
  const rank = (one) => (one.r ? -1 : 0) * 100 + one.s;
  const best = Math.min(...from.map(rank));
  const ties = from.filter((one) => rank(one) === best);
  return { sense: ties[Math.floor(Math.random() * ties.length)].sense, extra: false };
}

// scope: {type:'days', days} | {type:'range', from:'YYYY-MM-DD', to:'YYYY-MM-DD'} | {type:'favorites'} | {type:'all'}
//        | {type:'review'} = only the words answered wrong and not yet cleared
//        | {type:'learned'} = a check-up: only learned words that have rested (see isRested)
export function inScope(word, scope, now = clockNow()) {
  const t = new Date(word.last_searched_at).getTime();
  switch (scope.type) {
    case "days":
      return t >= now - scope.days * DAY;
    case "range": {
      const from = scope.from ? new Date(scope.from + "T00:00:00").getTime() : -Infinity;
      const to = scope.to ? new Date(scope.to + "T23:59:59.999").getTime() : Infinity;
      return t >= from && t <= to;
    }
    case "favorites":
      return word.favorite;
    case "review":
      return inReview(word);
    default:
      return true;
  }
}

// Every word the range covers. Learned words are left out, except in the check-up of learned words.
export function quizPool(words, scope, now = clockNow()) {
  if (scope.type === "learned") return words.filter((w) => isRested(w, now));
  // (scope.noReview: only the range itself, without the words marked for review from outside it.)
  return words.filter((w) => !isLearned(w) && ((inReview(w) && !scope.noReview) || inScope(w, scope, now)));
}

// The words of one quiz: the range in random order, cut down to `max` when it holds more.
export function buildQuizSet(words, scope, now = clockNow(), max = Infinity) {
  const picked = quizPool(words, scope, now);
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  // A few learned words whose check is due ride along (not in the two special ranges).
  const due = scope.type === "review" || scope.type === "learned" ? [] : shuffled(words.filter((w) => isRested(w, now))).slice(0, DUE_PER_QUIZ);
  return [...picked.slice(0, Math.max(1, max - due.length)), ...due];
}
const DUE_PER_QUIZ = 3;

// Returns the fields to save after one answer (`sense`: the meaning that was asked, for a word with several).
export function applyAnswer(word, correct, typed = false, now = new Date(clockNow()), sense = null) {
  const last_reviewed_at = now.toISOString();
  const core = sense ? coreSenses(word) : [];
  if (core.length) {
    const of = Object.fromEntries(core.map((one) => [senseKey(one), senseState(word, one)]));
    // A meaning beyond the counted ones: practice only (the record is kept in step with the time).
    if (!isCore(word, sense)) return { last_reviewed_at, sense_state: { at: last_reviewed_at, of } };
    const was = of[senseKey(sense)];
    of[senseKey(sense)] = correct ? { s: was.s + 1, r: was.r && was.s + 1 < MASTER_STREAK } : { s: 0, r: true };
    const typed_ok = Boolean(word.typed_ok || (correct && typed)); // once for the word
    const states = Object.values(of);
    const learned = states.every((one) => one.s >= MASTER_STREAK) && typed_ok;
    return {
      streak: Math.min(...states.map((one) => one.s)),
      typed_ok,
      needs_review: states.some((one) => one.r),
      mastered_at: learned ? word.mastered_at || last_reviewed_at : null,
      last_reviewed_at,
      sense_state: { at: last_reviewed_at, of },
    };
  }
  if (!correct) return { streak: 0, needs_review: true, typed_ok: false, mastered_at: null, last_reviewed_at };
  const streak = word.streak + 1;
  const typed_ok = Boolean(word.typed_ok || typed);
  const learned = streak >= MASTER_STREAK && typed_ok;
  return {
    streak,
    typed_ok,
    needs_review: word.needs_review && !learned,
    mastered_at: learned ? word.mastered_at || last_reviewed_at : null, // a learned word asked again keeps the day it was learned
    last_reviewed_at,
  };
}

// Typed-answer check: either word of the pair (Korean or English) counts.
const clean = (s) => (s || "").normalize("NFC").replace(/\([^)]*\)/g, "").trim().toLowerCase().replace(/\s+/g, " ");

export function isCorrect(typed, content) {
  const answer = clean(typed);
  if (!answer) return false;
  const accepted = [content.headword, ...(content.counterpart || "").split(/[,;/]/)].map(clean).filter(Boolean);
  return accepted.includes(answer);
}

function shuffled(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Turns each quiz word into a question: "type" (write the word) or "choice" (pick it from four).
// Choices need three other words: from the student's list first, and when it holds fewer, from
// `fill` (words of the student's grade list, as { term_norm, content: { headword, counterpart } }).
// Two choices, then one typed (every third question), so a quiz starts with the easier kind.
// A word with several meanings is asked about one of them: the one furthest from being learned
// (see pickSense; `sense` is null for a word with one meaning).
export function makeQuestions(cards, pool, { cloze: withCloze = false, fill = [] } = {}) {
  return cards.map((word, i) => {
    const { sense, extra } = pickSense(word);
    const mine = pool.filter((w) => w.term_norm !== word.term_norm);
    const taken = new Set([word, ...mine].flatMap((w) => [w.term_norm, w.content?.headword, w.content?.counterpart]).filter(Boolean).map((s) => String(s).toLowerCase()));
    const others = mine.length >= 3 ? mine : [...mine, ...shuffled(fill.filter((w) => !taken.has(String(w.term_norm).toLowerCase()) && !taken.has(String(w.content.counterpart).toLowerCase()))).slice(0, 3 - mine.length)];
    // One answer away from being learned but never typed yet: this one has to be typed.
    const mustType = !extra && !word.typed_ok && (sense ? senseState(word, sense).s : word.streak) >= MASTER_STREAK - 1;
    if (others.length < 3 || i % 3 === 2 || mustType) return { word, kind: "type", sense, extra };
    const options = shuffled([word, ...shuffled(others).slice(0, 3)]);
    // With the setting on, now and then the question is an example sentence with the word left out (when the entry has
    // one in English that shows the word, and every choice has a plain English word to show).
    const cloze = withCloze && i % 4 === 1 && options.every((o) => englishOf(o.content)) ? clozeOf(word.content, sense) : null;
    return { word, kind: "choice", sense, extra, options, cloze };
  });
}

// The English word of an entry (the first, when several are given), or "" when it is not one plain word.
export function englishOf(content) {
  const text = /[가-힣]/.test(content?.headword || "") ? content?.counterpart : content?.headword;
  const first = (text || "").split(/[,;/]/)[0].replace(/\([^)]*\)/g, "").trim();
  return /^[A-Za-z][A-Za-z'-]*$/.test(first) ? first : "";
}
// An example sentence with the word taken out: { text, gloss } or null.
function clozeOf(content, sense) {
  const word = englishOf(content);
  if (!word) return null;
  const found = new RegExp(`\\b${word.replace(/[-']/g, "\\$&")}[a-z]*\\b`, "i");
  const pairs = [[sense?.example_en, sense?.example_ko], ...(content.examples || []).map((e) => [e?.en, e?.ko]),
    ...(content.senses || []).map((one) => [one?.example_en, one?.example_ko])];
  const hit = pairs.find(([en]) => typeof en === "string" && found.test(en));
  return hit ? { text: hit[0].replace(found, "＿＿＿"), gloss: hit[1] || "" } : null;
}

// The entry as this question sees it: the meaning being asked stands in for the first one.
export function askedContent(word, question) {
  const sense = question?.sense;
  if (!sense) return word.content;
  return { ...word.content, part_of_speech: sense.part_of_speech, counterpart: sense.counterpart || word.content.counterpart,
    definition_ko: sense.definition_ko, definition_en: sense.definition_en };
}

// Letter-by-letter comparison of a wrong typed answer with the correct word, so the student sees
// exactly which letters were wrong. Returns null when the answer is too different to be a
// spelling slip (a different word altogether).
//   -> { typed: [{ ch, ok }], answer: [{ ch, ok }] }   ok = the letter is right and in place
export function spellingDiff(typed, content) {
  const mine = [...(typed || "").normalize("NFC").trim()];
  if (!mine.length) return null;
  const targets = [content.headword, ...(content.counterpart || "").split(/[,;/]/)]
    .map((s) => [...(s || "").normalize("NFC").replace(/\([^)]*\)/g, "").trim()])
    .filter((chars) => chars.length);

  let best = null;
  for (const answer of targets) {
    const marks = commonLetters(mine.map(lower), answer.map(lower));
    const score = marks.count / Math.max(mine.length, answer.length);
    if (!best || score > best.score) best = { answer, marks, score };
  }
  if (!best || best.score < 0.5) return null;
  return {
    typed: mine.map((ch, i) => ({ ch, ok: best.marks.a[i] })),
    answer: best.answer.map((ch, i) => ({ ch, ok: best.marks.b[i] })),
  };
}

const lower = (ch) => ch.toLowerCase();

// Longest common subsequence: marks the letters two spellings share, in order.
function commonLetters(a, b) {
  const rows = a.length + 1, cols = b.length + 1;
  const table = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const marks = { a: a.map(() => false), b: b.map(() => false), count: table[0][0] };
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) { marks.a[i++] = true; marks.b[j++] = true; }
    else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return marks;
}
