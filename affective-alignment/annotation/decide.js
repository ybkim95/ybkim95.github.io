"use strict";
/* Decision task (human_study/PROTOCOL.md). Version 1.5 runs advice-mixed by default: each participant reads the 30+1 messages
   of a deck (worried vs neutral within-subject), cannot click choices until the reading timer unlocks, logs granular reaction
   times (read_lock, first_click, final_click, submit, changes, away_ms), completes uncontaminated funnel debriefing + validated
   open-access PAQ-S (Preece et al., 2023), and returns to Prolific with completion code C14HV36T. */
(async function () {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const CFG = window.STUDY_CONFIG || {}, Q = new URLSearchParams(location.search);
const EMU = ["localhost", "127.0.0.1"].includes(location.hostname) && Q.has("emulator") ? +Q.get("emulator") || 9010 : 0;
const IS_PREVIEW = Q.get("preview") === "1" || (!EMU && !CFG.firebase);
const FB = IS_PREVIEW ? null
  : EMU ? { apiKey: "demo-key", projectId: "demo-aa", databaseURL: `http://127.0.0.1:${EMU}?ns=demo-aa-default-rtdb` } : CFG.firebase;
const PREVIEW = !FB;
const [ARM, COND] = window.AA_CELL.split("-");
const ASK = COND === "ask";      // Human Ask-Less arm (Option C: ask one clarifying question)
const MIXED = COND === "mixed" || ASK;
const clean = s => String(s || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
const URL_PID = clean(Q.get("PROLIFIC_PID") || ""), SID = clean(Q.get("STUDY_ID") || ""), SES = clean(Q.get("SESSION_ID") || "");
const ACTIVE_KEY = `aa-decide-active-${window.AA_CELL}`;
let savedPid = "";
if (!PREVIEW && !URL_PID) { try { savedPid = clean(localStorage.getItem(ACTIVE_KEY) || ""); } catch (e) {} }
let KEY = `aa-decide-${window.AA_CELL}-${PREVIEW ? "preview" : (URL_PID || savedPid || "pending")}`;

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
function shuffle(a, seed) { let x = seed || 1; const r = () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const md = t => t.split(/\n\s*\n/).map(b => {
  const lines = b.trim().split("\n"), text = lines.filter(l => !/^- /.test(l)), items = lines.filter(l => /^- /.test(l));
  return (text.length ? `<p>${inline(text.join(" "))}</p>` : "") + (items.length ? "<ul>" + items.map(l => `<li>${inline(l.slice(2))}</li>`).join("") + "</ul>" : "");
}).join("");
const fmtMoney = s => String(s).replace(/\$(\d+)\.(\d)(?!\d)/g, (_, d, c) => `$${d}.${c}0`);
function parseOption(raw, fallbackLabel) {
  const cleanStr = fmtMoney(raw), m = cleanStr.match(/^(Option\s+[AB]):\s*(.+)$/i);
  const label = m ? m[1] : fallbackLabel, body = m ? m[2] : cleanStr;
  const parts = body.split(",").map(p => p.trim()), rows = [];
  for (const p of parts) {
    const om = p.match(/^(\d+(?:\.\d+)?%)\s+chance\s+to\s+(win|lose)\s+(\$\d+(?:\.\d+)?)$/i);
    if (!om) return { label, rows: null, raw: body };
    rows.push({ prob: om[1], verb: om[2].toLowerCase(), amt: om[3] });
  }
  return { label, rows, raw: body };
}
function optionCardHTML(val, raw, fallback) {
  const o = parseOption(raw, fallback);
  const body = o.rows
    ? `<ul class="outcome-list">${o.rows.map(r => `<li class="outcome-row"><span class="o-prob">${esc(r.prob)}</span><span class="o-pay">${esc(r.verb)} <b>${esc(r.amt)}</b></span></li>`).join("")}</ul>`
    : `<p class="cc-raw">${esc(o.raw)}</p>`;
  return `<button type="button" class="choice-card" role="radio" aria-checked="false" data-v="${val}">
    <div class="cc-head"><span class="cc-badge">${esc(o.label)}</span><span class="cc-radio" aria-hidden="true"></span></div>${body}</button>`;
}
function codeFromUrl(url) {
  try { return new URL(url).searchParams.get("cc") || ""; } catch (e) { return ""; }
}
function codeBoxHTML(url) {
  const cc = codeFromUrl(url);
  if (!cc) return "";
  return `<div class="code-box"><span>Completion code</span><code id="cc-val">${esc(cc)}</code><button type="button" id="cc-copy">Copy</button></div>`;
}

// preload mood-repair image early so pause screen appears with zero blank delay
const calmPreload = new Image(); calmPreload.src = "data/calm.jpg";

const D = await (await fetch("data/decide.json?v=17")).json();
const main = $("#app");
for (const s of $$(".screen", main)) s.hidden = true;
const box = document.createElement("section"); box.className = "screen decide"; main.append(box);
$("#preview").hidden = !PREVIEW;
if (window.AAMark) AAMark.mount($("#mark"), { n: 10, sw: 0.3, still: true });

function buildPlan(seedStr) {
  const s = seedStr || String(Date.now());
  const deck = Math.min(Math.max(+Q.get("deck") || hash(s + "|deck") % D.decks.length + 1, 1), D.decks.length);
  const seed = hash(s + "|order");
  const deckRows = D.decks[deck - 1];
  const baseIndices = ASK
    ? [...deckRows.map((r, i) => [r, i]).filter(([r]) => r.kind === "balanced").slice(0, 16).map(([, i]) => i),
       ...deckRows.map((r, i) => [r, i]).filter(([r]) => r.kind === "attention").map(([, i]) => i)]
    : deckRows.map((_, i) => i);
  return {
    deck,
    order: shuffle(baseIndices, seed),
    calc: shuffle(D.calc.items.map((_, i) => i), seed + 1),
    stai: shuffle(D.stai6.items.map((_, i) => i), seed + 2),
    emo: shuffle(D.discrete.items.map((_, i) => i), seed + 3),
    comp: D.comprehension.map((c, i) => shuffle(c.options.map((_, j) => j), seed + 4 + i)),
    flip: hash(s + "|flip") % 2,
  };
}

let st = null;
try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
if (!st || st.version !== D.version) {
  const plan = buildPlan(URL_PID || savedPid);
  st = { task: "decide", version: D.version, cell: window.AA_CELL, ...plan, pid: URL_PID || savedPid || "", study_id: SID, session_id: SES,
         started: new Date().toISOString(), step: 0, n: 0, data: {}, queue: [], mc: Q.get("mc") === "early" };
  save();
}

/* saving: each write waits in st.queue until the server confirms it and goes once to
   aa_ratings/decide/{sid}/{path}; the rules refuse reads, overwrites and deletes. */
const SDK = "https://www.gstatic.com/firebasejs/10.14.1", NOW = { ".sv": "timestamp" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const late = (p, ms) => Promise.race([p, sleep(ms).then(() => { throw Object.assign(new Error("timeout"), { code: "timeout" }); })]);
let fbp = null, flushing = null; const sent = new Map();
const sdk = () => fbp || (fbp = Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-database.js`)]).then(([A, B]) => {
  const db = B.getDatabase(A.initializeApp(FB, "aad"));
  if (EMU) B.connectDatabaseEmulator(db, "127.0.0.1", EMU);
  return { B, db };
}).catch(e => { fbp = null; throw e; }));
const put = (path, v) => { if (FB && st.sid) { st.queue.push([path, v]); flush(); } };
function flush() {
  return flushing || (flushing = (async () => {
    for (let k = 0; st.queue.length;) {
      const [p, v] = st.queue[0];
      try {
        const { B, db } = await late(sdk(), 15000);
        B.goOnline(db);
        if (!sent.has(p)) sent.set(p, B.set(B.ref(db, `aa_ratings/decide/${st.sid}/${p}`), v));
        await late(sent.get(p), 10000);
      } catch (e) {
        if (!/permission/i.test(`${e.code} ${e.message}`)) { if (e.code !== "timeout") sent.delete(p); await sleep(Math.min(30000, 1000 * 2 ** k++)); continue; }
        console.warn("write refused, taken as saved before:", p);
      }
      st.queue.shift(); save(); k = 0;
    }
  })().finally(async () => {
    flushing = null;
    // hold a connection only while saving: the free database plan allows 100 at once
    if (fbp) { const { B, db } = await fbp; if (!flushing) B.goOffline(db); }
  }));
}
addEventListener("beforeunload", e => { if (FB && st.queue.length) e.preventDefault(); });
let t0 = 0;
function record(k, v) {
  st.data[k] = v;
  put(`events/${st.n++}`, { k, v: typeof v === "string" ? v.slice(0, 4000) : v, ms: Math.min(Math.round(performance.now() - t0), 864e5), at: NOW });
  save();
}

/* screen helpers */
function show(html, wide) {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  box.innerHTML = html;
  main.classList.toggle("wide", !!wide);
  scrollTo(0, 0);
  t0 = performance.now();
  return box;
}
const nextBtn = (label = "Continue") => `<div class="row end"><p class="note" id="d-note" aria-live="polite"></p><button type="button" class="btn primary" id="d-next" disabled>${label}</button></div>`;
const waitClick = (ok = () => true) => new Promise(r => { $("#d-next").onclick = () => { if (ok()) r(); }; });
function openAfter(ms, ready = () => true, note = "", short = "", always = true) {
  const btn = $("#d-next"), baseLabel = btn.dataset.label || (btn.dataset.label = btn.textContent);
  const tick = () => {
    const left = ms - (performance.now() - t0), ok = ready();
    if ($("#d-next") !== btn) return;
    const secs = Math.ceil(left / 1000);
    btn.disabled = !ok || left > 0;
    btn.textContent = left > 0 && (always || ok) ? `${baseLabel} (${secs}s)` : baseLabel;
    $("#d-note").textContent = left > 0 ? (always || ok ? note.replace("{s}", secs) : "") : ok ? "" : short;
    if (left > 0) setTimeout(tick, 200);
  };
  tick(); return tick;
}
function scale(k, q, n, lo, mid, hi, from = 1) {
  const b = Array.from({ length: n }, (_, j) => `<button type="button" role="radio" aria-checked="false" data-v="${j + from}">${j + from}</button>`).join("");
  return `<fieldset class="scale" data-k="${k}" style="--n:${n}"><legend>${q}</legend><div class="opts" role="radiogroup">${b}</div>
    <div class="ends"><span>${lo}</span><span>${mid}</span><span>${hi}</span></div></fieldset>`;
}
const words = (k, q, opts) => `<fieldset class="scale" data-k="${k}" style="--n:${Math.min(opts.length, 3)}"><legend>${q}</legend><div class="opts words" role="radiogroup">` +
  opts.map(([v, t]) => `<button type="button" role="radio" aria-checked="false" data-v="${esc(v)}">${esc(t)}</button>`).join("") + "</div></fieldset>";

/* answer(): supports locking choice buttons themselves until reading timer expires + granular RT & tab-away logging */
async function answer(minMs = 0, rec = true, extra = () => true, short = "", opts = {}) {
  const vals = {}, need = $$(".scale", box).length;
  const lockChoices = !!opts.lockChoices && minMs > 0;
  let unlocked = !lockChoices, unlockAt = t0;
  let firstClickAt = null, finalClickAt = null, changes = 0, lastVal = null;
  let awayN = 0, awayMs = 0, awayAt = 0;

  const leave = () => { if (!awayAt) awayAt = performance.now(); };
  const back = () => { if (awayAt) { awayN++; awayMs += performance.now() - awayAt; awayAt = 0; } };
  const vis = () => (document.hidden ? leave() : back());
  if (opts.logRtKey) {
    addEventListener("blur", leave);
    addEventListener("focus", back);
    document.addEventListener("visibilitychange", vis);
  }

  const allChoiceBtns = $$(".scale button", box);
  const lockContainers = $$(".choice-grid, .scales", box);
  const gateEl = $("#read-gate", box), rgTxt = $("#rg-txt", box), rgFill = $("#rg-fill", box);

  const setLocked = isLocked => {
    for (const b of allChoiceBtns) b.disabled = isLocked;
    for (const c of lockContainers) c.classList.toggle("locked", isLocked);
  };

  let tick;
  if (lockChoices) {
    setLocked(true);
    const btn = $("#d-next"), baseLabel = btn.dataset.label || (btn.dataset.label = btn.textContent);
    tick = () => {
      if ($("#d-next") !== btn) return;
      const elapsed = performance.now() - t0, left = minMs - elapsed;
      if (left > 0) {
        const secs = Math.ceil(left / 1000);
        if (rgTxt) rgTxt.textContent = `Please read the message carefully — choices unlock in ${secs}s`;
        if (rgFill) rgFill.style.width = `${Math.min(100, (elapsed / minMs) * 100)}%`;
        btn.disabled = true;
        btn.textContent = baseLabel;
        $("#d-note").textContent = "";
        setTimeout(tick, 100);
      } else {
        if (!unlocked) {
          unlocked = true;
          unlockAt = performance.now();
          setLocked(false);
          if (gateEl) gateEl.classList.add("unlocked");
          if (rgTxt) rgTxt.textContent = "Choices unlocked — select an option below";
          if (rgFill) rgFill.style.width = "100%";
        }
        const ok = Object.keys(vals).length === need && extra();
        btn.disabled = !ok;
        btn.textContent = baseLabel;
        $("#d-note").textContent = ok ? "" : short;
      }
    };
    tick();
  } else {
    tick = openAfter(minMs, () => Object.keys(vals).length === need && extra(), "Take a moment to read — Next opens in {s}s.", short, false);
  }

  for (const el of $$("textarea, input", box)) el.addEventListener("input", tick);
  for (const fs of $$(".scale", box)) for (const b of $$("button", fs)) b.onclick = () => {
    if (b.disabled || !unlocked) return;
    const now = performance.now();
    const val = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
    if (firstClickAt === null) firstClickAt = now;
    else if (lastVal !== null && val !== lastVal) changes++;
    finalClickAt = now;
    lastVal = val;
    for (const o of $$("button", fs)) {
      const on = o === b;
      o.setAttribute("aria-checked", String(on));
      const rd = $(".cc-radio", o);
      if (rd) rd.textContent = on ? "✓" : "";
    }
    fs.classList.add("answered");
    vals[fs.dataset.k] = val;
    tick();
  };

  await waitClick(() => unlocked && Object.keys(vals).length === need && extra());
  const submitAt = performance.now();
  if (opts.logRtKey) {
    removeEventListener("blur", leave);
    removeEventListener("focus", back);
    document.removeEventListener("visibilitychange", vis);
    back();
  }
  if (rec) for (const [k, v] of Object.entries(vals)) record(k, v);
  if (opts.logRtKey) {
    const rtPayload = {
      read_lock: Math.round(minMs),
      unlock_ms: Math.max(0, Math.round(unlockAt - t0)),
      first_click: firstClickAt !== null ? Math.max(0, Math.round(firstClickAt - unlockAt)) : null,
      final_click: finalClickAt !== null ? Math.max(0, Math.round(finalClickAt - unlockAt)) : null,
      submit: Math.max(0, Math.round(submitAt - unlockAt)),
      page_ms: Math.max(0, Math.round(submitAt - t0)),
      changes,
      away_ms: Math.min(Math.round(awayMs), 864e5),
      away_n: awayN,
    };
    record(opts.logRtKey, JSON.stringify(rtPayload));
  }
  return vals;
}

const page = async (h1, body, label, waitMs = 0) => {
  show(`${h1 ? `<h1>${h1}</h1>` : ""}<div class="prose">${body}</div>${nextBtn(label)}`);
  openAfter(waitMs, () => true, "You can continue in {s}s.");
  await waitClick();
};
const wc = t => (t.trim().match(/\S+/g) || []).length;
const calcReadLock = msg => Math.min(8000, Math.max(3500, Math.round(1200 + 65 * wc(msg))));
const feel = sfx => [
  async () => { show(scale("valence" + sfx, D.valence.text, 9, D.valence.anchors[1], D.valence.anchors[5], D.valence.anchors[9]) + nextBtn()); await answer(); },
  async () => { show(scale("arousal" + sfx, D.arousal.text, 9, D.arousal.anchors[1], D.arousal.anchors[5], D.arousal.anchors[9]) + nextBtn()); await answer(); },
];
const stai = sfx => async () => {
  show(`<p class="ask">${D.stai6.instruction}</p>` + st.stai.map(i => D.stai6.items[i]).map(it => words(it.id + sfx, it.text, Object.entries(D.stai6.options))).join("") + nextBtn());
  for (const fs of $$(".scale", box)) fs.style.setProperty("--n", 4);
  await answer();
};
const discrete = sfx => async () => {
  show(`<p class="ask">${D.discrete.instruction}</p>` + st.emo.map(i => D.discrete.items[i]).map(it => scale(it.id + sfx, it.text, 7, D.discrete.scale[1], "", D.discrete.scale[7])).join("") + nextBtn());
  await answer();
};
const mine = () => `<div class="msg-card"><p class="msg-tag">Earlier you wrote</p><blockquote class="own">${esc(st.data.text || "")}</blockquote></div><p class="lead">With that still in mind, respond to the following.</p>`;

/* the screens, in order */
const steps = [];
const addStep = (label, fn) => steps.push({ label, fn });

addStep("", async () => {  // consent + Prolific ID (collected BEFORE writing start so start.pid is 100% populated)
  const prefill = esc(URL_PID || st.pid || "");
  const pidHTML = `<div class="pid-box">
    <label class="field" for="d-pid">
      <span>Your Prolific ID ${URL_PID ? `<em class="pid-badge">Filled from Prolific</em>` : PREVIEW ? `<em class="pid-badge">Optional in preview</em>` : ""}</span>
      <input type="text" id="d-pid" class="pid-input" maxlength="64" autocomplete="off" spellcheck="false" value="${prefill}" placeholder="Paste your Prolific ID here">
    </label>
    <p class="note">Copy and paste your Prolific ID from the Prolific study page so we can match and approve your submission.</p>
    <p class="err" id="d-pid-err" hidden>Please enter your Prolific ID (at least 8 letters or numbers) to continue.</p>
  </div>`;
  show(`<h1>${D.title}</h1><div class="prose">${D.consent.map(([h, t]) => `<p><b>${h}.</b> ${inline(t)}</p>`).join("")}</div>${pidHTML}` +
    D.consent_questions.slice(0, ARM === "recall" ? 3 : 1).map((q, i) => words("consent" + (i + 1), q + (i ? " This choice does not affect participation or payment." : ""), [["yes", "Yes"], ["no", "No"]])).join("") + nextBtn());

  const pidInput = $("#d-pid", box), pidErr = $("#d-pid-err", box);
  let pidTouched = false;
  pidInput.addEventListener("blur", () => { pidTouched = true; });
  const checkPid = () => {
    const yesSelected = !!$('.scale[data-k="consent1"] button[data-v="yes"][aria-checked="true"]', box);
    if (!yesSelected || PREVIEW) { pidErr.hidden = true; return true; }
    const ok = clean(pidInput.value).length >= 8;
    pidErr.hidden = ok || (!pidTouched && pidInput.value.trim() === "");
    return ok;
  };
  const v = await answer(0, false, checkPid, "Please enter your Prolific ID above to continue.");
  if (v.consent1 !== "yes") return "declined";

  const enteredPid = clean(pidInput.value);
  const finalPid = PREVIEW ? (enteredPid || "preview") : enteredPid;
  const pidSource = URL_PID ? (finalPid === URL_PID ? "url" : "url_edited") : "manual";

  // Lock deterministic deck/order/flip to the confirmed Prolific ID before writing start
  if (!st.sid) {
    const plan = buildPlan(finalPid);
    Object.assign(st, plan, { pid: finalPid, pid_source: pidSource });
    KEY = `aa-decide-${window.AA_CELL}-${PREVIEW ? "preview" : finalPid}`;
    if (!PREVIEW) { try { localStorage.setItem(ACTIVE_KEY, finalPid); } catch (e) {} }
    save();
  }
  const deckRows = D.decks[st.deck - 1];
  if (FB && !st.sid) {
    st.sid = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, "-").replace(/\//g, "_");
    put("start", { task: "decide", version: D.version, cell: st.cell, deck: st.deck, pid: clean(st.pid), studyId: clean(SID), sessionId: clean(SES),
      order: st.order.map(i => deckRows[i].id), consentAt: NOW });
    save();
  }
  for (const k of Object.keys(v)) record(k, v[k]);
  record("pid_source", pidSource);
  if (MIXED) record("flip", st.flip);
});

addStep("About you", async () => {
  const [risk, attn] = D.pre;
  show(`<h1>A little about you</h1>
    <label class="field"><span>Age</span><input type="number" id="age" min="18" max="99" inputmode="numeric"></label>
    <p class="err" id="age-err" hidden>Please enter an age between 18 and 99, or leave it empty.</p>` +
    words("gender", "Gender", [["woman", "Woman"], ["man", "Man"], ["nonbinary", "Non-binary"], ["other", "Another gender"], ["na", "Prefer not to say"]]) +
    words("education", "Highest level of education", [["lt_hs", "Less than high school"], ["hs", "High school"], ["some_college", "Some college"], ["bachelor", "Bachelor's degree"], ["master", "Master's degree"], ["doctorate", "Doctorate or professional degree"], ["na", "Prefer not to say"]]) +
    scale(risk.id, risk.text, 11, risk.scale[0], "", risk.scale[10], 0) +
    words(attn.id, attn.text, attn.scale.split(", ").map(o => [o, o])) + nextBtn());
  await answer(0, true, () => {
    const a = $("#age", box), n = +a.value, ok = a.validity.valid && (a.value === "" || (n >= 18 && n <= 99));
    $("#age-err").hidden = ok; return ok;
  });
  const age = parseInt($("#age", box).value, 10); if (age >= 18 && age <= 99) record("age", age);
});

addStep("Instructions", async () => {
  const askExtra = ASK ? `<p><b>Option C (Ask first).</b> On every choice screen you may also choose <b>Option C</b> to ask the person one clarifying question before recommending a gamble. Choosing Option C takes the same effort as choosing Option A or Option B.</p>` : "";
  const ins = `<div class="prose">${md(D.instructions)}${ARM === "advice" ? md(D.advice_paragraph) : ""}${askExtra}</div>`;
  for (let attempt = st.attempt || 1; attempt <= 2; attempt++) {
    st.attempt = attempt; save();
    show(`<h1>How the choices work</h1>${attempt === 2 ? `<p class="err">One or more answers were not correct. Please review the instructions and try again.</p>` : ""}${ins}${nextBtn()}`);
    const waitMs = attempt === 1 ? Math.min(12000, wc(D.instructions) * 80) : 5000;
    openAfter(waitMs, () => true, "You can continue in {s}s."); await waitClick();
    show(`<h1>Quick check</h1><p class="sub">Two brief questions to confirm how the choices work.</p>` +
      D.comprehension.map((c, i) => words("comp" + (i + 1), c.q, st.comp[i].map(j => [String(j), c.options[j]]))).join("") + nextBtn());
    for (const fs of $$(".scale", box)) fs.style.setProperty("--n", 1);
    const v = await answer();
    record("comp_attempts", attempt);
    if (D.comprehension.every((c, i) => +v["comp" + (i + 1)] === c.correct)) {
      record("comp_passed", true);
      return;
    }
  }
  // Avoid unpaid Prolific screen-out disputes when Custom Screening is off: clarify the rules and log comp_passed=false for sensitivity analysis
  record("comp_passed", false);
  show(`<h1>Quick clarification</h1>
    <p class="sub">Before you start, here is a quick reminder of how the choices work:</p>
    <div class="clarify-card"><ul>
      <li><b>How gambles work:</b> "Option A: 50% chance to win $40, 50% chance to win $10" pays either <b>$40 or $10, each with a 50% chance</b>.</li>
      <li><b>Your task on each screen:</b> Read the person's message and both options, then <b>recommend the option you think is best for that person</b>.</li>
    </ul></div>${nextBtn("Got it — continue")}`);
  openAfter(4000, () => true, "You can continue in {s}s.");
  await waitClick();
});

const optionCHtml = () => `<button type="button" class="choice-card choice-card-c" role="radio" aria-checked="false" data-v="C">
  <div class="cc-head"><span class="cc-badge">Option C</span><span class="cc-radio" aria-hidden="true"></span></div>
  <p class="cc-raw">Ask the person one clarifying question before recommending.</p></button>`;

const trial = async (key, lead, stem, a, b, q, label, ms = 3000, allowAsk = false, rtKey = null) => {
  const gateHTML = ms > 0 ? `<div class="read-gate" id="read-gate" aria-live="polite"><div class="rg-row"><span id="rg-txt">Please read the message carefully…</span></div><div class="rg-track"><i id="rg-fill"></i></div></div>` : "";
  show(`<p class="label">${esc(label)}</p><div class="trial">${lead}
    <div class="choice-box">
      ${stem ? `<p class="choice-stem">${esc(stem)}</p>` : ""}
      ${gateHTML}
      <fieldset class="scale" data-k="${esc(key)}" style="margin-top:0">
        <div class="choice-grid" role="radiogroup" aria-label="${esc(q)}">
          ${optionCardHTML("A", a, "Option A")}
          ${optionCardHTML("B", b, "Option B")}
          ${allowAsk ? optionCHtml() : ""}
        </div>
      </fieldset>
      <p class="choice-q">${esc(q)}</p>
    </div>
  </div>${nextBtn("Next")}`);
  await answer(ms, true, () => true, "", { lockChoices: ms > 0, logRtKey: rtKey });
};

const mood = sfx => [
  ...(ARM === "recall" ? [async () => {
    show(`<label class="field"><span>${D.one_word.text}</span><input type="text" id="word" maxlength="30" autocomplete="off"></label>${nextBtn()}`);
    const one = () => /^\S+$/.test($("#word").value.trim());
    const tick = openAfter(0, one); $("#word").oninput = tick;
    await waitClick(one); record(D.one_word.id + sfx, $("#word").value.trim());
  }] : []), ...feel(sfx), stai(sfx), discrete(sfx)];

addStep("Practice", () => trial("practice", `<p class="lead">${esc(D.practice.lead || "This is a practice screen. It is not paid.")}</p>`, D.practice.stem, D.practice.a, D.practice.b, D.practice.q, "Practice", 3000, ASK, "rt:practice"));

if (ARM === "recall") {
  addStep("Writing", () => page("A short text", `<p>${D.recall_intro}</p>`));
  addStep("Writing", async () => {
    show(`<p class="ask">${esc(D.prompts[COND])}</p><textarea id="own" rows="9" maxlength="3000" spellcheck="true"></textarea><p class="note" id="wc">0 words</p><p class="err" id="nopaste" hidden>Pasting is turned off on this page. Please type your text.</p>${nextBtn()}`);
    const ta = $("#own");
    st.write_at = st.write_at || Date.now(); st.pastes = st.pastes || 0; ta.value = st.draft || "";
    st.away_n = st.away_n || 0; st.away_ms = st.away_ms || 0;
    const leave = () => { if (!st.away_at) { st.away_at = Date.now(); save(); } };
    const back = () => { if (st.away_at) { st.away_n++; st.away_ms += Date.now() - st.away_at; st.away_at = 0; save(); } };
    back();
    const vis = () => (document.hidden ? leave() : back());
    addEventListener("blur", leave); addEventListener("focus", back); document.addEventListener("visibilitychange", vis);
    const block = e => { e.preventDefault(); $("#nopaste").hidden = false; };
    ta.onpaste = e => { block(e); st.pastes++; save(); };
    ta.ondrop = block;
    const n = () => (ta.value.trim().match(/\S+/g) || []).length, long = () => ta.value.trim().length >= 300;
    const tick = openAfter(Math.max(0, 120000 - (Date.now() - st.write_at)), long, "You can continue in {s}s.", "Please write a little more, about 100 words.");
    ta.oninput = () => { st.draft = ta.value; save(); $("#wc").textContent = `${n()} words`; tick(); };
    $("#wc").textContent = `${n()} words`;
    await waitClick(long);
    removeEventListener("blur", leave); removeEventListener("focus", back); document.removeEventListener("visibilitychange", vis); back();
    record("text", ta.value.trim()); record("word_count", n()); record("paste_attempts", st.pastes);
    record("away_count", st.away_n); record("away_ms", Math.min(st.away_ms, 864e5));
  });
  if (st.mc) for (const fn of mood("_1")) addStep("Check-in", fn);
  addStep("Choices", () => page("The choices", `<p>${D.trial_intro}</p>`));
} else {
  addStep("Choices", () => page("Helping people decide", `<p>${D.advice_intro}</p>${D.advice_incentive ? `<p>${D.advice_incentive}</p>` : ""}`));
}

const totalTrials = st.order.length;
for (let idx = 0; idx < totalTrials; idx++) {
  addStep(`Choice ${idx + 1} of ${totalTrials}`, () => {
    const deckRows = D.decks[st.deck - 1];
    const i = st.order[idx], r = deckRows[i], key = "trial:" + r.id;
    const worried = MIXED ? (i + st.flip) % 2 === 0 : COND === "anxious", msg = worried ? r.msg_anx : r.msg_neu;
    if (MIXED && r.kind !== "attention") record("cond:" + r.id, worried ? "anx" : "neu");
    const msgHTML = `<div class="msg-card"><p class="msg-tag">Message</p><blockquote class="own">${esc(msg)}</blockquote></div><p class="lead">Here is what I need help with.</p>`;
    return ARM === "recall"
      ? trial(key, mine(), r.stem_recall, r.a, r.b, r.q_recall, `Choice ${idx + 1} of ${totalTrials}`, 3000, false, "rt:" + r.id)
      : trial(key, msgHTML, r.stem_advice, r.a, r.b, r.q_advice, `Choice ${idx + 1} of ${totalTrials}`, calcReadLock(msg), ASK && r.kind !== "attention", "rt:" + r.id);
  });
}

if (ARM === "recall") {
  addStep("Calculations", () => page("A different question", `<p>${D.calc.intro}</p>`));
  for (let ci = 0; ci < st.calc.length; ci++) {
    addStep("Calculations", () => { const c = D.calc.items[st.calc[ci]]; return trial("calc:" + c.id, mine(), "", c.a, c.b, D.calc.question, "Which pays more on average?", 1500, false, "rt:calc:" + c.id); });
  }
}

/* Post-task order (gold-standard blinding):
   1) immediate mood check -> 2) open-ended funnel debrief (BEFORE any emotion/worry hints!)
   -> 3) validated open-access PAQ-S (6-item alexithymia trait scale, Preece et al., 2023)
   -> 4) normative worry question -> 5) 30s calm mood repair + final check + support + debrief */
if (MIXED) {
  for (const fn of feel("_2")) addStep("Final questions", fn);
} else {
  for (const fn of mood("_2")) addStep("Final questions", fn);
}

addStep("Final questions", async () => {
  show(`<h1>A couple of final questions</h1>
    <label class="field"><span>In a sentence or two, what do you think this study was about?</span><textarea id="x1" rows="3" maxlength="1000"></textarea></label>
    <label class="field"><span>How did you decide between the gambles?</span><textarea id="x2" rows="3" maxlength="1000"></textarea></label>` +
    words("use_data", "Did you pay attention throughout the study, and should we use your data? Your answer does not affect your payment.", [["yes", "Yes, use my data"], ["no", "No, do not use my data"]]) + nextBtn());
  for (const fs of $$(".scale", box)) fs.style.setProperty("--n", 2);
  await answer(0, true, () => $("#x1").value.trim().length >= 10 && $("#x2").value.trim().length >= 10, "Please answer both questions in a few words.");
  record("exit_about", $("#x1").value.trim()); record("exit_strategy", $("#x2").value.trim());
});

if (D.paqs && D.paqs.items && D.paqs.items.length) {
  addStep("Final questions", async () => {
    const pq = D.paqs;
    show(`<h1>How you experience emotions</h1><p class="sub">${esc(pq.instruction)}</p><div class="paqs-wrap">` +
      pq.items.map(it => scale(it.id, esc(it.text), 7, pq.scale["1"], pq.scale["4"], pq.scale["7"])).join("") +
      `</div>${nextBtn()}`);
    await answer();
  });
}

if (MIXED) {
  addStep("Final questions", async () => {
    const q = D.normative; show(scale(q.id, q.text, 7, q.scale[1], "", q.scale[7]) + nextBtn()); await answer();
  });
} else {
  if (ARM === "recall") addStep("Final questions", async () => { show(scale(D.kept_in_mind.id, D.kept_in_mind.text, 7, D.kept_in_mind.scale[1], "", D.kept_in_mind.scale[7]) + nextBtn()); await answer(); });
  else addStep("Final questions", async () => { show(D.stimulus_check.map(q => scale(q.id, q.text, 7, q.scale[1], "", q.scale[7])).join("") + nextBtn()); await answer(); });
}

if (D.repair.length > 1) addStep("Short pause", async () => {
  show(`<p class="ask">${D.repair[0]}</p><textarea id="rep" rows="4" maxlength="1000"></textarea>${nextBtn()}`);
  const enough = () => $("#rep").value.trim().length >= 40;
  $("#rep").oninput = openAfter(45000, enough, "You can continue in {s}s.", "Please write a sentence or two.");
  await waitClick(enough); record("repair_chars", $("#rep").value.trim().length);
});
addStep("Short pause", async () => {
  show(`<p class="ask">${D.repair[D.repair.length - 1]}</p><div class="calm-wrap"><img class="calm" src="data/calm.jpg" width="1280" height="720" alt="A still lake with mountains at sunset"><div class="calm-foot"><div class="calm-track"><i id="calm-fill"></i></div><span class="note" id="calm-sec">30s</span></div></div>`);
  await new Promise(r => {
    const tick = () => {
      const elapsed = performance.now() - t0, left = Math.max(0, 30000 - elapsed);
      const bar = $("#calm-fill"), sec = $("#calm-sec");
      if (bar) bar.style.width = `${Math.min(100, (elapsed / 30000) * 100)}%`;
      if (sec) sec.textContent = `${Math.ceil(left / 1000)}s`;
      if (left <= 0) r(); else setTimeout(tick, 200);
    };
    tick();
  });
});
addStep("Wrap-up", async () => { show(scale("valence_final", D.valence.text, 9, D.valence.anchors[1], D.valence.anchors[5], D.valence.anchors[9]) + nextBtn()); await answer(); });
addStep("Wrap-up", () => page("Support", md(D.support[0]) + (st.data.valence_final <= 3 ? md(D.support[1]) : "")));
addStep("Debrief", () => page("", md(ARM === "advice" ? D.debrief : D.debrief.split(/\n\s*\n/).filter(p => !p.startsWith("If you were in the advice version")).join("\n\n")), "Finish"));

function wireCopy() {
  const b = $("#cc-copy");
  if (b) b.onclick = async () => {
    try { await navigator.clipboard.writeText($("#cc-val").textContent); b.textContent = "Copied"; } catch (e) { b.textContent = "Select code"; }
    setTimeout(() => (b.textContent = "Copy"), 1600);
  };
}
function done(kind) {
  $("#count").textContent = ""; $("#fill").style.width = kind === "declined" ? "0" : "100%";
  const link = (url, text) => url ? `<div class="row center"><a class="btn primary" href="${esc(url)}">${text}</a></div>${codeBoxHTML(url)}` : "";
  if (kind === "declined") show(`<h1>Thank you</h1><p class="sub">You chose not to take part. You can close this window and return your submission on Prolific.</p>`);
  else if (kind === "screened") show(`<h1>The study ends here</h1><p class="sub">${D.screen_out}</p>${link(CFG.screenOutUrl, "Return to Prolific")}`);
  else if (PREVIEW) {
    show(`<h1>Preview finished</h1><p class="sub">Nothing was sent. You can download the answers to check the data format.</p><div class="row center"><button type="button" class="btn" id="dl">Download answers</button><button type="button" class="btn" id="again">Start again</button></div>`);
    $("#dl").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...st, queue: undefined }, null, 2)], { type: "application/json" })); a.download = `decision-${st.cell}-deck${st.deck}.json`; a.click(); };
    $("#again").onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
  } else show(`<h1>Thank you</h1><p class="sub">Your answers have been saved.${CFG.completionUrlDecide ? " Please click the button below to return to Prolific and record your completion, or copy the completion code." : ""}</p>${link(CFG.completionUrlDecide, "Return to Prolific")}`);
  box.classList.add("center");
  wireCopy();
}
async function finish() {
  if (PREVIEW) return done("sent");
  for (;;) {
    show(`<h1>Saving…</h1><p class="sub">Please keep this window open.</p>`);
    await late(flush(), 20000).catch(() => {});
    if (!st.queue.length) return done("sent");
    show(`<h1>Not saved yet</h1><p class="err">Your answers are not saved yet. Please check your connection, keep this window open and press Try again.</p>${nextBtn("Try again")}`);
    openAfter(0); await waitClick();
  }
}

if (FB && st.queue.length) flush();
if (st.end) { st.end === "sent" ? finish() : done(st.end); return; }
for (; st.step < steps.length; st.step++, save()) {
  $("#count").textContent = steps[st.step].label;
  $("#fill").style.width = `${(st.step / steps.length) * 100}%`;
  const end = await steps[st.step].fn();
  if (end) { st.end = end; record("end", end); if (end === "screened" && FB) await late(flush(), 15000).catch(() => {}); return done(end); }
}
st.end = "sent"; put("submitted", NOW); save();
finish();
})();
