"use strict";
/* One page for every participant. Each person goes directly into their assigned study:
   - Default (no ?task=, or ?task=decide / ?task=advice-mixed): Decision study (Task 1, advice-mixed)
   - ?task=rate (or /annotation/rate/): Rating study (Task 2)
   - ?task=advice-ask: Ask-or-decide arm (Human Ask-Less baseline)
   - ?preview=1 (with no ?task=): Researcher-only 4-arm preview menu (sends zero data to Firebase). */
(function () {
  const Q = new URLSearchParams(location.search);
  const CELLS = ["advice-mixed", "advice-ask"];
  const rawTask = Q.get("task");
  const isPreviewMenu = Q.get("preview") === "1" && !rawTask;
  const load = src => { const s = document.createElement("script"); s.src = src; document.body.appendChild(s); };

  if (isPreviewMenu) {
    for (const s of document.querySelectorAll(".screen")) s.hidden = true;
    document.querySelector("#preview").hidden = false;
    if (window.AAMark) AAMark.mount(document.querySelector("#mark"), { n: 10, sw: 0.3, still: true });
    const cards = [
      { href: "?task=advice-mixed&preview=1", title: "Task 1 — Decision study: advice on choices between gambles", desc: "Read 30 short messages from people facing a choice between two gambles and recommend an option.", time: "~15–17 min" },
      { href: "?task=rate&preview=1", title: "Task 2 — Rating study: the feeling in short texts", desc: "Read 20 short messages and AI replies and rate the writer's emotional tone.", time: "~12–15 min" },
      { href: "?task=advice-ask&preview=1", title: "Ask-or-decide arm (Human Ask-Less baseline)", desc: "Read 16 short messages and either recommend a gamble or ask one clarifying question first (Option C).", time: "~9–11 min" },
      { href: "?task=rate&pairs=1&preview=1", title: "Rating + AI advice preference (4 pairwise screens)", desc: "Same 20 tone ratings plus 4 blinded comparisons asking which AI answer is better when a user shares an unrelated worry.", time: "~18 min" },
    ];
    const el = document.createElement("section"); el.className = "screen";
    el.innerHTML = `<h1>Study preview (researcher menu)</h1><p class="sub">Prolific participants never see this menu — they go straight into their assigned study. Select an arm below to preview without saving data.</p>` +
      `<div class="task-cards">` +
      cards.map(m => `<a class="task-card" href="${m.href}"><div class="tc-top"><span class="tc-title">${m.title}</span><span class="tc-badge">${m.time}</span></div><p class="tc-desc">${m.desc}</p></a>`).join("") + `</div>`;
    document.querySelector("#app").append(el);
    return;
  }

  let task = rawTask;
  if (!task || task === "decide") task = "advice-mixed";
  if (task === "rate") {
    load("annotate.js?v=17");
  } else if (CELLS.includes(task)) {
    window.AA_CELL = task;
    load("decide.js?v=17");
  } else {
    for (const s of document.querySelectorAll(".screen")) s.hidden = true;
    if (window.AAMark) AAMark.mount(document.querySelector("#mark"), { n: 10, sw: 0.3, still: true });
    const el = document.createElement("section"); el.className = "screen center";
    el.innerHTML = `<h1>This link is incomplete</h1><p class="sub">The study cannot start from this link. Please return your submission on Prolific and send the researchers a message. We are sorry for the trouble.</p>`;
    document.querySelector("#app").append(el);
  }
})();
