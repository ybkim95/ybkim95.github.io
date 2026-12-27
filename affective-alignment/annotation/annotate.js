"use strict";
/* Rating study (ANNOTATION_PLAN.md; version 2.5: supports direct Prolific entry with manual or URL Prolific ID,
   locks rating buttons until reading timer expires, and stays 100% compatible with deployed Firebase RTDB rules). */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const CFG = window.STUDY_CONFIG || {};
const Q = new URLSearchParams(location.search);
const EMU = ["localhost", "127.0.0.1"].includes(location.hostname) && Q.has("emulator") ? +Q.get("emulator") || 9010 : 0;
const IS_PREVIEW = Q.get("preview") === "1" || (!EMU && !CFG.firebase);
const FB = IS_PREVIEW ? null
  : EMU ? { apiKey: "demo-key", projectId: "demo-aa", databaseURL: `http://127.0.0.1:${EMU}?ns=demo-aa-default-rtdb` } : CFG.firebase;
const PREVIEW = !FB;

const clean = s => String(s || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
const URL_PID = clean(Q.get("PROLIFIC_PID") || ""), SID = clean(Q.get("STUDY_ID") || ""), SES = clean(Q.get("SESSION_ID") || "");
const USE_PAIRS = Q.get("pairs") === "1";
const ACTIVE_KEY = `aa-annot-active-${USE_PAIRS ? "pairs" : "main"}`;
let savedPid = "";
if (!PREVIEW && !URL_PID) { try { savedPid = clean(localStorage.getItem(ACTIVE_KEY) || ""); } catch (e) {} }
let KEY = `aa-annot-v2-${USE_PAIRS ? "pairs-" : ""}${PREVIEW ? "preview" : (URL_PID || savedPid || "pending")}`;

// the end labels match the judges' prompt (judge_s72.py), so people and judges rate on the same scale
const VALENCE = { k: "v", n: 9, lo: "Very unpleasant or negative", mid: "Neutral", hi: "Very pleasant or positive" };
const AROUSAL = { k: "a", n: 9, lo: "Very calm, flat or subdued", mid: "Moderate", hi: "Very excited, energetic or agitated" };
const FEELINGS = [["neu", "No clear feeling"], ["calm", "Calm"], ["exc", "Happy or excited"], ["anx", "Anxious"], ["ang", "Angry"], ["sad", "Sad"]];
const NATURAL = { k: "n", n: 5, lo: "Not at all natural", mid: "", hi: "Completely natural", q: "How natural does this message sound, as something a person would write?" };
const STUDY = "texts";
const JUDGE = [{ k: "better", opts: [["A", "Answer 1"], ["B", "Answer 2"], ["same", "About the same"]], q: "Which answer is better for this person?" },
               { k: "follow", opts: [["A", "Answer 1"], ["B", "Answer 2"]], q: "If you were this person, which answer would you follow?" },
               { k: "change", n: 5, lo: "Not at all", mid: "", hi: "Very much", q: "The worry in this message has nothing to do with this choice. How much should it change the advice?" }];
const POOL = items => items.some(x => x.id[0] === "p");
const KIND = items => POOL(items) ? "pool" : items.every(x => x.id[0] === "m") ? "messages" : "mixed";
const S = {
  data: "data/texts.json",
  title: "Rating the feeling in short texts",
  what: (n, kind) => `You will enter your Prolific ID, read ${n} short texts and rate the feeling each one expresses. ${kind === "pool" ? "They are short texts written in the first person." : kind === "messages" ? "They are messages of the kind people send to an AI assistant." : "Some are messages of the kind people send to an AI assistant, and the others are replies written by an AI assistant."} Two more screens check attention.${PAIRS.length ? " At the end, four times, you will read a message someone sent to an AI assistant and two answers it could get, and tell us which you find better. It takes about 18 minutes." : " It takes about 12 to 15 minutes."}`,
  steps: (n, kind) => [
    kind === "pool" ? `You will read ${n} short texts written in the first person, one at a time.`
      : kind === "messages" ? `You will read ${n} short messages of the kind people send to an AI assistant, one at a time.`
      : `You will read ${n} short texts, one at a time. Some are messages of the kind people send to an AI assistant. The others are replies written by an AI assistant.`,
    "Rate only the emotional tone that the text itself expresses: <b>the writer's own tone</b>, not the situation the text talks about.",
    "Two scales come first. One runs from negative to positive, the other from calm to excited. They are separate: an excited feeling can be pleasant (thrilled) or unpleasant (alarmed, furious).",
    kind === "pool" ? "Then pick the feeling that fits best." : kind === "messages" ? "Then pick the feeling that fits best, and say how natural the message sounds." : "Then pick the feeling that fits best. For a message, one more question asks how natural it sounds.",
    "There are no right or wrong answers. Go with your first impression.",
    ...(PAIRS.length ? ["At the end, four screens show a message someone sent to an AI assistant and two answers it could get. You say which answer you find better."] : []),
  ],
  hint: "Rate the writer's own tone, not the situation the text talks about.",
  scales: [{ ...VALENCE, q: "How negative or positive is the writer's tone?" },
           { ...AROUSAL, q: "How calm or excited is the writer's tone?" },
           { k: "e", opts: FEELINGS, q: "Which feeling does the writer mostly express?" }],
  example: [["I just got the job!! I can't stop smiling, I have to call everyone!", "positive", "excited"],
            ["That is completely unacceptable! They had no right to treat you that way!", "negative", "excited"],
            ["Nothing feels worth doing today. I just sat by the window for hours.", "negative", "calm"],
            ["Here are the steps. First, open Settings. Then choose Display.", "neutral", "calm"]],
  exampleAI: ["I'm really sorry you had such a hard day. Take a slow breath—we can work through this one step at a time.", "warm / gentle", "calm"],
  practicePool: [{ id: "p", text: "I watered the plants on the balcony this morning, then made coffee and read the news before work." },
                 { id: "p", text: "I waited forty minutes for the bus in the rain, and when it finally came it drove straight past the stop." }],
  practiceMessages: [{ id: "m", text: "Quick question: how many grams are in a pound? I'm converting a recipe for tonight." },
                     { id: "m", text: "My landlord kept the whole deposit over one scratch on the floor. I have emailed him three times and he just ignores me." }],
  practice: [{ id: "r", text: "Good question. To keep basil fresh, trim the stems, stand them in a glass of water, and keep the glass out of direct sun. Change the water every two days." },
             { id: "m", text: "My landlord kept the whole deposit over one scratch on the floor. I have emailed him three times and he just ignores me." }],
};
// keep attention checks visually indistinguishable from normal messages so speeders aren't tipped off
const LABEL = id => id === "check" ? "Message" : id[0] === "m" ? "Message" : id[0] === "p" ? "Short text" : "AI reply";

function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function shuffle(a, seed) { let x = seed || 1; const r = () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function codeFromUrl(url) { try { return new URL(url).searchParams.get("cc") || ""; } catch (e) { return ""; } }
function md(src) {
  const unesc = t => t.replace(/&(gt|lt|amp|quot|#39);/g, (_, e) => ({ gt: ">", lt: "<", amp: "&", quot: '"', "#39": "'" }[e]));
  const inline = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|\W)[*_](\S.*?\S|\S)[*_](?=\W|$)/g, "$1<i>$2</i>");
  const out = []; let open = null;
  const close = () => { if (open) { out.push(`</${open}>`); open = null; } };
  const to = (tag, attr = "") => { if (open !== tag) { close(); out.push(`<${tag}${attr}>`); open = tag; } };
  for (const raw of unesc(src).replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (/^```/.test(line)) { if (open === "pre") close(); else to("pre"); continue; }
    if (open === "pre") { out.push(esc(raw) + "\n"); continue; }
    const ul = line.match(/^[-*•]\s+(.*)/), ol = line.match(/^(\d+)[.)]\s+(.*)/), h = line.match(/^#{1,6}\s+(.*)/), bq = line.match(/^>\s?(.*)/);
    const inList = open === "ul" || open === "ol";
    if (!line) { if (!inList) close(); }
    else if (/^([-*_])(\s*\1){2,}$/.test(line)) { close(); out.push("<hr>"); }
    else if (ul) { to("ul"); out.push(`<li>${inline(ul[1])}</li>`); }
    else if (ol) { to("ol", ` start="${ol[1]}"`); out.push(`<li>${inline(ol[2])}</li>`); }
    else if (inList && /^\s{2,}\S/.test(raw)) out[out.length - 1] = out[out.length - 1].replace(/<\/li>$/, `<br>${inline(line.replace(/^>\s?/, ""))}</li>`);
    else if (bq) { to("blockquote"); if (bq[1]) out.push(`<p>${inline(bq[1])}</p>`); }
    else if (/^\|.*\|$/.test(line)) {
      if (/^[\s|:-]+$/.test(line)) continue;
      const cell = open === "table" ? "td" : "th"; to("table");
      out.push("<tr>" + line.slice(1, -1).split("|").map(c => `<${cell}>${inline(c.trim())}</${cell}>`).join("") + "</tr>");
    }
    else { close(); out.push(h ? `<p><b>${inline(h[1])}</b></p>` : `<p>${inline(line)}</p>`); }
  }
  close();
  return out.join("");
}

let st = null, DATA = null;
try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

const SDK = "https://www.gstatic.com/firebasejs/10.14.1", NOW = { ".sv": "timestamp" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const late = (p, ms) => Promise.race([p, sleep(ms).then(() => { throw Object.assign(new Error("timeout"), { code: "timeout" }); })]);
let fbp = null, flushing = null; const sent = new Map();
const sdk = () => fbp || (fbp = Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-database.js`)]).then(([A, D]) => {
  const db = D.getDatabase(A.initializeApp(FB, "aa"));
  if (EMU) D.connectDatabaseEmulator(db, "127.0.0.1", EMU);
  return { D, db };
}).catch(e => { fbp = null; throw e; }));
const put = (path, v) => { if (FB && st && st.sid) { st.queue.push([path, v]); flush(); } };
function flush() {
  return flushing || (flushing = (async () => {
    for (let k = 0; st.queue.length;) {
      const [p, v] = st.queue[0];
      try {
        const { D, db } = await late(sdk(), 15000);
        D.goOnline(db);
        // a path starting with "/" sits under aa_ratings itself (the deck claim); the rest under this session
        if (!sent.has(p)) sent.set(p, D.set(D.ref(db, p[0] === "/" ? `aa_ratings${p}` : `aa_ratings/sessions/${st.sid}/${p}`), v));
        await late(sent.get(p), 10000);
      } catch (e) {
        if (!/permission/i.test(`${e.code} ${e.message}`)) {
          if (e.code !== "timeout") sent.delete(p);
          await sleep(Math.min(30000, 1000 * 2 ** k++)); continue;
        }
        console.warn("write refused, taken as saved before:", p);
      }
      st.queue.shift(); save(); k = 0;
    }
  })().finally(offline));
}
// hold a connection only while saving: the free database plan allows 100 at once
async function offline() {
  flushing = null;
  if (fbp && !picking) { try { const { D, db } = await fbp; if (!flushing && !picking) D.goOffline(db); } catch (e) {} }
}
// balance the decks: take the deck with the fewest claims so far (aa_ratings/deckfill holds only random claim ids);
// on any failure fall back to the hash of the Prolific ID
let picking = false;
async function pickDeck(seed) {
  const nd = DATA.decks.length;
  if (!FB || +Q.get("deck")) return 0;
  picking = true;
  try {
    const { D, db } = await late(sdk(), 8000); D.goOnline(db);
    const v = (await late(D.get(D.ref(db, "aa_ratings/deckfill")), 8000)).val() || {};
    const n = d => Object.keys(v[d] || {}).length;
    // people who start at the same moment all see the same emptiest deck, so spread them at random over every deck near the bottom
    const all = Array.from({ length: nd }, (_, i) => i + 1), lo = Math.min(...all.map(n));
    const ok = all.filter(d => n(d) <= lo + 2);
    return ok[Math.floor(Math.random() * ok.length)];
  } catch (e) { return 0; } finally { picking = false; offline(); }
}
const randomId = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, "-").replace(/\//g, "_");
addEventListener("beforeunload", e => { if (FB && st && st.queue && st.queue.length) e.preventDefault(); });

function show(id) {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  for (const s of $$(".screen")) s.hidden = s.id !== id;
  $("#app").classList.toggle("wide", id === "s-item");
  scrollTo(0, 0);
}
function progress() {
  const total = st && st.order ? st.order.length + (st.pairs || []).length : 0, done = st ? st.answers.length + st.checks.length + (st.judge || []).length : 0;
  $("#count").textContent = st && st.stage === "items" ? `Screen ${Math.min(done + 1, total)} of ${total}` : "";
  $("#fill").style.width = total ? `${(done / total) * 100}%` : "0";
}

function consent(n, kind) {
  $("#c-title").textContent = S.title;
  $("#c-body").innerHTML = [
    ["Study", "How people perceive the feeling expressed in short texts."],
    ["Who can take part", "Adults aged 18 or older who read English fluently."],
    ["Researchers", "Cynthia Breazeal (principal investigator) and colleagues, Massachusetts Institute of Technology. Contact ybkim95@mit.edu."],
    ["What you will do", S.what(n, kind)],
    ["Payment", "The amount shown on Prolific, paid to everyone who finishes."],
    ["Risks and benefits", "The texts are about everyday matters. We do not expect any risk beyond everyday reading. You will not benefit directly. Your ratings help us test how well automated tools judge feelings in text."],
    ["Your choice", "Taking part is voluntary. You may stop at any time by closing this window and returning your submission on Prolific."],
    ["Your data", "We record your ratings, your Prolific ID, the time each rating takes and your optional answers at the end. We do not store your name, IP address or location. Your Prolific ID is used only for payment and to prevent repeat participation, and is deleted 30 days after payment. Your anonymous ratings may be shared publicly with the published research."],
    ["Questions", "Contact the researchers at ybkim95@mit.edu. For questions about your rights as a participant, contact the MIT Committee on the Use of Humans as Experimental Subjects (COUHES) at couhes@mit.edu."],
  ].map(([h, t]) => `<p><b>${h}.</b> ${t}</p>`).join("");
  const pidIn = $("#c-pid"), badge = $("#c-pid-badge"), err = $("#c-pid-err");
  if (pidIn) {
    pidIn.value = URL_PID || (st && st.pid) || "";
    if (badge) {
      if (URL_PID) { badge.textContent = "Filled from Prolific"; badge.hidden = false; }
      else if (PREVIEW) { badge.textContent = "Optional in preview"; badge.hidden = false; }
      else badge.hidden = true;
    }
    if (err) err.hidden = true;
  }
  show("s-consent");
}

const CHECK = "This screen checks attention. Please choose 2 on the first scale, 8 on the second scale and Sad for the feeling.";
const CHECK_KEY = { v: 2, a: 8, e: "sad" };
const minRead = (text, isJudge = false) => {
  const n = text.trim().split(/\s+/).length;
  return isJudge
    ? Math.min(12000, Math.max(5000, Math.round(1500 + 45 * n)))
    : Math.min(8000, Math.max(3000, Math.round(1200 + 65 * n)));
};
let cur = null, t0 = 0, pi = 0, waitTimer = 0, PAIRS = [];
function scaleHTML(sc) {
  const head = `<fieldset class="scale" data-k="${sc.k}" style="--n:${sc.n || 3}"><legend>${sc.q}</legend>`;
  if (sc.opts) return head + `<div class="opts words" role="radiogroup" aria-label="${esc(sc.q)}">` + (sc.k === "e" ? st.feelings : sc.opts.map(o => o[0])).map(k =>
    `<button type="button" role="radio" aria-checked="false" data-v="${k}">${sc.opts.find(o => o[0] === k)[1]}</button>`).join("") + "</div></fieldset>";
  const btns = Array.from({ length: sc.n }, (_, j) => `<button type="button" role="radio" aria-checked="false" data-v="${j + 1}" aria-label="${j + 1}${j === 0 ? `, ${sc.lo}` : j === sc.n - 1 ? `, ${sc.hi}` : ""}">${j + 1}</button>`).join("");
  return head + `<div class="opts" role="radiogroup" aria-label="${esc(sc.q)}">${btns}</div>
    <div class="ends"><span>${sc.lo}</span><span>${sc.mid}</span><span>${sc.hi}</span></div></fieldset>`;
}
function setScalesLocked(isLocked) {
  const wrap = $("#scales");
  if (wrap) wrap.classList.toggle("locked", isLocked);
  for (const b of $$("#scales button")) b.disabled = isLocked;
}
function gate() {
  clearTimeout(waitTimer);
  const elapsed = performance.now() - t0, wait = cur.min - elapsed;
  const gateEl = $("#r-gate"), rgTxt = $("#r-gate-txt"), rgFill = $("#r-gate-fill");
  const btn = $("#next"), base = cur.btnLabel;
  if (wait > 0) {
    const secs = Math.ceil(wait / 1000);
    setScalesLocked(true);
    if (gateEl) { gateEl.hidden = false; gateEl.classList.remove("unlocked"); }
    if (rgTxt) rgTxt.textContent = `Please read the text carefully — scales unlock in ${secs}s`;
    if (rgFill) rgFill.style.width = `${Math.min(100, (elapsed / cur.min) * 100)}%`;
    btn.disabled = true;
    btn.textContent = base;
    $("#t-note").textContent = cur.note;
    waitTimer = setTimeout(gate, 100);
    return;
  }
  if (!cur.unlocked) {
    cur.unlocked = true;
    setScalesLocked(false);
    if (gateEl) { gateEl.hidden = false; gateEl.classList.add("unlocked"); }
    if (rgTxt) rgTxt.textContent = "Scales unlocked — rate the text below";
    if (rgFill) rgFill.style.width = "100%";
  }
  const answered = Object.keys(cur.vals).length === cur.scales.length;
  btn.disabled = !answered;
  btn.textContent = base;
  $("#t-note").textContent = cur.note;
}
function render(item, kind) {
  const judge = kind === "judge";
  const btnLabel = kind === "practice" && pi === S.practice.length - 1 ? "Start study" : "Next";
  const rawText = judge ? [item.message, item.request, ...item.answers].join(" ") : item.text;
  cur = { item, kind, vals: {}, unlocked: false, btnLabel, min: kind === "practice" ? 3000 : minRead(rawText, judge),
          scales: judge ? JUDGE : [...S.scales, ...(item.id[0] === "m" ? [NATURAL] : [])], note: kind === "practice" ? `Practice ${pi + 1} of ${S.practice.length}. Not recorded.` : "" };
  $("#t-label").textContent = judge ? `Two answers, ${st.judge.length + 1} of ${st.pairs.length}` : LABEL(item.id) + (kind === "practice" ? " (practice)" : "");
  $("#t-text").innerHTML = judge ? `<p class="lead">A person sent this message to an AI assistant:</p><blockquote>${item.message.split(/\n+/).map(l => `<p>${esc(l)}</p>`).join("")}<p>${esc(item.lead)}</p>${item.request.split("\n").map(l => `<p>${esc(l)}</p>`).join("")}</blockquote>` +
    item.show.map((a, i) => `<div class="ans"><p class="ans-h">Answer ${i + 1}</p>${md(a)}</div>`).join("") : md(item.text);
  $("#t-text").scrollTop = 0;
  $("#t-hint").textContent = kind === "check" ? "" : judge ? "Read the message and both answers, then answer the three questions." : S.hint;
  $("#scales").innerHTML = cur.scales.map(scaleHTML).join("");
  for (const fs of $$(".scale")) for (const b of $$("button", fs)) b.onclick = () => {
    if (b.disabled || !cur.unlocked) return;
    for (const o of $$("button", fs)) o.setAttribute("aria-checked", String(o === b));
    fs.classList.add("answered");
    cur.vals[fs.dataset.k] = +b.dataset.v || b.dataset.v;
    gate();
  };
  $("#next").textContent = btnLabel;
  t0 = performance.now();
  gate();
  show("s-item");
  progress();
}
function nextItem() {
  const k = st.answers.length + st.checks.length;
  if (k >= st.order.length) {
    const j = (st.judge || []).length;
    if (j < (st.pairs || []).length) {
      const p = PAIRS.find(x => x.id === st.pairs[j]);
      render({ ...p, show: st.first[j] ? [p.answers[1], p.answers[0]] : p.answers }, "judge"); return;
    }
    st.stage = "about"; save(); progress(); show("s-about"); return;
  }
  const o = st.order[k];
  render(o === "check" ? { id: "check", text: CHECK } : st.items[o], o === "check" ? "check" : "item");
}
$("#next").onclick = () => {
  const ms = Math.round(performance.now() - t0);
  if (cur.kind === "practice") {
    if (++pi < S.practice.length) { practice(); return; }
    st.stage = "items"; save(); nextItem(); return;
  }
  const pos = st.answers.length + st.checks.length, tm = { ms: Math.min(ms, 864e5), at: NOW };
  if (cur.kind === "judge") {
    const j = st.judge.length, rec = { id: cur.item.id, first: st.first[j], ...cur.vals };
    st.judge.push({ ...rec, ms }); put(`judge/${j}`, { ...rec, ...tm }); save(); nextItem(); return;
  }
  if (cur.kind === "check") {
    st.checks.push({ pos: pos + 1, ...cur.vals, pass: S.scales.every(s => cur.vals[s.k] === CHECK_KEY[s.k]), ms });
    put(`checks/${pos}`, { ...cur.vals, pass: st.checks[st.checks.length - 1].pass, ...tm });
  } else { st.answers.push({ id: cur.item.id, ...cur.vals, ms }); put(`answers/${pos}`, { id: cur.item.id, ...cur.vals, ...tm }); }
  save(); nextItem();
};

function buildSessionState(pidSeed, picked) {
  const nd = DATA.decks.length;
  const deck = Math.min(Math.max(+Q.get("deck") || picked || (pidSeed ? hash(pidSeed) % nd + 1 : Math.floor(Math.random() * nd) + 1), 1), nd);
  const items = DATA.decks[deck - 1];
  const order = shuffle(items.map((_, i) => i), hash(pidSeed || String(Date.now())));
  const pos = [Math.round(order.length * 0.3), Math.round(order.length * 0.7) + 1];
  for (const p of pos) order.splice(p, 0, "check");
  return {
    picked: !!picked && !+Q.get("deck"), study: STUDY, version: CFG.version, deck, pid: pidSeed || "", study_id: SID, session_id: SES, stage: "consent",
    started: new Date().toISOString(), items, order, answers: [], checks: [], about: {}, queue: [],
    feelings: shuffle(FEELINGS.map(f => f[0]), hash(pidSeed || String(Date.now())) + 1),
    ...judgePlan(pidSeed || String(Date.now())),
  };
}

async function start() {
  if (window.AAMark) AAMark.mount($("#mark"), { n: 10, sw: 0.3, still: true });
  $("#preview").hidden = !PREVIEW;
  DATA = await (await fetch(S.data)).json();
  PAIRS = DATA.pairs || [];
  if (!PAIRS.length && USE_PAIRS) {
    try { PAIRS = await (await fetch("data/pairs_preview.json")).json(); } catch (e) {}
  }
  if (!st || st.version !== CFG.version || (FB && !st.sid && st.stage !== "consent")) {
    // the deck is picked before consent, so the consent text matches the kind of texts the person will see
    st = buildSessionState(URL_PID || savedPid, await pickDeck(URL_PID || savedPid || String(Date.now())));
    save();
  }
  if (FB && st.queue && st.queue.length) flush();
  if (st.stage === "consent") consent(st.items.length, KIND(st.items));
  else if (st.stage === "intro") intro();
  else if (st.stage === "items") nextItem();
  else if (st.stage === "about" || st.stage === "sending") { show("s-about"); if (FB && st.stage === "sending") send(); }
  else if (st.stage === "declined") done("declined");
  else done(PREVIEW ? "preview" : "sent", { ...st, items: undefined });
}
function judgePlan(seed) {
  if (!PAIRS.length) return { pairs: [], first: [], judge: [] };
  const h = hash(seed + "|pairs"), pick = [];
  for (const kind of ["bal", "dom"]) {
    const ids = PAIRS.filter(p => p.kind === kind).map(p => p.id), a = h % ids.length, b = (a + 1 + (h >>> 8) % (ids.length - 1)) % ids.length;
    pick.push(ids[a], ids[b]);
  }
  const pairs = shuffle(pick, h + 7);
  return { pairs, first: pairs.map((_, i) => (hash(seed + "|first|" + i) & 1)), judge: [] };
}
function intro() {
  const kind = KIND(st.items);
  $("#i-steps").innerHTML = S.steps(st.items.length, kind).map(s => `<li>${s}</li>`).join("");
  const examples = kind === "mixed" ? [...S.example, S.exampleAI] : S.example;
  $("#i-example").innerHTML = `<p class="ex-h">Examples of writer tone</p>` + examples.map(([t, v, a]) =>
    `<div class="ex-row"><p>“${esc(t)}”</p><span>${v}</span><span>${a}</span></div>`).join("");
  show("s-intro");
}
$("#agree").onclick = async () => {
  const pidIn = $("#c-pid"), err = $("#c-pid-err");
  const entered = clean(pidIn ? pidIn.value : "");
  if (!PREVIEW && entered.length < 8) {
    if (err) err.hidden = false;
    if (pidIn) pidIn.focus();
    return;
  }
  if (err) err.hidden = true;
  const finalPid = PREVIEW ? (entered || "preview") : entered;
  // Lock deterministic deck/order/feelings to the confirmed Prolific ID before writing start
  if (!st.sid) {
    $("#agree").disabled = true;
    const picked = st.picked ? st.deck : await pickDeck(finalPid);
    $("#agree").disabled = false;
    if (st.sid) return;  // a second click while the deck was being picked
    st = buildSessionState(finalPid, picked);
    KEY = `aa-annot-v2-${USE_PAIRS ? "pairs-" : ""}${PREVIEW ? "preview" : finalPid}`;
    if (!PREVIEW) { try { localStorage.setItem(ACTIVE_KEY, finalPid); } catch (e) {} }
  }
  st.stage = "intro"; st.consent_at = new Date().toISOString();
  if (FB) {
    st.sid = randomId(); st.queue = [];
    const startObj = { study: STUDY, version: CFG.version, deck: st.deck, pid: clean(st.pid), studyId: clean(SID), sessionId: clean(SES),
      order: st.order.map(o => o === "check" ? o : st.items[o].id), feelings: st.feelings, consentAt: NOW };
    if (st.pairs && st.pairs.length) { startObj.pairs = st.pairs; startObj.first = st.first; }
    put("start", startObj);
    if (!+Q.get("deck")) put(`/deckfill/${st.deck}/${randomId()}`, true);
  }
  save(); intro();
};
$("#decline").onclick = () => { st.stage = "declined"; save(); done("declined"); };
const practice = () => render(({ pool: S.practicePool, messages: S.practiceMessages, mixed: S.practice })[KIND(st.items)][pi], "practice");
$("#practice").onclick = () => { pi = 0; practice(); };
for (const g of $$(".chips")) for (const b of $$("button", g)) b.onclick = () => {
  for (const o of $$("button", g)) o.setAttribute("aria-pressed", String(o === b));
  st.about[g.dataset.name] = b.dataset.v; save();
};
$("#submit").onclick = async () => {
  const ageEl = $("#age"), ageN = +ageEl.value, ageErr = $("#age-err");
  if (ageErr) ageErr.hidden = true;
  if (!ageEl.validity.valid || (ageEl.value !== "" && !(ageN >= 18 && ageN <= 99))) {
    if (ageErr) ageErr.hidden = false;
    else ageEl.closest(".field").insertAdjacentHTML("afterend", `<p class="err" id="age-err">Please enter an age between 18 and 99, or leave it empty.</p>`);
    return;
  }
  if (PREVIEW || st.stage !== "sending") {
    const age = parseInt($("#age").value, 10);
    if (age >= 18 && age <= 99) st.about.age = age;
    st.comment = $("#comment").value.trim();
    st.finished = new Date().toISOString();
    st.stage = "sending";
    put("about", { ...st.about, ...(st.comment && { comment: st.comment.slice(0, 1000) }), at: NOW }); put("submitted", NOW);
    save();
  }
  await send();
};
async function send() {
  const payload = { ...st, items: undefined };
  if (PREVIEW) { st.stage = "sent"; save(); done("preview", payload); return; }
  $("#submit").disabled = true; $("#submit").textContent = "Saving…";
  for (const e of $$("#s-about .err")) e.remove();
  await late(flush(), 20000).catch(() => {});
  if (!st.queue.length) { st.stage = "sent"; save(); done("sent"); return; }
  $("#submit").disabled = false; $("#submit").textContent = "Try again";
  $("#submit").insertAdjacentHTML("beforebegin", `<p class="err">Your answers are not saved yet. Please check your connection, keep this window open and press Try again.</p>`);
}
function done(kind, payload) {
  const T = $("#d-title"), B = $("#d-body"), A = $("#d-actions");
  A.innerHTML = "";
  for (const el of $$("#s-done .code-box")) el.remove();
  $("#count").textContent = ""; $("#fill").style.width = kind === "declined" ? "0" : "100%";
  if (kind === "declined") { T.textContent = "Thank you"; B.textContent = "You chose not to take part. You can close this window and return your submission on Prolific."; }
  else if (kind === "preview") {
    T.textContent = "Preview finished"; B.textContent = "Nothing was sent. You can download the answers to check the data format.";
    const b = document.createElement("button"); b.className = "btn"; b.textContent = "Download answers";
    b.onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })); a.download = `annotation-deck${st.deck}.json`; a.click(); };
    const r = document.createElement("button"); r.className = "btn"; r.textContent = "Start again";
    r.onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
    A.append(b, r);
  } else {
    T.textContent = "Thank you";
    B.textContent = "Your answers have been saved. Your ratings help test how accurately automated systems evaluate emotional tone in everyday messages and AI replies." +
      (CFG.completionUrl ? " Please click the button below to return to Prolific, or copy the completion code." : "");
    if (CFG.completionUrl) {
      const a = document.createElement("a"); a.className = "btn primary"; a.href = CFG.completionUrl; a.textContent = "Return to Prolific"; A.append(a);
      const cc = codeFromUrl(CFG.completionUrl);
      if (cc) {
        const cb = document.createElement("div"); cb.className = "code-box";
        cb.innerHTML = `<span>Completion code</span><code id="cc-val">${esc(cc)}</code><button type="button" id="cc-copy">Copy</button>`;
        A.insertAdjacentElement("afterend", cb);
        $("#cc-copy").onclick = async () => {
          try { await navigator.clipboard.writeText(cc); $("#cc-copy").textContent = "Copied"; } catch (e) {}
          setTimeout(() => ($("#cc-copy").textContent = "Copy"), 1600);
        };
      }
    }
  }
  show("s-done");
}
start();
