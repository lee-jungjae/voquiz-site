// Three things that reward staying with the app:
//  - achievements: eighteen things that are counted (words, quizzes, collecting, friends, keeping at
//    it), five stages each, a present for every stage. They are the second tab of the level sheet.
//  - the league's presents: what arriving in each league gives (shown on the league's page).
//  - the bond with a character (affinity): it rises with what the student does, never ends, and
//    shows as hearts round the character. Its number and gauge are in the character's own sheet.
// Kept with the account: `ach` { got: { id: stages taken }, n: { dw, quiz, caps, sent, goals },
// lg: [leagues whose first-arrival present was given] } and `love` { by: { character: n }, day, taps }.
// Nothing here needs the server to know anything new.
import { art } from "./art.js?v=0.1.31-tpmwvo";
import { TIERS } from "./league.js?v=0.1.31-tpmwvo";
import { tuning } from "./tuning.js?v=0.1.31-tpmwvo";

// The hearts: at these numbers the hearts round a character become a richer kind.
export const HEART_AT = [10, 30, 60, 100, 150];
const AFTER = 100; // past the last kind: something to celebrate every so many
// The set that arriving in the last league gives (goods.js: wears marked `league`).
export const STAR_SET = ["starcrown", "starsticker", "starmedal", "starwand", "milkycape", "stardust"];

// One heart shape, glossy like the app's pictures; each kind is a richer one: plain, twin, sparkling, rainbow, golden.
const HP = "M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.9 4.5 6.5 4.5c2 0 3.6 1 5.5 3 1.9-2 3.5-3 5.5-3 3.6 0 5.6 3.7 4.1 7.2C19.5 16.4 12 21 12 21z";
const GR = [["#ffb3cf", "#ff5c93", "#e0447c"], ["#ff9cc0", "#ff3d7f", "#c92a66"], ["#ffb0ea", "#b45cff", "#8a3fd1"], null, ["#fff3b0", "#f2a81e", "#c98207"]];
let hid = 0;
export function heart(kind = 0, size = 20) {
  const id = `lh${hid += 1}`, g = GR[kind];
  // Rainbow: clear candy colours, warm ones first, so it reads as a rainbow even when tiny.
  const stops = g ? `<stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/>` : `<stop offset=".06" stop-color="#ff4f93"/><stop offset=".32" stop-color="#ff9a3c"/><stop offset=".58" stop-color="#ffe24a"/><stop offset=".73" stop-color="#5fe39a"/><stop offset=".84" stop-color="#4cc4ff"/><stop offset=".95" stop-color="#a97bff"/>`;
  const line = g ? g[2] : "#6a45c9";
  const rich = kind >= 3 && size >= 24; // tiny ones stay a clean heart. Large: the two best ones: a glow behind, a white rim inside, more sparkles
  const rim = rich && kind === 4 ? `<path d="${HP}" transform="translate(12 12.8) scale(.76) translate(-12 -12.8)" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity="${kind === 3 ? 0.75 : 0.6}"/>` : "";
  const one = (tr) => `<g transform="${tr}"><path d="${HP}" fill="url(#${id})" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>${rim}<path d="M6.2 7.2c1.2-1.1 2.6-1.1 3.4-.3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/></g>`;
  const spark = (x, y, r) => `<path d="M${x} ${y - r} q${r * 0.18} ${r * 0.82} ${r} ${r} q${-r * 0.82} ${r * 0.18} ${-r} ${r} q${-r * 0.18} ${-r * 0.82} ${-r} ${-r} q${r * 0.82} ${-r * 0.18} ${r} ${-r}z" fill="#fff" stroke="${line}" stroke-width=".6"/>`;
  const glow = rich ? `<circle cx="12" cy="12" r="13" fill="url(#${id}g)"/>` : "";
  const sparks = size < 24 ? "" : kind === 2 ? spark(18.5, 5.5, 3.8) + spark(4.5, 17.5, 2.2) : kind === 3 ? spark(19.5, 5, 3.8) + spark(3.8, 17.5, 2.6) + spark(20, 18.5, 1.8) : kind === 4 ? spark(19.5, 5, 4.2) + spark(3.8, 17.5, 3) + spark(20.5, 18.5, 2.2) + spark(4, 4.5, 1.8) : "";
  const body = glow + (kind === 1 ? one("translate(6.5 1) scale(.72)") + one("translate(-1 3.5) scale(.86)") : one(rich ? "translate(12 12.5) scale(.93) translate(-12 -12.5)" : "") + sparks);
  const halo = rich ? `<radialGradient id="${id}g"><stop offset=".45" stop-color="${kind === 3 ? "#fff0a8" : "#ffd45e"}" stop-opacity=".95"/><stop offset="1" stop-color="${kind === 3 ? "#ffd1f0" : "#ffe9a3"}" stop-opacity="0"/></radialGradient>` : "";
  const el = document.createElement("span");
  el.className = "love-h";
  el.setAttribute("aria-hidden", "true");
  // As a picture of its own: the page's rules for drawings (a character's svg moves and stretches) do not reach it.
  const img = document.createElement("img");
  img.alt = "";
  img.width = img.height = size;
  img.draggable = false;
  img.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26" width="${size}" height="${size}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="${g ? 0 : 1}" y2="1">${stops}</linearGradient>${halo}</defs>${body}</svg>`);
  el.append(img);
  return el;
}

// What the character says when it has been picked up and put down again (the wide screen's yard).
// Its own lines for a few; otherwise by what it is (an animal, a plant, a sweet, a thing).
const DROP_LINES = {
  held: ["으앗, 내려 줘~!", "우와, 높다 높아!", "어디로 가는 거야?"],
  own: {
    rabbit: { bounce: "깡충! 이 정도는 식은 죽 먹기지.", thrown: "귀가 펄럭펄럭 했어!", fell: "아야… 당근 하나 주면 용서할게." },
    bubble: { bounce: "말풍선은 원래 둥실둥실이야.", thrown: "말문이 막혔어…", fell: "바람 빠질 뻔했잖아!" },
  },
  "동물": { bounce: "폴짝! 착지 성공!", thrown: "나 방금 날았어? 날았지!", fell: "아야… 살살 해 줘." },
  "식물·과일": { bounce: "통통! 잘 익은 소리 났지?", thrown: "잎사귀가 다 날아가는 줄 알았어!", fell: "으앙, 멍들겠어." },
  "디저트": { bounce: "말랑! 안 부서졌어.", thrown: "토핑이 흔들렸어!", fell: "부스러기 떨어졌잖아…" },
  "물건": { bounce: "딸깍! 멀쩡해.", thrown: "빙글빙글, 어지러워!", fell: "쿵! 고장 나는 줄 알았네." },
  "기타": { bounce: "통통! 한 번 더!", thrown: "어질어질… 세상이 돈다.", fell: "아야… 그래도 괜찮아!" },
};

export function initBond(c) {
  const { h, t, state } = c;
  const me = () => state.user;
  const timers = {};
  const keep = (key, now) => {
    clearTimeout(timers[key]);
    const send = () => { if (me()) c.api.saveProfile({ [key]: me()[key] }).catch(console.error); };
    if (now) send(); else timers[key] = setTimeout(send, 1200);
  };
  const coin = () => h("i", { class: "coin-i", "aria-hidden": "true" }, "P");
  const tix = (kind) => h("i", { class: `tix ${kind}`, "aria-hidden": "true" });
  const who = () => c.myShop().character;
  const nameOf = (id) => t(c.CHARACTERS.find((x) => x.id === id)?.name || "");

  // ================= achievements =================
  const kept = () => me()?.ach || {};
  const counts = () => kept().n || {};
  // Things nothing else counts: the word of the day found, quizzes played, capsules opened, hearts sent, weeks with the goal reached.
  function count(what, n = 1) {
    if (!me()?.grade) return;
    me().ach = { ...kept(), n: { ...counts(), [what]: (counts()[what] || 0) + n } };
    keep("ach");
  }
  const own = (...kinds) => c.myShop().owned.filter((key) => kinds.includes(String(key).split(":")[0])).length;
  const n = c.numbers; // what the app already counts (app.js)
  const ACH = [
    { id: "words", cat: "word", icon: "search", tint: "#e3ecff", name: "단어 사냥꾼", goals: [5, 20, 50, 150, 400], text: (g) => t("단어 {g}개 찾기", { g }), now: n.words },
    { id: "learned", cat: "word", icon: "gem", tint: "#e6f6ee", name: "단어 박사", goals: [3, 10, 30, 80, 200], text: (g) => t("단어 {g}개 다 익히기", { g }), now: n.learned },
    { id: "found", cat: "word", icon: "flag", tint: "#e6f6ee", name: "첫 발자국", goals: [1, 3, 10, 25, 60], text: (g) => t("첫 발견 {g}개", { g }), now: n.found },
    { id: "daily", cat: "word", icon: "sun", tint: "#fff3c4", name: "오늘의 단어 단골", goals: [1, 3, 10, 30, 80], text: (g) => t("오늘의 단어 {g}번 찾기", { g }), now: () => counts().dw || 0 },
    { id: "quiz", cat: "play", icon: "pencil", tint: "#efe6ff", name: "퀴즈 단골", goals: [1, 5, 20, 60, 150], text: (g) => t("퀴즈 {g}번 풀기", { g }), now: () => Math.max(counts().quiz || 0, n.quizzes()) },
    { id: "streak", cat: "play", icon: "fire", tint: "#ffe6d6", name: "불꽃 연속왕", goals: [5, 10, 20, 35, 50], text: (g) => t("연속 도전 {g}연속 달성", { g }), now: n.streak },
    { id: "duel", cat: "play", icon: "swords", tint: "#e3ecff", name: "대결 승부사", goals: [1, 3, 10, 25, 60], text: (g) => t("대결에서 {g}번 이기기", { g }), now: n.wins },
    { id: "chars", cat: "collect", icon: "who", tint: "#fff0d6", name: "캐릭터 수집가", goals: [2, 4, 8, 15, 30], capsule: true, text: (g) => t("캐릭터 {g}마리 모으기", { g }), now: n.characters },
    { id: "wears", cat: "collect", icon: "crown", tint: "#fff3c4", name: "멋쟁이", goals: [1, 3, 8, 20, 40], capsule: true, text: (g) => t("소품·스킨 {g}개 모으기", { g }), now: () => own("wear", "skin") },
    { id: "themes", cat: "collect", icon: "rainbow", tint: "#efe6ff", name: "테마 수집가", goals: [1, 2, 5, 10, 20], capsule: true, text: (g) => t("테마·색상·배경 {g}개 모으기", { g }), now: () => own("theme", "bg", "concept", "font") },
    { id: "caps", cat: "collect", icon: "gift", tint: "#ffe6d6", name: "캡슐 뽑기왕", goals: [1, 3, 10, 25, 60], text: (g) => t("캡슐 {g}번 열기", { g }), now: () => counts().caps || 0 },
    { id: "sent", cat: "friend", icon: "letter", tint: "#ffe3ee", name: "하트 배달부", goals: [1, 5, 20, 50, 150], capsule: true, text: (g) => t("하트 {g}번 보내기", { g }), now: () => counts().sent || 0 },
    { id: "got", cat: "friend", icon: "balloon", tint: "#ffe3ee", name: "인기쟁이", goals: [1, 5, 20, 50, 150], text: (g) => t("하트 {g}번 받기", { g }), now: () => me()?.hearts?.all || 0 },
    { id: "friends", cat: "friend", icon: "party", tint: "#e6f6ee", name: "단짝 친구", goals: [1, 2, 3, 5, 10], capsule: true, text: (g) => t("친구 {g}명 사귀기", { g }), now: n.friends },
    { id: "gift", cat: "steady", icon: "sunrise", tint: "#fff3c4", name: "개근상", goals: [2, 3, 7, 14, 30], text: (g) => t("매일 선물 {g}일 연속 받기", { g }), now: n.giftDays },
    { id: "goal", cat: "steady", icon: "target", tint: "#ffe6d6", name: "목표 달성왕", goals: [1, 2, 4, 8, 16], text: (g) => t("주간 목표 {g}주 달성", { g }), now: () => Math.max(counts().goals || 0, n.goalRun()) },
    { id: "league", cat: "steady", icon: "mountain", tint: "#e6e8fb", name: "리그 등반가", goals: [2, 3, 4, 5, 7], text: (g) => t("{name} 도달", { name: c.tierName(g - 1) }), now: () => n.top() + 1, show: () => t("지금 {name}", { name: c.tierName(n.top()) }) },
    { id: "level", cat: "steady", icon: "rocket", tint: "#efe6ff", name: "레벨 여행자", goals: [3, 5, 10, 20, 35], text: (g) => t("레벨 {g} 도달", { g }), now: () => c.grow().level(), show: () => `Lv.${c.grow().level()}` },
  ];
  const CATS = [["all", "전체"], ["word", "단어"], ["play", "퀴즈·대결"], ["collect", "모으기"], ["friend", "친구"], ["steady", "꾸준히"]];
  const STAGES = 5;
  const stage = (a) => Math.min(STAGES, Math.max(0, Number(kept().got?.[a.id]) || 0));
  const ready = (a) => stage(a) < STAGES && a.now() >= a.goals[stage(a)];
  const readyCount = () => (me()?.grade ? ACH.filter(ready).length : 0);
  // What a stage gives: the first ones come quickly and give a little; the third gives a capsule
  // where the achievement is about collecting or friends; the last gives a golden capsule too.
  const rewardOf = (a, s) => [[{ points: 30 }], [{ points: 50 }], a.capsule ? [{ ticket: "basic", n: 1 }] : [{ points: 100 }], [{ points: 200 }], [{ ticket: "gold", n: 1 }, { points: 300 }]][s] || [];
  const giftArt = (g) => (g.points ? h("span", { class: "ach-pay" }, coin(), `+${g.points}`) : h("span", { class: "ach-pay" }, tix(g.ticket), t(g.ticket === "gold" ? "황금 캡슐" : "캡슐 1개")));
  function take(a) {
    if (!ready(a)) return;
    const s = stage(a);
    me().ach = { ...kept(), got: { ...(kept().got || {}), [a.id]: s + 1 } };
    keep("ach", true);
    const got = c.grow().give(rewardOf(a, s));
    c.sfx.cheer(who());
    if (got.some((g) => g.ticket)) c.toastText(t("캡슐을 받았어요! 상점에서 열어 보세요."));
    c.grow().openLevels(true);
    c.render();
  }
  function card(a) {
    const s = stage(a), done = s >= STAGES, goal = a.goals[Math.min(STAGES - 1, s)], now = a.now(), can = !done && now >= goal;
    const from = s > 0 ? a.goals[s - 1] : 0;
    const part = done ? 100 : Math.round(Math.min(1, Math.max(0, (now - from) / Math.max(1, goal - from))) * 100);
    return h("div", { class: `ach${can ? " ready" : ""}${done ? " done" : ""}` },
      h("span", { class: "ach-ic", style: `--tint:${a.tint}`, "aria-hidden": "true" }, a.icon === "who" ? c.portrait(who()) : art(a.icon)),
      h("span", { class: "ach-tx" },
        h("b", null, t(a.name)),
        h("small", null, done ? t("5단계 모두 달성") : a.text(goal), can ? ` · ${t("달성!")}` : !done && [" · ", h("strong", null, a.show ? a.show() : `${Math.min(now, goal)} / ${goal}`)]),
        h("span", { class: "ach-pips", role: "img", "aria-label": t("{n}단계 / {m}", { n: s, m: STAGES }) }, Array.from({ length: STAGES }, (_, i) => h("i", { class: i < s ? "on" : i === s ? "now" : "", style: `--p:${part}%` })))),
      h("span", { class: "ach-rw" }, done ? h("b", { class: "ach-ok" }, "✓ ", t("완료")) : [rewardOf(a, s).map(giftArt), can && h("button", { class: "ach-take", onclick: () => take(a) }, t("보상 받기"))]));
  }
  // The second tab of the level sheet: what can be taken first, what is finished last.
  function achView() {
    const cat = state.achCat || "all";
    const order = (a) => (ready(a) ? 0 : stage(a) >= STAGES ? 2 : 1);
    const list = ACH.filter((a) => cat === "all" || a.cat === cat).sort((a, b) => order(a) - order(b));
    return h("div", { class: "lv-road ach-list" },
      h("div", { class: "ach-cats", role: "tablist" }, CATS.map(([id, name]) => h("button", { class: `ach-cat${cat === id ? " on" : ""}`, role: "tab", "aria-selected": String(cat === id), onclick: () => { state.achCat = id; c.grow().openLevels(); } }, t(name)))),
      list.map(card));
  }
  const achSummary = () => t("업적 {n} / {m} 단계", { n: ACH.reduce((sum, a) => sum + stage(a), 0), m: ACH.length * STAGES }) + (readyCount() ? ` · ${t("받을 보상 {n}개", { n: readyCount() })}` : "");

  // ================= the league's presents =================
  const upPoints = (tier) => { const lg = tuning("league"); return Number(lg.up?.[tier] ?? lg.promotion) || 0; };
  // Besides the points: what the FIRST arrival in a league gives.
  const FIRST = { 3: [{ ticket: "basic", n: 1 }], 4: [{ ticket: "basic", n: 1 }], 5: [{ ticket: "gold", n: 1 }], 6: [{ ticket: "gold", n: 1 }, ...STAR_SET.map((id) => ({ item: `wear:${id}` }))] };
  const firstTaken = (tier) => (Array.isArray(kept().lg) ? kept().lg : []).includes(tier);
  // Called when a week has moved the student up to `tier`. Gives what a first arrival gives and
  // returns it as words for the result sheet ("" when there is nothing, or it was given before).
  function leagueArrive(tier) {
    const gifts = FIRST[tier];
    if (!gifts || firstTaken(tier) || !me()) return "";
    me().ach = { ...kept(), lg: [...(Array.isArray(kept().lg) ? kept().lg : []), tier] };
    keep("ach", true);
    c.grow().give(gifts, true);
    return [tier === TIERS.length - 1 && t("‘별나라 여행자’ 풀세트"), t(gifts[0].ticket === "gold" ? "황금 캡슐" : "캡슐 1개")].filter(Boolean).join(" · ");
  }
  // The last league's first three of a week get a golden capsule besides the medal's points.
  function starMedal() {
    c.grow().give([{ ticket: "gold", n: 1 }], true);
    return t("황금 캡슐");
  }
  function leagueTable(mine) {
    const last = TIERS.length - 1;
    const pay = (tier) => [FIRST[tier] && tix(FIRST[tier][0].ticket), upPoints(tier) > 0 && h("span", { class: "lg-coin" }, coin(), `+${upPoints(tier)}`)];
    const here = (tier) => tier === mine && h("span", { class: "lg-here" }, t("지금 여기"));
    const set = h("span", { class: "lg-big", "aria-hidden": "true" }, c.portrait(`${who()}~~${STAR_SET.join(".")}`));
    return h("section", { class: "block lg-gifts" },
      h("h3", null, t("리그 보상")),
      h("p", { class: "small muted" }, t("올라갈 때마다 포인트를 받고, 처음 도착하면 선물도 받아요.")),
      h("div", { class: "lg-final" },
        h("div", { class: "lg-top" }, h("span", { class: "lg-n" }, String(last + 1)), h("span", null, h("b", null, c.tierName(last), here(last)), h("small", null, t("처음 도착하면 ‘별나라 여행자’ 풀세트!")))),
        h("div", { class: "lg-set" }, set, h("div", null,
          h("div", { class: "lg-parts" }, STAR_SET.map((id) => h("span", null, t(c.wearName(id))))),
          h("div", { class: "lg-plus" }, pay(last))))),
      Array.from({ length: last }, (_, i) => last - 1 - i).map((tier) => h("div", { class: "lg-tier", style: `background:${TIERS[tier].bg};color:${TIERS[tier].ink}` },
        h("span", { class: "lg-n" }, String(tier + 1)),
        h("span", { class: "lg-name" }, h("b", null, c.tierName(tier), here(tier)), h("small", null, tier === 0 ? t("여기서 시작해요") : tier === 4 ? t("도전 과제 캐릭터 ‘{name}’", { name: nameOf("unicorn") }) : t("올라오면"))),
        h("span", { class: "lg-pay" }, tier === 4 && h("span", { class: "lg-who", "aria-hidden": "true" }, c.portrait("unicorn")), pay(tier)))),
      h("p", { class: "small muted" }, t("별나라에서는 주간 1~3등에게 황금 캡슐을 하나씩 더 줘요.")));
  }

  // ================= the bond with a character =================
  const love = () => me()?.love || {};
  const loveOf = (id = who()) => Math.max(0, Math.floor(Number(love().by?.[id]) || 0));
  const kindOf = (n) => Math.max(0, HEART_AT.filter((at) => n >= at).length - 1);
  // What was last reached, and what comes next.
  const lastMark = (n) => (n >= HEART_AT[4] ? HEART_AT[4] + Math.floor((n - HEART_AT[4]) / AFTER) * AFTER : [...HEART_AT].reverse().find((at) => n >= at) || 0);
  const nextMark = (n) => HEART_AT.find((at) => n < at) || lastMark(n) + AFTER;
  const WHY = { search: "단어 찾기!", quiz: "퀴즈 완료!", streak: "연속 도전!", duel: "대결 승리!", gift: "매일 선물!", tap: "쓰다듬기!", goal: "주간 목표 달성!", learn: "단어 익힘!" };
  // Something the student did with the character at their side. why: one of WHY.
  function gain(why) {
    if (!me()?.grade || !WHY[why]) return;
    const rules = tuning("love"), by = Number(rules[why]) || 0;
    if (by <= 0) return;
    // A day has its limit (dayMax, for all characters together), and stroking counts a few times a day.
    let l = love().day === c.today() ? love() : { ...love(), day: c.today(), taps: 0, got: 0 };
    const room = Math.max(0, rules.dayMax - (l.got || 0));
    const add = Math.min(by, room);
    if (add <= 0) return;
    if (why === "tap") {
      if ((l.taps || 0) >= rules.tapMax) return;
      l = { ...l, taps: (l.taps || 0) + 1 };
    }
    l = { ...l, got: (l.got || 0) + add };
    const id = who(), before = loveOf(id), after = before + add;
    me().love = { ...l, by: { ...(l.by || {}), [id]: after } };
    keep("love");
    (state.loveUp ||= []).push({ why, n: add });
    if (lastMark(after) > lastMark(before)) state.loveNew = { id, at: lastMark(after), was: before };
    setTimeout(playUp, 80);
  }
  const today = () => ({ got: love().day === c.today() ? love().got || 0 : 0, max: tuning("love").dayMax });
  const SPOTS = [[2, 30, 20], [78, 22, 16], [16, 4, 24], [90, 52, 15], [46, -8, 18]];
  // The hearts that rise round the character: more of them, and of a richer kind, as the bond grows.
  function hearts(id = who()) {
    const now = loveOf(id);
    if (now < HEART_AT[0]) return null; // no hearts until the first kind is reached
    const kind = kindOf(now), many = Math.min(5, 3 + kind);
    return h("span", { class: "love-hearts", "aria-hidden": "true" }, SPOTS.slice(0, many).map(([x, y, size], i) => {
      const el = heart(kind, size);
      el.classList.add("love-puff");
      el.style.cssText = `left:${x}%;top:${y}%;animation-delay:${i * 0.55}s`;
      return el;
    }));
  }
  // Which kind of heart the character in use has earned (-1: none yet). Others see it too: it is
  // published as a fourth part of the look ("id~skin~wears~h2", profiles.look).
  const myKind = () => (loveOf() >= HEART_AT[0] ? kindOf(loveOf()) : -1);
  const lookWithLove = (look) => { if (myKind() < 0) return look; const parts = String(look).split("~"); while (parts.length < 3) parts.push(""); return [...parts.slice(0, 3), `h${myKind()}`].join("~"); };
  const kindIn = (look) => { const m = /^h([0-4])$/.exec(String(look || "").split("~")[3] || ""); return m ? Number(m[1]) : -1; };
  // Small hearts for a small picture of a character (a row of the rankings).
  function miniHearts(kind) {
    if (kind < 0) return null;
    return h("span", { class: "love-hearts tiny", "aria-hidden": "true" }, [[15, 6, 10]].map(([x, y, size]) => {
      const el = heart(kind, size);
      el.classList.add("love-puff");
      el.style.cssText = `left:${x}%;top:${y}%`; // still: a list has many of them
      return el;
    }));
  }
  // The bond's number: a small tag at the character's feet that opens its sheet. The same on every screen (the
  // first screen's character, the yard's lead), and not always there: it shows while the pointer is on the
  // character, for a few seconds after a tap (peek()), and while the bond rises (app.css: .yard-love).
  function numberTag() {
    const now = loveOf();
    if (now < 1) return null;
    const tag = h("span", { class: "yard-love", role: "button", title: t("{name} 보기", { name: nameOf(who()) }) }, heart(kindOf(now), 13), h("span", { class: "love-n" }, String(now)));
    tag.addEventListener("click", (e) => { e.stopPropagation(); openDetail(); });
    return tag;
  }
  // The first screen's character has just been tapped (or its bond rises): its number shows for a while.
  let peekOff = 0;
  function peek(ms = 3500) {
    const tag = document.querySelector("main .mascot .yard-love");
    if (!tag) return;
    tag.classList.add("show");
    clearTimeout(peekOff);
    peekOff = setTimeout(() => document.querySelector("main .mascot .yard-love")?.classList.remove("show"), ms);
  }
  // For the yard of the wide screen: [the hearts, the number's tag].
  function yardLove() {
    const now = loveOf();
    if (now < 1) return null;
    return { key: `${who()}|${now}`, nodes: [hearts(), numberTag()] };
  }
  // A new kind of heart (or, later, another hundred): said once, on the first screen.
  function newCard() {
    const mark = state.loveNew;
    if (!mark || mark.id !== who()) return null;
    const name = nameOf(mark.id), kind = kindOf(mark.at), fresh = HEART_AT.includes(mark.at);
    const off = () => { state.loveNew = null; c.render(); };
    clearTimeout(timers.card);
    timers.card = setTimeout(() => { if (state.loveNew === mark) off(); }, 12000);
    return h("button", { class: "love-card", onclick: off },
      h("b", null, t("{name} 친밀도 {n} 달성!", { name, n: mark.at })),
      h("small", null, fresh ? t("이제 {name} 주위에 새 하트가 나와요", { name }) : t("{name}가 정말 좋아해요", { name })),
      h("span", { class: "love-new" }, fresh && kind > 0 ? [heart(kind - 1, 20), " → ", heart(kind, 24)] : heart(kind, 24)));
  }
  // The character's own sheet: its number, the gauge to the next heart, the five hearts.
  function openDetail(id = who()) {
    document.getElementById("sheet")?.remove();
    const ch = c.CHARACTERS.find((x) => x.id === id);
    const now = loveOf(id), from = lastMark(now), to = nextMark(now);
    const close = () => el.remove();
    const el = h("div", { id: "sheet", class: "sheet-wrap", onclick: (e) => { if (e.target === el) close(); } },
      h("div", { class: "sheet love-sheet", role: "dialog", "aria-modal": "true", "aria-label": nameOf(id) },
        h("div", { class: "love-big" }, c.portrait(id === who() ? c.myLook() : id), hearts(id)),
        h("h2", null, nameOf(id)),
        h("p", { class: "small muted love-vibe" }, [ch?.vibe && t(ch.vibe), c.lineOf(id)].filter(Boolean).join(" · ")),
        h("div", { class: "love-box" },
          h("div", { class: "love-num" }, heart(kindOf(now), 30), h("b", null, String(now)), h("span", null, t("친밀도"))),
          h("div", { class: "love-bar", role: "img", "aria-label": `${now} / ${to}` }, h("i", { style: `width:${Math.round(((now - from) / (to - from)) * 100)}%` })),
          h("div", { class: "love-next" }, now < HEART_AT[4] ? t("다음 하트까지") : t("다음 축하까지"), " ", h("b", null, String(to - now)),
            id === who() && h("span", { class: "love-today" }, " · ", today().got >= today().max ? t("오늘은 다 채웠어요") : t("오늘 {n} / {m}", { n: today().got, m: today().max }))),
          h("div", { class: "love-steps" }, HEART_AT.map((at, i) => h("span", { class: `love-st${now >= at ? " got" : ""}${kindOf(now) === i && now >= at ? " now" : ""}` }, heart(i, 26), h("em", null, String(at)))))),
        h("div", { class: "love-btns" },
          h("button", { class: "btn soft", onclick: close }, t("닫기")),
          id === who() && h("button", { class: "btn", onclick: () => { close(); c.grow().openWardrobe(); } }, t("꾸미기")))));
    document.body.append(el);
  }
  // The moment the bond rises, wherever the character can be seen: it jumps for joy, hearts burst
  // out of it, and what was gained (with why) flies to the number, which grows.
  const BURST = [[-74, -40, 22], [-48, -78, 18], [0, -96, 26], [48, -78, 18], [76, -38, 22], [-88, 8, 15], [88, 10, 15]];
  let playing = false;
  function playUp() {
    const list = state.loveUp || [];
    if (!list.length || playing || document.getElementById("sheet")) return;
    const host = c.loveHost?.();
    if (!host?.isConnected) return;
    state.loveUp = [];
    const shown = [];
    for (const g of list) { const same = shown.find((x) => x.why === g.why); if (same) same.n += g.n; else shown.push({ ...g }); }
    const now = loveOf(), total = shown.reduce((sum, g) => sum + g.n, 0);
    const num = () => document.querySelector(".love-n");
    const still = Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    if (still || !host.animate) { c.render(); return; }
    playing = true;
    host.classList.add("love-show"); // the yard's number shows for the while
    setTimeout(() => host.classList.remove("love-show"), 4200);
    peek(4200);
    const face = host.matches(".mascot") ? host : host.querySelector(".mascot");
    if (face) {
      face.classList.remove("jump"); void face.offsetWidth; face.classList.add("jump");
      Object.assign(face.dataset, { eyes: "happy", mouth: "laugh" });
      setTimeout(() => { face.classList.remove("jump"); Object.assign(face.dataset, { eyes: "default", mouth: "smile" }); }, 1300);
    }
    c.sfx.chirp?.(who());
    const box = host.getBoundingClientRect(), cx = box.left + box.width / 2, kind = kindOf(now);
    // Above the character, and above what it is saying.
    const said = [...host.querySelectorAll(".m-say, .yard-say")].map((el) => el.getBoundingClientRect()).filter((b) => b.width > 8 && b.height > 8);
    const top = Math.max(8, Math.min(box.top, ...said.map((b) => b.top)) - 40);
    const hadNum = Boolean(num());
    const layer = h("div", { class: "love-fx", "aria-hidden": "true" });
    for (const [i, [x, y, size]] of BURST.entries()) {
      const el = heart(kind, size);
      el.classList.add("love-burst");
      el.style.cssText = `left:${cx}px;top:${box.top + box.height * 0.46}px;--x:${x}px;--y:${y}px;animation-delay:${i * 30}ms`;
      layer.append(el);
    }
    document.body.append(layer);
    let at = Math.max(0, now - total);
    if (num()) num().textContent = String(at);
    shown.slice(-3).forEach((g, i, all) => setTimeout(() => {
      const add = i === 0 ? total - all.slice(1).reduce((sum, x) => sum + x.n, 0) : g.n; // what was merged away is counted with the first
      const chip = h("span", { class: "love-plus" }, h("small", null, t(WHY[g.why])), heart(kind, 18), ` +${add}`);
      chip.style.cssText = `left:${cx}px;top:${top}px`;
      layer.append(chip);
      const goal = num()?.getBoundingClientRect();
      const dx = goal ? goal.left + goal.width / 2 - cx : 0, dy = goal ? goal.top - top : 40;
      const fly = chip.animate([
        { transform: "translate(-50%, 30px) scale(.5)", opacity: 0, offset: 0 },
        { transform: "translate(-50%, -6px) scale(1.15)", opacity: 1, offset: 0.14 },
        { transform: "translate(-50%, 0) scale(1)", opacity: 1, offset: 0.2 },
        { transform: "translate(-50%, 0) scale(1)", opacity: 1, offset: 0.72 },
        { transform: `translate(calc(-50% + ${dx}px), ${dy}px) scale(.4)`, opacity: 0.2, offset: 1 },
      ], { duration: 1700, easing: "ease-in-out", fill: "forwards" });
      fly.finished.then(() => {
        chip.remove();
        at += add;
        const el = num();
        if (!el) return;
        el.textContent = String(Math.min(now, at));
        el.animate([{ transform: "scale(1)" }, { transform: "scale(1.55)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
      }, () => {});
    }, i * 800));
    // The screen is drawn again only when something new has to appear (the first hearts, a new kind of heart): a redraw would cut the character short.
    setTimeout(() => { layer.remove(); playing = false; if (!hadNum || state.loveNew) c.render(); else if (num()) num().textContent = String(loveOf()); }, Math.min(3, shown.length) * 800 + 1500);
  }
  // What a character says after being picked up and put down: kind "held", "bounce", "thrown" or "fell".
  function dropLine(id, kind) {
    if (kind === "held") return t(DROP_LINES.held[Math.floor(Math.random() * DROP_LINES.held.length)]);
    const ch = c.CHARACTERS.find((x) => x.id === id);
    const group = DROP_LINES.own[id] || DROP_LINES[ch ? c.kindOf(ch) : "기타"] || DROP_LINES["기타"];
    return t(group[kind] || "");
  }

  // For a tile of the shop: a heart and the number, nothing to press.
  const tag = (id) => (loveOf(id) > 0 ? h("span", { class: "love-tag", title: t("친밀도"), "aria-label": `${t("친밀도")} ${loveOf(id)}` }, heart(kindOf(loveOf(id)), 12), String(loveOf(id))) : null);
  return { peek, numberTag, tag, myKind, lookWithLove, kindIn, miniHearts, count, readyCount, achView, achSummary, upPoints, leagueArrive, starMedal, leagueTable, gain, loveOf, hearts, yardLove, newCard, openDetail, playUp, dropLine };
}
