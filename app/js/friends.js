// Friends: asking by email (the other has to accept), five invite codes each (whoever enters
// one is a friend at once), the page where the list is looked after, and the 10 points friends
// can give each other once a day (the receiver collects them and sees who they came from).
// Like duel.js, this gets what it needs from app.js through `c`.

export function initFriends(c) {
  const { h, t, state, api } = c;
  let lastFetch = 0;
  // What the page is showing besides the data: a message, the email being typed, a row asking "really?".
  const ui = { notice: null, email: "", code: "", confirm: null, busy: false, sharing: null, tab: "friends" }; // tab: friends | gifts | add

  const who = (other) => c.nameOf(other.nickname, other.tag);
  // A name as it is shown in a row: the level first, small, the same everywhere (as in the rankings).
  const named = (other) => c.h("span", { class: "who-line" }, c.levelMini(other), who(other));
  // When a friend was last here (never "now" or a clock time).
  const seen = (other) => {
    const hours = state.seen?.get(other.id);
    if (hours == null) return null;
    // Hours on the first day ("within 3 hours"), then days, then weeks; after a month, no record.
    const days = Math.floor(hours / 24);
    const text = hours < 24 ? t("{n}시간 이내", { n: hours + 1 }) : days < 2 ? t("어제") : days < 7 ? t("{n}일 전", { n: days })
      : days < 30 ? t("{n}주 전", { n: Math.floor(days / 7) }) : t("최근 접속 기록 없음");
    return c.h("span", { class: `seen${hours < 1 ? " now" : ""}` }, ` · ${text}`);
  };
  const all = () => state.friends || [];
  const incoming = () => all().filter((f) => f.status === "incoming");
  // Points between friends: whom I gave to today, what waits for me, what I collected lately.
  const gifts = () => state.gifts || { sent: [], waiting: [], got: [] };
  const waiting = () => (state.giftSetup ? [] : gifts().waiting || []);
  const given = (f) => (gifts().sent || []).includes(f.other.id);
  const ERRORS = () => ({
    friend_nobody: t("이 이메일로 가입한 친구를 찾지 못했어요."),
    friend_self: t("내 이메일이에요. 친구의 이메일을 넣어 주세요."),
    friend_already: t("이미 친구예요."),
    friend_pending: t("이미 친구 신청을 보냈어요. 수락을 기다리고 있어요."),
    friend_limit: t("보낸 신청이 너무 많아요. 수락을 기다려 주세요."),
    friend_gone: t("이미 처리된 신청이에요."),
    invite_invalid: t("없는 초대 코드예요. 다시 확인해 주세요."),
    invite_used: t("이미 다른 친구가 쓴 초대 코드예요."),
    invite_self: t("내 초대 코드는 내가 쓸 수 없어요."),
    invite_once: t("초대 코드는 한 번만 입력할 수 있어요."),
    gift_already: t("오늘은 이미 하트를 보냈어요. 내일 또 보낼 수 있어요."),
    gift_not_friend: t("친구에게만 하트를 보낼 수 있어요."),
  });
  const explain = (err) => ERRORS()[err?.code] || t("문제가 생겼어요. 잠시 후 다시 시도해 주세요.");

  // ---------- data ----------

  async function refresh(force) {
    if (!state.user || (!force && Date.now() - lastFetch < 60000)) return;
    lastFetch = Date.now();
    try {
      state.friends = await api.listFriends();
      c.loadLevels((state.friends || []).map((f) => f.other)); // not awaited
      api.friendsSeen?.().then((list) => { state.seen = new Map((list || []).map((x) => [x.id, x.hours])); c.render(); }).catch(() => {}); // not awaited
      state.friendSetup = false;
      await loadGifts();
    } catch (err) {
      // The database part (0005_friends.sql) has not been installed yet.
      if (err?.status === 404 || err?.code === "PGRST202") state.friendSetup = true;
      else console.error(err);
      return;
    }
    c.render();
  }

  // The points friends gave (0020_point_gifts.sql). A database without that part has no gifts: the buttons stay away.
  async function loadGifts() {
    try {
      state.gifts = await api.pointGifts(c.today());
      state.giftSetup = false;
    } catch (err) {
      if (err?.status === 404 || err?.code === "PGRST202") state.giftSetup = true;
      else console.error(err);
    }
  }
  // Gives a friend today's 10 points. They are new points: mine stay as they are.
  async function give(f) {
    if (ui.busy || given(f)) return;
    ui.busy = true;
    const mark = () => { state.gifts = { ...gifts(), sent: [...(gifts().sent || []), f.other.id] }; };
    try {
      await api.sendPointGift(f.other.id, c.today());
      mark();
      c.counted?.("sent");
      ui.notice = null;
      c.toastText(t("{name}에게 ♥ 하트를 보냈어요!", { name: who(f.other) }));
    } catch (err) {
      console.error(err);
      if (err?.status === 401) { ui.busy = false; await c.fail(err); return c.render(); }
      if (err?.code === "gift_already") mark();
      ui.notice = explain(err);
    }
    ui.busy = false;
    c.render();
  }
  // Collects every gift that waits: the points arrive, and the app says who they came from.
  // Takes the hearts that wait: all of them, or one friend's (from: that friend's id). back: a
  // heart goes back to each friend whose heart was taken (unless they had one from me today).
  // A heart is not points: five of them are a capsule (grow.js).
  async function collect(from, back) {
    const mine = waiting().filter((g) => !from || g.from.id === from);
    if (ui.busy || !mine.length) return;
    ui.busy = true;
    try {
      const result = await api.claimPointGifts(from || null);
      const got = result.gifts || [];
      if (got.length) {
        c.addHearts(got.length);
        const names = [...new Set(got.map((g) => who(g.from)))];
        c.toastText(names.length > 1
          ? t("{name} 외 {m}명의 하트 {n}개를 받았어요!", { name: names[0], m: names.length - 1, n: got.length })
          : got.length > 1 ? t("{name}의 하트 {n}개를 받았어요!", { name: names[0], n: got.length }) : t("{name}의 하트를 받았어요!", { name: names[0] }));
      }
      if (back) {
        const givers = new Set(got.map((g) => g.from.id));
        let sent = 0;
        for (const f of all().filter((x) => x.status === "accepted" && givers.has(x.other.id) && !given(x))) {
          try {
            await api.sendPointGift(f.other.id, c.today());
            c.counted?.("sent");
            state.gifts = { ...gifts(), sent: [...(gifts().sent || []), f.other.id] };
            sent += 1;
          } catch (err) {
            if (err?.code !== "gift_already") console.error(err);
          }
        }
        if (sent) setTimeout(() => c.toastText(sent > 1 ? t("하트 {n}개를 다시 보냈어요!", { n: sent }) : t("하트를 다시 보냈어요!")), 1700);
      }
      await loadGifts();
    } catch (err) {
      console.error(err);
      if (err?.status === 401) { ui.busy = false; await c.fail(err); return c.render(); }
      ui.notice = explain(err);
    }
    ui.busy = false;
    c.render();
  }

  async function loadInvites() {
    state.invites = null; // loading
    try {
      state.invites = await api.myInvites();
    } catch (err) {
      console.error(err);
      state.invites = [];
    }
    c.render();
  }

  // Runs one change (ask, accept, remove...), says how it went, and reads the list again.
  async function run(action, done) {
    if (ui.busy) return;
    ui.busy = true;
    ui.confirm = null;
    try {
      const result = await action();
      ui.notice = null;
      c.toastText(typeof done === "function" ? done(result) : done);
    } catch (err) {
      console.error(err);
      if (err?.status === 401) { ui.busy = false; await c.fail(err); return c.render(); }
      ui.notice = explain(err);
    }
    ui.busy = false;
    await refresh(true);
    c.render();
  }

  // Asks by email. Used by this page and by the duel screen. Returns a sentence to show.
  async function ask(email) {
    try {
      const status = await api.requestFriend(email);
      await refresh(true);
      return { ok: true, text: status === "accepted" ? t("서로 신청해서 바로 친구가 됐어요!") : t("친구 신청을 보냈어요. 친구가 수락하면 대결할 수 있어요.") };
    } catch (err) {
      console.error(err);
      return { ok: false, text: explain(err) };
    }
  }

  // ---------- notices ----------

  const badge = () => incoming().length + waiting().length;

  function banner() {
    const first = incoming()[0], gift = waiting()[0];
    // Going to the friends page by a banner puts it away, until someone new sends one.
    const shown = [
      // A gift from a friend: pressing it goes to where the hearts are taken (the friends page's
      // gifts tab), so the student sees who sent them and can send one back.
      gift && c.banner(`gift:${gift.id}:${waiting().length}`, (gone) => h("button", { class: "duel-banner gift", onclick: () => { gone(); ui.sharing = null; ui.tab = "gifts"; if (state.tab !== "friends") c.openPage("friends"); else c.render(); } },
        h("span", { class: "duel-vs", "aria-hidden": "true" }, h("i", { class: "heart-i" })),
        h("span", { class: "duel-text" },
          h("b", null, t("{name}의 하트가 왔어요", { name: who(gift.from) })),
          waiting().length > 1 && h("small", null, t("외 {n}명", { n: waiting().length - 1 }))),
        h("span", { class: "go" }, t("하트 받기")))),
      first && c.banner(`friend:${first.id}:${incoming().length}`, (gone) => h("button", { class: "duel-banner friend", onclick: () => { gone(); open(); } },
        h("span", { class: "duel-vs", "aria-hidden": "true" }, "+"),
        h("span", { class: "duel-text" },
          h("b", null, t("{name}의 친구 신청이 왔어요", { name: who(first.other) })),
          incoming().length > 1 && h("small", null, t("외 {n}명", { n: incoming().length - 1 }))),
        h("span", { class: "go" }, t("보기")))),
    ].filter(Boolean);
    return shown.length ? h("div", { class: "duel-banners" }, shown) : null;
  }

  function open() {
    ui.sharing = null;
    if (incoming().length) ui.tab = "add"; // a request waits: straight to where it is answered
    if (state.tab !== "friends") c.openPage("friends");
  }

  // ---------- the page ----------

  // What a friend receives: the code, where to get VOQUIZ, and what to do.
  function inviteText(code) {
    return [
      t("VOQUIZ에서 같이 단어 공부하자!"),
      `${t("초대 코드")}: ${code}`,
      c.storeUrl && `${t("설치")}: ${c.storeUrl}`,
      t("설치하고 Google로 로그인한 다음 초대 코드를 입력하면 돼."),
    ].filter(Boolean).join("\n");
  }
  async function copy(text, done) {
    try {
      await navigator.clipboard.writeText(text);
      c.toastText(done);
    } catch (err) {
      console.error(err);
      c.toastText(t("복사하지 못했어요. 코드를 직접 알려 주세요."));
    }
  }
  const unused = () => (state.invites || []).filter((code) => !code.used);

  // The invitation: one unused code, the download link and the steps, ready to send.
  function inviteView() {
    const codes = unused();
    const code = codes[ui.sharing % Math.max(1, codes.length)]?.code;
    const back = () => { ui.sharing = null; c.render(); };
    const head = h("div", { class: "page-head" },
      h("button", { class: "back", "aria-label": t("뒤로"), title: t("뒤로"), onclick: back }, "←"),
      h("h2", { class: "page-title" }, t("친구 초대하기")));
    if (!code) return [head, h("div", { class: "notice" }, t("초대장을 모두 썼어요."))];
    const text = inviteText(code);
    return [
      head,
      h("div", { class: "ticket" },
        h("div", { class: "ticket-top" }, c.logoIcon(44), h("div", null, h("b", null, t("VOQUIZ 초대장")), h("small", null, t("{name}이(가) 초대했어요", { name: c.displayName() })))),
        h("div", { class: "ticket-code" }, h("small", null, t("초대 코드")), h("b", null, code)),
        h("ol", { class: "guide-steps" },
          h("li", null, h("span", null, c.storeUrl
            ? [t("아래 링크에서 VOQUIZ를 크롬에 설치해요."), h("a", { class: "ticket-link", href: c.storeUrl, target: "_blank", rel: "noopener" }, c.storeUrl)]
            : t("크롬에 VOQUIZ를 설치해요."))),
          h("li", null, t("Google 계정으로 로그인해요.")),
          h("li", null, t("초대 코드를 입력하면 가입되고, 바로 친구가 돼요."))),
        h("p", { class: "small muted" }, t("이 코드는 한 명만 쓸 수 있어요."))),
      !c.storeUrl && h("p", { class: "small muted center", style: "margin-top:10px" }, t("설치 링크는 크롬 웹 스토어에 등록하면 여기에 자동으로 들어가요.")),
      codes.length > 1 && h("p", { class: "center act-note" },
        h("button", { class: "link", onclick: () => { ui.sharing += 1; c.render(); } }, t("다른 초대 코드 보기"))),
      h("p", { class: "act" },
        h("button", { class: "btn wide", onclick: async () => {
          // The system's own share sheet where there is one; otherwise the message is copied.
          if (navigator.share) {
            try { await navigator.share({ title: "VOQUIZ", text }); return; } catch (err) { if (err?.name === "AbortError") return; }
          }
          copy(text, t("초대 메시지를 복사했어요. 친구에게 붙여 넣어 보내세요!"));
        } }, t("초대 메시지 보내기"))),
      h("p", { class: "center act-note" },
        h("button", { class: "link", onclick: () => copy(code, t("초대 코드를 복사했어요.")) }, t("코드만 복사"))),
    ];
  }

  function view() {
    if (ui.sharing !== null && !state.friendSetup) return inviteView();
    const head = h("div", { class: "page-head" },
      h("button", { class: "back", "aria-label": t("뒤로"), title: t("뒤로"), onclick: () => c.openPage("friends") }, "←"),
      h("h2", { class: "page-title" }, t("친구")));
    if (state.friendSetup) {
      return [head, h("div", { class: "notice" }, t("친구 기능을 쓰려면 Supabase SQL Editor에서 0005_friends.sql을 한 번 실행해야 해요."))];
    }
    refresh(false);
    if (state.invites === undefined) loadInvites();
    const asking = incoming();
    const friends = all().filter((f) => f.status === "accepted");
    const sent = all().filter((f) => f.status === "outgoing");
    const left = unused().length;

    // The hearts that wait, friend by friend (a friend may have sent on several days).
    const byFriend = () => {
      const rows = new Map();
      for (const g of waiting()) rows.set(g.from.id, { from: g.from, n: (rows.get(g.from.id)?.n || 0) + 1 });
      return [...rows.values()];
    };
    // The badge of an item that waits (a gift to collect, a request to answer).
    const fresh = () => h("em", { class: "row-new", title: t("새로 왔어요"), "aria-label": t("새로 왔어요") }, "N");
    const giftRow = (g, when) => h("div", { class: `duel-row gift${when ? "" : " hot"}` },
      h("span", { class: "gift-mark", "aria-hidden": "true" }, h("i", { class: "heart-i" })),
      h("span", { class: "who" }, h("span", null, named(g.from), !when && fresh()), when && h("small", null, new Date(g.at).toLocaleDateString(c.locale(), { month: "long", day: "numeric" }))),
      h("b", { class: "gift-points", "aria-hidden": "true" }, h("i", { class: "heart-i" })));
    const tabs = [
      ["friends", t("친구 목록"), friends.length, 0],
      !state.giftSetup && ["gifts", t("선물 받기"), null, waiting().length],
      ["add", t("추가·초대"), null, asking.length],
    ].filter(Boolean);
    const tab = tabs.some(([id]) => id === ui.tab) ? ui.tab : "friends";
    const show = (id) => () => { ui.tab = id; ui.confirm = null; c.render(); };

    // ----- the list of friends -----
    const friendsTab = () => h("section", { class: "duel-list" },
      !state.giftSetup && friends.length > 0 && h("p", { class: "small muted gift-hint" }, t("하루에 한 번, 친구마다 ♥ 하트를 보낼 수 있어요. 내 포인트는 줄지 않아요.")),
      friends.length === 0
        ? h("div", { class: "empty small" }, t("아직 친구가 없어요. 이메일로 신청하거나 초대 코드를 보내 보세요."),
            h("p", { style: "margin-top:12px" }, h("button", { class: "btn", onclick: show("add") }, t("친구 추가"))))
        : friends.map((f) => h("div", { class: "duel-row" },
            c.face?.(f.other),
            h("span", { class: "who" }, named(f.other), h("small", null, [f.other.grade && `G${f.other.grade}`, f.other.no_duels && t("대결 안 받음")].filter(Boolean).join(" · "), seen(f.other))),
            ui.confirm === f.id
              ? [h("button", { class: "mini danger", onclick: () => run(() => api.removeFriend(f.id), t("친구 목록에서 지웠어요.")) }, t("정말 삭제")),
                 h("button", { class: "link", onclick: () => { ui.confirm = null; c.render(); } }, t("취소"))]
              : [!state.giftSetup && h("button", { class: `gift-heart${given(f) ? " sent" : ""}`, disabled: given(f) || ui.busy,
                   title: given(f) ? t("오늘은 이미 하트를 보냈어요. 내일 또 보낼 수 있어요.") : t("하트 보내기"), "aria-label": given(f) ? t("오늘은 이미 하트를 보냈어요. 내일 또 보낼 수 있어요.") : t("하트 보내기"),
                   onclick: () => give(f) }, h("i", { class: "heart-i", "aria-hidden": "true" }), given(f) ? t("보냄") : t("보내기")),
                 h("button", { class: "mini buy", disabled: Boolean(f.other.no_duels), onclick: () => c.startDuel(f.other) }, t("대결")),
                 h("button", { class: "link", onclick: () => { ui.confirm = f.id; c.render(); } }, t("삭제"))])));

    // ----- gifts: what waits, what came in the last seven days (who and when), whom I gave to today -----
    const givenToday = friends.filter(given);
    const giftsTab = () => [
      h("section", { class: "duel-list gifts" },
        h("h3", null, t("받은 하트"), waiting().length > 0 && h("small", null, String(waiting().length))),
        // Each friend's hearts are an item of their own: taken, or taken with one sent back.
        waiting().length > 1 && h("div", { class: "gift-all" },
          h("button", { class: "mini", disabled: ui.busy, onclick: () => collect(null, false) }, t("모두 받기")),
          h("button", { class: "gift-heart", disabled: ui.busy, onclick: () => collect(null, true) }, h("i", { class: "heart-i", "aria-hidden": "true" }), t("모두 받고 보내기"))),
        waiting().length > 0
          ? byFriend().map(({ from, n }) => {
              const friend = friends.find((f) => f.other.id === from.id);
              return h("div", { class: "duel-row hot gift take" },
                h("span", { class: "gift-mark", "aria-hidden": "true" }, h("i", { class: "heart-i" })),
                h("span", { class: "who" }, h("span", null, named(from), n > 1 && ` ×${n}`, fresh())),
                // the two ways to take it stay side by side: together on the name's line, or together under it
                h("span", { class: "gift-acts" },
                  h("button", { class: "mini", disabled: ui.busy, onclick: () => collect(from.id, false) }, t("받기")),
                  friend && !given(friend) && h("button", { class: "gift-heart", disabled: ui.busy, onclick: () => collect(from.id, true) }, h("i", { class: "heart-i", "aria-hidden": "true" }), t("받고 보내기"))));
            })
          : h("div", { class: "empty small" }, t("받을 하트가 없어요."))),
      h("section", { class: "duel-list" },
        h("h3", null, t("최근 받은 하트")),
        (gifts().got || []).length > 0 ? gifts().got.slice(0, 12).map((g) => giftRow(g, true)) : h("div", { class: "empty small" }, t("최근 7일 동안 받은 하트가 없어요."))),
      givenToday.length > 0 && h("section", { class: "duel-list" },
        h("h3", null, t("오늘 보낸 하트"), h("small", { class: "plain" }, String(givenToday.length))),
        givenToday.map((f) => h("div", { class: "duel-row gift" },
          h("span", { class: "gift-mark", "aria-hidden": "true" }, h("i", { class: "heart-i" })),
          h("span", { class: "who" }, named(f.other)),
          h("b", { class: "gift-points", "aria-hidden": "true" }, h("i", { class: "heart-i" }))))),
    ];

    // ----- adding friends: requests to answer, asking by email, requests I sent, invitations -----
    const addTab = () => [
      asking.length > 0 && h("section", { class: "duel-list" },
        h("h3", null, t("받은 친구 신청"), h("small", null, String(asking.length))),
        asking.map((f) => h("div", { class: "duel-row hot" },
          h("span", { class: "who" }, h("span", null, named(f.other), fresh()), f.other.grade && h("small", null, `G${f.other.grade}`)),
          h("button", { class: "mini buy", onclick: () => run(() => api.answerFriend(f.id, true), t("{name}와(과) 친구가 됐어요!", { name: who(f.other) })) }, t("수락")),
          h("button", { class: "link", onclick: () => run(() => api.answerFriend(f.id, false), t("신청을 거절했어요.")) }, t("거절"))))),
      h("section", { class: "duel-list" },
        h("h3", null, t("친구 추가")),
        h("form", { class: "row", onsubmit: async (e) => {
          e.preventDefault();
          ui.email = document.getElementById("friend-email").value.trim();
          if (!ui.email || ui.busy) return;
          ui.busy = true;
          const result = await ask(ui.email);
          ui.busy = false;
          if (result.ok) { ui.email = ""; ui.notice = null; c.toastText(result.text); } else ui.notice = result.text;
          c.render();
        } },
          h("input", { type: "email", id: "friend-email", autocomplete: "off", value: ui.email, placeholder: t("친구의 이메일"), "aria-label": t("친구의 이메일"), style: "flex:1" }),
          h("button", { class: "btn" }, t("신청")))),
      sent.length > 0 && h("section", { class: "duel-list" },
        h("h3", null, t("보낸 신청")),
        sent.map((f) => h("div", { class: "duel-row" },
          h("span", { class: "who" }, named(f.other)),
          h("span", { class: "tagline" }, t("초대됨")),
          h("button", { class: "link", onclick: () => run(() => api.removeFriend(f.id), t("신청을 취소했어요.")) }, t("취소"))))),
      h("section", { class: "duel-list invites" },
        h("h3", null, t("친구 초대")),
        h("div", { class: "invite-card" },
          h("div", { class: "invite-left" },
            h("b", null, !state.invites ? "…" : t("남은 초대장 {n}장", { n: left })),
            h("small", null, t("초대 코드로 가입한 친구는 바로 내 친구가 돼요."))),
          h("button", { class: "btn", disabled: !state.invites || left === 0, onclick: () => { ui.sharing = 0; c.render(); } }, t("친구에게 공유하기")))),
    ];

    return [
      head,
      ui.notice && h("div", { class: "notice" }, ui.notice),
      c.heartBox(), // the hearts collected for the capsule machine: above every tab
      // What waits for an answer is counted on its tab; inside the tab each such item carries a badge.
      h("div", { class: `segment${tabs.length === 3 ? " three" : ""} friend-tabs`, role: "tablist" }, tabs.map(([id, label, count, alert]) =>
        h("button", { role: "tab", "aria-selected": String(tab === id), onclick: show(id) },
          label, count != null && h("small", null, String(count)), alert > 0 && h("em", { class: "dot" }, String(alert))))),
      tab === "gifts" ? giftsTab() : tab === "add" ? addTab() : friendsTab(),
    ];
  }

  return { refresh, badge, banner, open, view, ask, inviteText, unusedInvites: unused, loadInvites, collect, gifts: () => waiting().length };
}
