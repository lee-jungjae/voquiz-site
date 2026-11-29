// The academic word of the day: a term of a school subject, a step harder than the student's own
// grade, so that the day's word is a chance to meet the real vocabulary of a field
// ("photosynthesis", not "plant"). Five fields take turns, a day each.
//
// The words are in academic-data.js (1,000 a grade: 200 a field), built by tools/academic_build.rb
// from the levelled lists in prefill/academic/. They were written and levelled with Claude and
// checked for form only; they are not a published list. See academic-words.md.
import { ACADEMIC, BUILT } from "./academic-data.js?v=0.1.29-tp96j9";
import { NOTES } from "./academic-notes.js?v=0.1.29-tp96j9";

export const FIELDS = [["science", "과학"], ["math", "수학"], ["social", "사회"], ["language", "언어"], ["arts", "예술·기술"]];

// The field of a day (the same for everyone): they take turns, day after day.
export function academicField(dayNumber) {
  return FIELDS[((dayNumber % FIELDS.length) + FIELDS.length) % FIELDS.length];
}
// The lists can be corrected without a new version of the app: the newest ones are a file on the
// homepage (made by tools/academic_build.rb), fetched at most once a day and kept in this browser.
// Until it arrives, and whenever it cannot be had or is not in the right form, the lists that came
// with the app are used. Only words and sentences are taken from it, never code.
const LISTS_URL = "https://lee-jungjae.github.io/voquiz-site/academic.json";
const LISTS_KEY = "wb_academic";
const DAY = 86400000;
const FIELD_IDS = FIELDS.map(([id]) => id);
function rightForm(data) {
  if (!data || typeof data !== "object" || !Number.isFinite(data.made) || !data.words || !data.notes) return false;
  for (let grade = 3; grade <= 12; grade++) {
    const of = data.words[grade];
    if (!of || FIELD_IDS.some((id) => typeof of[id] !== "string" || of[id].length > 6000 || !/^[a-z ]*$/.test(of[id]))) return false;
  }
  return FIELD_IDS.every((id) => {
    const notes = data.notes[id];
    return notes && typeof notes === "object" && Object.entries(notes).every(([word, pair]) =>
      /^[a-z]{1,24}$/.test(word) && Array.isArray(pair) && pair.length === 2 && pair.every((text) => typeof text === "string" && text.length <= 200));
  });
}
let lists = null; // { made, words, notes } from the homepage, when newer than the ones in the app
function kept() {
  try {
    const data = JSON.parse(localStorage.getItem(LISTS_KEY) || "null");
    return data && rightForm(data.lists) && data.lists.made > BUILT ? data : null;
  } catch { return null; }
}
lists = kept()?.lists || null;
export async function refreshAcademic() {
  try {
    const at = JSON.parse(localStorage.getItem(LISTS_KEY) || "null")?.at || 0;
    if (Date.now() - at < DAY) return;
    const res = await fetch(LISTS_URL, { cache: "no-cache" });
    if (!res.ok) return;
    const data = await res.json();
    if (!rightForm(data)) return;
    localStorage.setItem(LISTS_KEY, JSON.stringify({ at: Date.now(), lists: data.made > BUILT ? data : null }));
    if (data.made > BUILT && data.made !== lists?.made) { lists = data; return true; }
  } catch { /* offline, or the file is not there: the lists of the app stay */ }
}
// The words of a grade in a field.
export function academicWords(grade, field) {
  const g = Math.min(12, Math.max(3, grade));
  return String((lists?.words || ACADEMIC)[g]?.[field] || "").split(" ").filter(Boolean);
}
// What the word means in the field, when it means something else in everyday use ("root" in maths).
// Explanations are written in Korean and English only.
export function fieldNote(field, word, lang) {
  const note = (lists?.notes || NOTES)[field]?.[String(word || "").toLowerCase()];
  return note ? note[lang === "ko" ? 0 : 1] : "";
}
