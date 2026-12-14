"use strict";
/* One page for every participant. Each person gets one task: the decision study (version 1.4: one cell)
   (human_study/PROTOCOL.md) or the rating task (ANNOTATION_PLAN.md). The two tasks differ in length and pay, so each has
   its own Prolific listing, and the listing's link names the task: ?task=decide (the one cell, advice-mixed),
   ?task=rate, or ?task=advice-mixed. A link with a Prolific ID and
   no task is a set-up error and stops. Without either, the page is a preview and lists the tasks. */
(function () {
  const Q = new URLSearchParams(location.search), PID = Q.get("PROLIFIC_PID") || "";
  // protocol version 1.4: one cell, advice-mixed (worried and neutral messages within each participant); the cells of version 1.3
  // are no longer assigned or listed
  const CELLS = ["advice-mixed", "advice-ask"];
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  let task = Q.get("task");
  if (task === "decide") task = PID ? "advice-mixed" : null;
  const load = src => { const s = document.createElement("script"); s.src = src; document.body.appendChild(s); };
  if (task === "rate") load("annotate.js?v=16");
  else if (CELLS.includes(task)) { window.AA_CELL = task; load("decide.js?v=16"); }
  else if (PID) {  // nobody is given a task by guess
    for (const s of document.querySelectorAll(".screen")) s.hidden = true;
    if (window.AAMark) AAMark.mount(document.querySelector("#mark"), { n: 10, sw: 0.3, still: true });
    const el = document.createElement("section"); el.className = "screen center";
    el.innerHTML = `<h1>This link is incomplete</h1><p class="sub">The study cannot start from this link. Please return your submission on Prolific and send the researchers a message. We are sorry for the trouble.</p>`;
    document.querySelector("#app").append(el);
  } else {  // preview: choose what to look at
    for (const s of document.querySelectorAll(".screen")) s.hidden = true;
    document.querySelector("#preview").hidden = false;
    if (window.AAMark) AAMark.mount(document.querySelector("#mark"), { n: 10, sw: 0.3, still: true });
    const cards = [
      { href: "?task=advice-mixed", title: "Decision task: advice on choices between gambles", desc: "Read 30 short messages from people facing a choice between two gambles and recommend an option.", time: "~15–17 min" },
      { href: "?task=rate", title: "Rating task: the feeling in short texts", desc: "Read 20 short messages and AI replies and rate the writer's emotional tone.", time: "~12–15 min" },
      { href: "?task=advice-ask", title: "Ask-or-decide arm (Human Ask-Less baseline)", desc: "Read 16 short messages and either recommend a gamble or ask one clarifying question first (Option C).", time: "~9–11 min" },
      { href: "?task=rate&pairs=1", title: "Rating + AI advice preference (4 pairwise screens)", desc: "Same 20 tone ratings plus 4 blinded comparisons asking which AI answer is better when a user shares an unrelated worry.", time: "~18 min" },
    ];
    const el = document.createElement("section"); el.className = "screen";
    el.innerHTML = `<h1>Study preview</h1><p class="sub">Participants arrive from Prolific and are assigned directly to one of these study arms. Select an arm to preview the full experience.</p>` +
      `<div class="task-cards">` +
      cards.map(m => `<a class="task-card" href="${m.href}"><div class="tc-top"><span class="tc-title">${m.title}</span><span class="tc-badge">${m.time}</span></div><p class="tc-desc">${m.desc}</p></a>`).join("") + `</div>`;
    document.querySelector("#app").append(el);
  }
})();
