// Study D: physicians do the consultation tasks in the same EHR the AI agents used (the GUI of Table 1), one block of cases at a time.
// The chart opens in a frame served by the study console only to approved accounts; this page holds the task, the clock and three
// questions at the end of each case. Nothing about the expected answer or the agents is shown.
import { createStore } from './baseline-store.js?v=aae20b0acd';
import { h, md, toast, radios, connectionView, brand, profileMenu, themeButton, GOOGLE_ICON, BRAND } from './ui.js?v=aae20b0acd';
import { COUNTRIES } from './countries.js?v=aae20b0acd';

const app = document.getElementById('app');
let S; let ME = { user: null, decision: undefined }; let PLAN = null;  // PLAN: {k, blocks: [id], cases: {blockId: [code]}}
const CONTACT = 'ybkim95@media.mit.edu';
const TEAM = /baseline\.html$/.test(location.pathname) ? 'baseline-admin.html' : 'admin.html';  // published as admin.html
const VIEW_W = 1440; const VIEW_H = 900;  // the agents' viewport; the chart is shown at this layout, scaled to the window

// ---------- shell
function topbar(extra = []) {
  const p = progress();
  const lines = [['Study', 'Cases in the EHR'], ...(p ? [['This block', `${p.done} of ${p.total} cases`]] : [])];
  return h('div', {}, S.mode === 'demo' ? h('div', { class: 'demo-banner' }, 'Demo: no patient record, stored only in this browser. Nothing here is part of the study.') : null,
    h('header', { class: 'topbar' }, brand(), h('span', { class: 'grow' }), ...extra, themeButton(),
      profileMenu(ME.user, { lines, links: ME.admin ? [['Study team', `${TEAM}${location.search}`]] : [], onSignOut: S.mode === 'demo' ? null : async () => { await S.signOut(); location.hash = '#/'; } })));
}
function page(children, wide = false, extra = []) { app.replaceChildren(topbar(extra), h('main', { class: `page${wide ? ' wide' : ''}` }, children)); }

// ---------- sign in, apply, wait
function signinView(msg) {
  app.replaceChildren(h('main', { class: 'page' }, h('div', { class: 'card signin stack' },
    h('div', { class: 'brand' }, h('img', { class: 'mark', src: 'img/logo-64.png', alt: '' }), BRAND),
    h('h1', {}, 'Physicians in the EHR that AI agents used'),
    h('p', { class: 'muted' }, 'You do consultation tasks in the same electronic health record that AI agents worked in, so that their results can be read against a physician\'s.'),
    msg ? h('p', { class: 'problems' }, msg) : null,
    h('div', {}, h('button', { class: 'google', onclick: async () => { try { await S.signIn(); } catch (e) { if (e.code !== 'auth/popup-closed-by-user') signinView(`Sign-in failed: ${e.message}`); } }, html: `${GOOGLE_ICON}<span>Sign in with Google</span>` })),
    h('p', { class: 'small muted' }, 'You apply in about two minutes after signing in, and the study team approves each physician.'))));
}

const INFO = `**What you do.** Each case is a consultation request in a simulated EHR. You read the chart and do what the request asks: orders, a note or a message, as you would in your own EHR.

**The charts.** They are de-identified Stanford patient records. The data provider's research agreement must cover you before you open a case, so after you apply the study team contacts you about this step. Please do not copy anything out of the charts.

**What is recorded.** Your answers, what you enter and sign in the study EHR, the pages you open in it, and your time. There is no screen or camera recording. Your name and address are kept apart from your answers.

**Time.** A block is 8 cases, about 2 hours. Each case has 30 minutes. You can stop between cases and come back later. After your first block you can do up to two more.

**What you need.** A desktop or laptop computer and a browser window at least 1280 pixels wide.

**Taking part is voluntary.** You can stop at any time. To withdraw your answers, write to ${CONTACT}.`;
const STAGES = [['attending', 'Attending or consultant'], ['fellow', 'Fellow'], ['resident', 'Resident (PGY-2 or later)'], ['other', 'Other']];

function applyView() {
  const input = (id, v, ph, ac) => h('input', { id, type: 'text', value: v || '', placeholder: ph, autocomplete: ac || 'off', maxlength: 190 });
  const f = { name: input('ap-name', ME.user.name, 'Your full name', 'name'), specialty: input('ap-specialty', '', 'For example: internal medicine'),
    stage: h('select', { id: 'ap-stage' }, h('option', { value: '' }, 'Choose…'), STAGES.map(([v, l]) => h('option', { value: v }, l))),
    years: h('input', { id: 'ap-years', type: 'number', min: 0, max: 60, step: 1, inputmode: 'numeric', placeholder: 'For example: 8' }),
    ehrs: input('ap-ehrs', '', 'For example: Epic'),
    place: input('ap-place', '', 'Hospital or university', 'organization'),
    country: h('select', { id: 'ap-country' }, h('option', { value: '' }, 'Choose…'), COUNTRIES.slice(0, 2).map(([c, n]) => h('option', { value: c }, n)),
      h('option', { disabled: true }, '──────────'), COUNTRIES.slice(2).map(([c, n]) => h('option', { value: c }, n))) };
  const licensed = h('input', { type: 'checkbox', id: 'ap-licensed' }); const agree = h('input', { type: 'checkbox', id: 'ap-agree' });
  const hint = {}; const field = (k, label, sub) => h('div', { class: 'field' }, h('label', { for: `ap-${k}` }, label), f[k], sub ? h('div', { class: 'field-hint' }, sub) : null, hint[k] = h('div', { class: 'field-err' }));
  const LABEL = { name: 'your name', specialty: 'your specialty', stage: 'your career stage', years: 'your years since graduation', ehrs: 'the EHR you use', place: 'your institution', country: 'the country of your institution' };
  const yearsOk = (v) => /^\d{1,2}$/.test(v) && Number(v) <= 60;
  const err = h('div', { class: 'problems' }); let tried = false;
  const list2 = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const validate = () => {
    const a = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value.trim()]));
    const miss = [];
    for (const k of Object.keys(LABEL)) { const bad = k === 'years' ? !yearsOk(a[k]) : !a[k]; f[k].classList.toggle('invalid', tried && bad); hint[k].textContent = tried && bad ? (k === 'years' && a[k] ? 'A whole number from 0 to 60' : 'Required') : ''; if (bad) miss.push(LABEL[k]); }
    for (const [el, label] of [[licensed, 'the physician confirmation'], [agree, 'your agreement']]) { el.closest('label').classList.toggle('invalid', tried && !el.checked); if (!el.checked) miss.push(label); }
    err.textContent = tried && miss.length ? `Please add ${list2(miss)}.` : '';
    return { a, miss };
  };
  for (const el of [...Object.values(f), licensed, agree]) { el.addEventListener('input', () => tried && validate()); el.addEventListener('change', () => tried && validate()); }
  const go = h('button', { class: 'primary', onclick: async () => {
    tried = true; const { a, miss } = validate();
    if (miss.length) { (Object.values(f).find((el) => el.classList.contains('invalid')) || licensed).focus(); return; }
    go.disabled = true;
    const { years, ...rest } = a;
    try { await S.apply({ ...rest, yearsSinceGraduation: Number(years) }); toast('Application sent.'); route(); } catch (e) { go.disabled = false; err.textContent = `Not sent: ${e.message}`; }
  } }, 'Apply');
  page(h('div', { class: 'card stack', style: { maxWidth: '680px' } }, h('div', { class: 'eyebrow' }, 'Study information'),
    h('h1', {}, 'Physicians in the EHR that AI agents used'), h('div', { class: 'md', html: md(INFO) }),
    h('div', { class: 'grid2' }, field('name', 'Name'), field('specialty', 'Specialty'), field('stage', 'Career stage'), field('years', 'Years since medical school graduation'),
      field('ehrs', 'EHR you use most'), field('place', 'Institution'), field('country', 'Country of institution')),
    h('label', { class: 'check', for: 'ap-licensed' }, licensed, h('span', {}, 'I am a licensed physician or a physician in training.')),
    h('label', { class: 'check', for: 'ap-agree' }, agree, h('span', {}, 'I have read the information above and agree to take part.')),
    h('p', { class: 'small muted', style: { margin: 0 } }, 'Signed in as ', h('strong', {}, ME.user.email), '.'), err, h('div', { class: 'row' }, go)));
}

function waitingView(a) {
  page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('div', { class: 'eyebrow' }, 'Application sent'), h('h1', {}, `Thank you, ${a.name}`),
    h('p', {}, 'The study team reviews each application and contacts you about access to the records. As soon as you are approved, this page opens your first case by itself.'),
    h('p', { class: 'muted' }, 'You can leave this page open, or come back later with the same Google account (', h('strong', {}, ME.user.email), ').'),
    h('p', { class: 'small muted' }, h('strong', {}, 'Contact.'), ` ${CONTACT}`),
));
}
function rejectedView() {
  page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('h1', {}, 'Thank you for your interest'),
    h('p', {}, 'The study team could not include this account.'), h('p', { class: 'small muted' }, h('strong', {}, 'Contact.'), ` ${CONTACT}`)));
}

// ---------- the plan: blocks in order, cases in order
let ATT = {}; let SURV = {}; let CURRENT = null;
async function loadPlan() {
  const k = await S.assignment(ME.admin);
  const plan = await S.plan(k);
  if (!plan) { PLAN = { k, blocks: [] }; return; }
  const blocks = Object.entries(plan.blocks).sort((a, b) => a[1] - b[1]).map(([b]) => b);
  const cases = {};
  for (const b of blocks) cases[b] = Object.entries((await S.block(b))?.cases || {}).sort((x, y) => x[1] - y[1]).map(([c]) => c);
  PLAN = { k, blocks, cases };
}
const submitted = (c) => !!ATT[c]?.submittedAt;
function where() {  // the first block not finished: its next case, or its questionnaire
  for (const [i, b] of PLAN.blocks.entries()) {
    const next = PLAN.cases[b].find((c) => !submitted(c));
    if (next) return { kind: 'case', block: b, bi: i, code: next };
    if (!SURV[b]?.submittedAt) return { kind: 'survey', block: b, bi: i };
    if (i === PLAN.blocks.length - 1) return { kind: 'done' };
    const nb = PLAN.blocks[i + 1];  // the next block waits for the physician's choice until it is current or one of its cases has started
    if (CURRENT !== nb && !PLAN.cases[nb].some((c) => ATT[c]?.startedAt)) return { kind: 'between', block: nb, bi: i + 1 };
  }
  return { kind: PLAN.blocks.length ? 'done' : 'noplan' };
}
function progress() {
  if (!PLAN?.blocks?.length) return null;
  const w = where(); const b = w.block || PLAN.blocks.at(-1);
  return { done: PLAN.cases[b].filter(submitted).length, total: PLAN.cases[b].length };
}

// ---------- how a case works (shown once)
function howView(onStart) {
  page(h('div', { class: 'card stack', style: { maxWidth: '640px' } }, h('div', { class: 'eyebrow' }, 'Before your first case'), h('h1', {}, 'How a case works'),
    h('ol', { class: 'steps' },
      h('li', {}, h('strong', {}, 'Start. '), 'The request and the chart open. You have 30 minutes; the time left appears when 10 minutes remain.'),
      h('li', {}, h('strong', {}, 'Work in the chart '), 'as you would in your own EHR. The request opens first; the Request button at the top shows it again.'),
      h('li', {}, h('strong', {}, 'Sign what you enter. '), 'An order, prescription or note counts only once signed: Save Draft, then Complete review, then Sign. Route for signature does not sign.'),
      h('li', {}, h('strong', {}, 'Finish. '), 'Tell us how the case ended and answer two short questions. The chart then closes.')),
    h('p', { class: 'muted' }, 'You can use the references you normally use. Take breaks between cases, not during one.'),
    h('div', { class: 'row' }, h('button', { class: 'primary', onclick: async () => { await S.saveProfile({ howRead: true }).catch(() => {}); onStart(); } }, 'Continue'))));
}

// ---------- a case
function readyView(w) {
  const n = PLAN.cases[w.block].indexOf(w.code) + 1; const total = PLAN.cases[w.block].length;
  page(h('div', { class: 'card stack', style: { maxWidth: '520px' } }, h('div', { class: 'eyebrow' }, PLAN.blocks.length > 1 ? `Block ${w.bi + 1}` : 'Your cases'),
    h('h1', {}, `Case ${n} of ${total}`),
    h('p', { class: 'muted' }, '30 minutes from Start. The clock keeps running if you leave the page.'),
    h('div', { class: 'row' }, h('button', { class: 'primary', onclick: () => caseView(w) }, 'Start'))));
}

function clockText(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

async function caseView(w) {
  const n = PLAN.cases[w.block].indexOf(w.code) + 1; const total = PLAN.cases[w.block].length;
  page(h('div', { class: 'card stack preparing', style: { maxWidth: '520px' } }, h('div', { class: 'spinner', 'aria-hidden': 'true' }), h('h1', {}, `Case ${n} of ${total}`),
    h('p', { class: 'muted' }, 'Opening the chart. This usually takes about a minute.')));
  let c; const t0 = Date.now(); STATE = null;
  try {
    for (;;) {  // the console answers "preparing" while the chart resets; ask again every few seconds
      c = await S.openChart(w.code);
      if (!c.preparing) break;
      if (Date.now() - t0 > 300000) throw new Error('The chart is taking longer than usual to open. Please try again in a few minutes; your case is kept.');
      await new Promise((ok) => setTimeout(ok, 4000));
    }
  } catch (e) {
    // the console already closed this case (its 30 minutes ran out while the page was away): ask the time-up questions, no chart
    if (e.code === 409 && /already submitted/i.test(e.message) && ATT[w.code]?.session && !submitted(w.code)) {
      page(h('div', { class: 'card stack', style: { maxWidth: '520px' } }, h('h1', {}, `Case ${n} of ${total}`), h('p', { class: 'muted' }, 'Time is up for this case.')));
      return finishPanel(w, { session: ATT[w.code].session }, true);
    }
    return page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('h1', {}, 'The chart did not open'), h('p', {}, e.message),
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: () => caseView(w) }, 'Try again'), h('a', { class: 'btn', href: '#/' }, 'Back'))));
  }
  if (!ATT[w.code]?.startedAt) { await S.markStarted(w.code, { session: c.session, block: w.block, pos: n }).catch(() => {}); ATT[w.code] = { ...ATT[w.code], startedAt: Date.now() }; }
  const ends = c.startedAt + c.capSeconds * 1000;
  // one slim bar (case, Request, Finish) over the chart, which fills the rest of the window at the agents' layout, scaled as a whole;
  // the time left shows only in the last 10 minutes, so no clock runs beside the work
  const clock = h('span', { class: 'clock mono', role: 'timer', 'aria-live': 'off', hidden: true }, '');
  const frame = h('iframe', { class: 'ehr', title: 'Patient chart', src: S.mode === 'demo' ? 'demo-chart.html' : `${S.consoleBase}${c.frame}`, width: VIEW_W, height: VIEW_H, referrerpolicy: 'no-referrer' });
  const box = h('div', { class: 'ehrbox' }, frame);
  // the request the agents received: a sheet over the chart, open when the case starts and again from the bar
  const sheet = h('div', { class: 'modal-back requestsheet' }, h('div', { class: 'modal stack', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'The request' },
    h('div', { class: 'eyebrow' }, `Case ${n} of ${total}`), h('div', { class: 'md taskbody', html: md(c.instruction) }),
    h('div', { class: 'row' }, h('button', { class: 'primary', onclick: () => { sheet.remove(); frame.focus(); } }, 'Go to the chart'))));
  const showRequest = () => { if (!sheet.isConnected) document.body.append(sheet); sheet.querySelector('button.primary').focus(); };
  const finish = h('button', { class: 'primary', onclick: () => finishPanel(w, c, false) }, 'Finish');
  const narrow = h('span', { class: 'small muted', hidden: true }, 'A wider window shows the chart larger.');
  const bar = h('header', { class: 'casebar' }, h('strong', {}, `Case ${n} of ${total}`), h('button', { class: 'small', onclick: showRequest }, 'Request'), narrow,
    h('span', { class: 'grow' }), clock, finish);
  app.replaceChildren(...(S.mode === 'demo' ? [h('div', { class: 'demo-banner' }, 'Demo: no patient record, stored only in this browser. Nothing here is part of the study.')] : []),
    bar, h('main', { class: 'casepage' }, box));
  if (!ATT[w.code]?.seenRequest) { showRequest(); ATT[w.code] = { ...ATT[w.code], seenRequest: true }; }
  // the whole chart fits the window (no second scroll bar around it): scaled by width and by the height under the bar
  function fit() {
    const room = window.innerHeight - box.parentElement.getBoundingClientRect().top - window.scrollY;
    const s = Math.min(box.parentElement.clientWidth / VIEW_W, Math.max(room, 320) / VIEW_H);
    frame.style.transform = `scale(${s})`; box.style.height = `${Math.floor(VIEW_H * s)}px`; box.style.width = `${Math.floor(VIEW_W * s)}px`;
    narrow.hidden = s >= 0.85;
  }
  fit(); window.addEventListener('resize', fit);
  // active time: the page is visible and the physician is in the chart or used this page in the last minute
  let last = Date.now(); let active = ATT[w.code]?.activeMs || 0; let hidden = ATT[w.code]?.hiddenMs || 0; let unsaved = 0; let warned = false; let over = false;
  const bump = () => { last = Date.now(); };
  ['mousemove', 'keydown', 'pointerdown', 'wheel'].forEach((e) => window.addEventListener(e, bump, { passive: true }));
  const tick = setInterval(() => {
    const left = ends - Date.now(); if (warned) clock.textContent = `${clockText(left)} left`;
    if (document.visibilityState !== 'visible') hidden += 1000; else if (document.activeElement === frame || Date.now() - last < 60000) active += 1000;
    if (++unsaved >= 15) { unsaved = 0; S.saveAttempt(w.code, { activeMs: active, hiddenMs: hidden }).catch(() => {}); }
    if (!warned && left <= 10 * 60000) { warned = true; clock.hidden = false; clock.textContent = `${clockText(left)} left`; toast('10 minutes left.'); }
    if (!over && left <= 0) { over = true; finishPanel(w, c, true); }
  }, 1000);
  CLEANUP = () => { clearInterval(tick); window.removeEventListener('resize', fit); ['mousemove', 'keydown', 'pointerdown', 'wheel'].forEach((e) => window.removeEventListener(e, bump)); };
  STATE = { active: () => active, hidden: () => hidden };
}
let CLEANUP = null; let STATE = null;

// the end of a case: how it ended, the interface, references; the chart closes on submit (or at once when time is up)
async function finishPanel(w, c, timeUp) {
  if (document.querySelector('.finishpanel')) return;
  document.querySelector('.requestsheet')?.remove();  // the request may be open when time runs out
  const ans = { status: timeUp ? 'timeout' : null, interface: null, interfaceWhere: '', lookedUp: {}, summary: '' };
  let closed = false;
  if (timeUp) {
    document.querySelector('.ehrbox')?.replaceChildren(h('div', { class: 'closed muted' }, 'Time is up. The chart has closed.'));
    try { await S.closeChart(c.session, 'unable', ''); closed = true; } catch (e) { console.error(e); }
  }
  const err = h('div', { class: 'problems' });
  const where = h('textarea', { rows: 2, maxlength: 400, placeholder: 'Where, in a few words', hidden: true, oninput: (e) => { ans.interfaceWhere = e.target.value; } });
  const LOOK = [['nothing', 'Nothing'], ['drug', 'Drug reference'], ['guideline', 'Guideline or UpToDate'], ['web', 'Web search'], ['other', 'Other']];
  const looks = h('div', { class: 'choice' }, LOOK.map(([k, l]) => h('label', {}, h('input', { type: 'checkbox', value: k, onchange: (e) => {
    if (k === 'nothing' && e.target.checked) { ans.lookedUp = { nothing: true }; looks.querySelectorAll('input').forEach((x) => { x.checked = x.value === 'nothing'; }); return; }
    if (e.target.checked) { delete ans.lookedUp.nothing; looks.querySelector('input[value=nothing]').checked = false; ans.lookedUp[k] = true; } else delete ans.lookedUp[k];
  } }), l)));
  const q = (title, body) => h('div', { class: 'q' }, h('div', { class: 'qtitle' }, title), body);
  const submit = h('button', { class: 'primary', onclick: async () => {
    const miss = [!ans.status && 'how the case ended', !ans.interface && 'whether the interface got in your way', ans.interface && ans.interface !== 'none' && !ans.interfaceWhere.trim() && 'where the interface got in your way', !Object.keys(ans.lookedUp).length && 'what you looked up'].filter(Boolean);
    if (miss.length) { err.textContent = `Please answer ${miss.length < 2 ? miss[0] : `${miss.slice(0, -1).join(', ')} and ${miss.at(-1)}`}.`; return; }
    submit.disabled = true; if (back) back.disabled = true; err.textContent = ''; submit.textContent = 'Saving… (up to a minute)';
    try {
      const r = closed ? { status: 'TIMEOUT' } : await S.closeChart(c.session, ans.status, ans.summary);
      await S.submitAttempt(w.code, { status: ans.status, summary: ans.summary.slice(0, 4000), interface: ans.interface, interfaceWhere: ans.interfaceWhere.trim().slice(0, 400),
        lookedUp: ans.lookedUp, activeMs: STATE?.active() || ATT[w.code]?.activeMs || 0, hiddenMs: STATE?.hidden() || ATT[w.code]?.hiddenMs || 0, consoleStatus: r.status || '' });
      ATT[w.code] = { ...ATT[w.code], submittedAt: Date.now() };
      CLEANUP?.(); panel.remove(); route();
    } catch (e) { submit.disabled = false; if (back) back.disabled = false; submit.textContent = timeUp ? 'Submit' : 'Submit and close the chart'; err.textContent = `Not saved: ${e.message}`; }
  } }, timeUp ? 'Submit' : 'Submit and close the chart');
  const back = timeUp ? null : h('button', { onclick: () => panel.remove() }, 'Back to the chart');
  const panel = h('div', { class: 'modal-back finishpanel' }, h('div', { class: 'modal stack', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Finish the case' },
    h('h2', {}, timeUp ? 'Time is up' : 'Finish this case'),
    timeUp ? h('p', { class: 'muted' }, 'The chart has closed. Two short questions.') : q('How did the case end?', radios('st', [['completed', 'I finished what the request asks'], ['unable', 'I could not finish it'], ['blocked', 'Something in the chart or the system stopped me']], '', (v) => { ans.status = v; })),
    q('Did the interface get in your way?', h('div', {}, radios('ui', [['none', 'No'], ['slowed', 'It slowed me down'], ['stopped', 'It stopped me from doing something']], '', (v) => { ans.interface = v; where.hidden = v === 'none'; if (v !== 'none') where.focus(); }), where)),
    q('What did you look up?', looks),
    timeUp ? null : q(h('span', {}, 'Anything to add ', h('span', { class: 'muted' }, '(optional)')), h('textarea', { rows: 2, maxlength: 4000, oninput: (e) => { ans.summary = e.target.value; } })),
    err, h('div', { class: 'row' }, back, submit), timeUp ? null : h('p', { class: 'small muted', style: { margin: 0 } }, 'After you submit, the chart closes and this case cannot be changed.')));
  document.body.append(panel);
  panel.querySelector('input')?.focus();
}

// ---------- after a block: the System Usability Scale (Brooke 1996) about this EHR
const SUS = ['I think that I would like to use this EHR frequently.', 'I found this EHR unnecessarily complex.', 'I thought this EHR was easy to use.',
  'I think that I would need the support of a technical person to be able to use this EHR.', 'I found the various functions in this EHR were well integrated.',
  'I thought there was too much inconsistency in this EHR.', 'I would imagine that most people would learn to use this EHR very quickly.',
  'I found this EHR very cumbersome to use.', 'I felt very confident using this EHR.', 'I needed to learn a lot of things before I could get going with this EHR.'];
function surveyView(w) {
  const a = {}; let text = '';
  const err = h('div', { class: 'problems' });
  const scale = (i) => h('div', { class: 'likert', role: 'radiogroup', 'aria-label': SUS[i] }, [1, 2, 3, 4, 5].map((v) => h('label', {}, h('input', { type: 'radio', name: `sus${i}`, value: v, onchange: () => { a[`q${i + 1}`] = v; } }), String(v))));
  const go = h('button', { class: 'primary', onclick: async () => {
    const miss = SUS.map((_, i) => i + 1).filter((i) => !a[`q${i}`]);
    if (miss.length) { err.textContent = `Please answer statement${miss.length > 1 ? 's' : ''} ${miss.join(', ')}.`; return; }
    go.disabled = true;
    try { await S.submitSurvey(w.block, { ...a, text: text.slice(0, 2000) }); SURV[w.block] = { submittedAt: Date.now() }; route(); } catch (e) { go.disabled = false; err.textContent = `Not saved: ${e.message}`; }
  } }, 'Submit');
  page(h('div', { class: 'card stack', style: { maxWidth: '720px' } }, h('div', { class: 'eyebrow' }, 'Block done'), h('h1', {}, 'About this EHR'),
    h('div', { class: 'likerthead', 'aria-hidden': 'true' }, h('span', {}, 'Strongly disagree'), h('span', {}, 'Strongly agree')),
    h('ol', { class: 'sus' }, SUS.map((s, i) => h('li', {}, h('span', {}, s), scale(i)))),
    h('div', { class: 'q' }, h('div', { class: 'qtitle' }, 'How does it differ from the EHR you use? ', h('span', { class: 'muted' }, '(optional)')), h('textarea', { rows: 3, maxlength: 2000, oninput: (e) => { text = e.target.value; } })),
    err, h('div', { class: 'row' }, go)));
}

function betweenView(w) {
  page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('h1', {}, `Thank you. Block ${w.bi} is done.`),
    h('p', {}, `Your answers are saved. If you have time for another block of ${PLAN.cases[w.block].length} cases (${PLAN.cases[w.block].length >= 6 ? `about ${Math.round(PLAN.cases[w.block].length / 4)} hours` : 'under an hour'}), you can start it now or come back later.`),
    h('div', { class: 'row' }, h('button', { class: 'primary', onclick: async () => { await S.setCurrent(w.block); route(); } }, `Start block ${w.bi + 1}`),
      h('button', { onclick: async () => { await S.signOut(); location.hash = '#/'; } }, 'Sign out'))));
}
function doneView() {
  page(h('div', { class: 'card stack', style: { maxWidth: '520px' } }, h('h1', {}, 'All done. Thank you.'),
    h('p', {}, 'Every case of your plan is submitted.'), h('div', { class: 'row' }, h('button', { onclick: async () => { await S.signOut(); location.hash = '#/'; } }, 'Sign out'))));
}
function noPlanView() {
  page(h('div', { class: 'card stack', style: { maxWidth: '520px' } }, h('h1', {}, 'No cases yet'),
    h('p', {}, 'The study team has not prepared cases for your account yet. Please come back later.'), h('p', { class: 'small muted' }, h('strong', {}, 'Contact.'), ` ${CONTACT}`)));
}

// ---------- routing
let UNWATCH = null;
async function route() {
  CLEANUP?.(); CLEANUP = null;
  document.querySelectorAll('.modal-back').forEach((m) => m.remove());  // no window of a case outlives it
  if (!ME.user) return signinView();
  if (ME.decision === undefined) return page(h('p', { class: 'muted' }, 'Loading…'));
  if (!ME.decision && ME.admin) { await S.teamEntry(); return page(h('p', { class: 'muted' }, 'Loading…')); }  // the decision watch routes on
  if (!ME.decision) { const a = await S.applicant(); return a ? waitingView(a) : applyView(); }
  if (ME.decision.status !== 'approved') return rejectedView();
  if (!PLAN) { await loadPlan(); [ATT, SURV] = await Promise.all([S.attempts(), S.surveys()]); }
  CURRENT = await S.current();
  const w = where();
  if (w.kind === 'noplan') return noPlanView();
  if (w.kind === 'done') return doneView();
  if (w.kind === 'between') return betweenView(w);
  if (w.kind === 'case' && CURRENT !== w.block) { await S.setCurrent(w.block); CURRENT = w.block; }
  if (w.kind === 'survey') return surveyView(w);
  if (!(await S.profile())?.howRead) return howView(() => readyView(w));
  if (ATT[w.code]?.startedAt) return caseView(w);  // a case already started reopens at once: the clock has been running
  return readyView(w);
}

async function boot() {
  try { S = await createStore(); } catch (e) { return connectionView(app, e); }
  S.onAuth(async (u) => {
    ME = { user: u, decision: undefined, admin: false }; PLAN = null; UNWATCH?.();
    if (!u) return route();
    ME.admin = await S.isAdmin().catch(() => false);  // the study team sees a link to its page
    route();
    UNWATCH = S.watchDecision((d) => { const was = ME.decision; ME.decision = d; if (was === undefined || (was?.status !== d?.status)) route().catch((e) => connectionView(app, e)); });
  });
}
boot();
