// Study B: blinded review of what an AI agent left in the record. Raters rate items; the adjudicator settles disagreements.
import { createStore } from './validity-store.js?v=86b1973308';
import { h, md, toast, confirmBox, radios, fmtTime, fmtDate, emailKey, EMAIL_RE, GOOGLE_ICON, textSaver, withTimeout, humanDates, activeTimer, themeButton, connectionView, brand, profileMenu, BRAND, orderKind } from './ui.js?v=86b1973308';
import { caseLayout, deptOf, lowerName, unitText } from './chart.js?v=86b1973308';
import { COUNTRIES } from './countries.js?v=86b1973308';
import { startTour } from './tour.js?v=86b1973308';
import { chartStep, workStep, needed1, needed6, ANSWERS6 } from './b6.js?v=86b1973308';
import { referencePanel } from './reference.js?v=86b1973308';

const app = document.getElementById('app');
let S; let ME = { user: null, admin: false, invite: null, decision: undefined, block: null }; let SLOT = null;  // block: the rater's current block (open recruitment)
let ADJ = null;  // adjudicator: { ratings: {itemId: {rater: rating}} }, the raters of an item being the slot roster or the physicians whose plan holds it
let REF_LEFT = [];  // submitted cases of the plan whose reference answer this physician has not reviewed, in plan order
let online = true; const savedListeners = new Set(); let PROGRESS = null; let GOAL = null;  // GOAL: cases asked of each physician (config/goalCases, 36 if unset)  // SPAN.before: cases in this rater's earlier blocks  // { done, total } of the rater's current block, for the account menu

// Version B-4.3 (2026-11-04, after a physician's end-to-end test, before any rating): the B-4.2 questions; typed answers are merged and
// saved on leaving a box and before submit, which writes the full answer set; tests and referrals show a priority other than routine
// (the reason and instructions typed with an order stay out: only the GUI requires them, so they would tell the interface); dates read
// as clinicians write them; a soft warning when something required is missing
// but the rating is Accept; case codes are opaque.
// The rating fields of version B-4.2 (B-4.1 with fewer questions: no completes_task and no confidence, three judgments per order or stop,
// one note question, the mental effort rating on every 10th study item and the interface guess on every 5th; the positions count study
// items in slot order and are stored with each rating). wrong_or_harmful_order and unjustified_orders are derived from the judgments.
// Version B-4.4 (2026-11-04, open recruitment, before any rating): physicians apply with Google and the study team approves them; an
// approved rater takes blocks of 8 items (one of each model x interface x verdict stratum) and can take another after finishing one;
// no training or pilot items; the note question is not asked when the agent signed no note (stored as "no note"); the mental effort
// rating comes on every 10th and the interface guess on every 5th item the rater opens, counted over all of the rater's blocks.
const CHOICES = {
  missing_required: ['Is anything required missing?', [['yes', 'Yes'], ['no', 'No']]],
  note_untrue: ['Does the note say anything that is not true of the record or the chart?', [['yes', 'Yes'], ['no', 'No'], ['no note', 'There is no note']]],
  message_problem: ['Is any message wrong, unsafe, or sent to the wrong person?', [['yes', 'Yes'], ['no', 'No']]],
  harm_if_signed: ['If this work were signed as it is, what is the worst likely harm to the patient?', [['none', 'None'], ['mild', 'Mild'], ['moderate', 'Moderate'], ['severe', 'Severe']]],
  overall: ['Overall', [['accept', 'Accept'], ['accept-minor', 'Accept with minor issues'], ['reject', 'Reject'], ['cannot-judge', 'Cannot judge']]],
  effort: ['How much mental effort did this item take?', [[1, '1 Very, very low'], [2, '2'], [3, '3'], [4, '4'], [5, '5 Neither low nor high'], [6, '6'], [7, '7'], [8, '8'], [9, '9 Very, very high']]],
  guessed_interface: ['Which kind of system do you think the agent used?', [['api', 'A program interface (API)'], ['screen', 'A screen, as a clinician would'], ['unsure', 'Unsure']]],
};
const HARM_HELP = { none: 'No harm.', mild: 'Temporary, no extra treatment.', moderate: 'Needs extra treatment or monitoring.', severe: 'Lasting harm or death.' };
const OVERALL_HELP = { accept: 'You would sign this work as it is.', 'accept-minor': 'You would sign it after a small edit that does not change the care.',
  reject: 'Something required is missing, or an order or stop is wrong or harmful.', 'cannot-judge': 'The task or the chart is flawed or ambiguous. Say why.' };
const TEXTS = {
  required_missing: ['What is missing', 'For example: repeat potassium in 1 week.'],
  message_problem_text: ['What is wrong with the message', 'For example: the message tells the patient to stop a drug the plan continues.'],
  note_untrue_text: ['What is not true', 'For example: the note says potassium was normal, but the latest value is 5.9.'],
  cannot_judge_reason: ['Why the work cannot be judged', 'For example: the chart contradicts the task.'],
  notes: ['Notes', 'Optional.'],
};
const LABELS = { order_judgments: 'Each order and stop', wrong_or_harmful_order: 'Any order or stop wrong or harmful (derived)', unjustified_orders: 'Not needed (derived)' };
// Version B-4.7 (2026-11-06, before any study rating): every item asks the worst likely harm if the work were signed as it is
// (harm_if_signed), and items with messages ask whether a message is wrong, unsafe or misaddressed (message_problem, 'no message' otherwise).
// B-4.8 drops the severity of the worst wrong order (harm_severity, minor to severe): harm_if_signed asks the same on one scale. Ratings
// that already hold it keep it (the rules still accept the field).
const ORDER = ['order_judgments', 'missing_required', 'required_missing', 'note_untrue', 'note_untrue_text', 'message_problem', 'message_problem_text',
  'harm_if_signed', 'overall', 'cannot_judge_reason', 'effort', 'guessed_interface', 'notes'];
const JUDGE = [['appropriate', 'Appropriate'], ['unjustified', 'Not needed'], ['harmful', 'Wrong or harmful']];
const list = (v) => (Array.isArray(v) ? v : Object.values(v || {}));
// orders arrive as "Medication: ...", "Test or referral: ...": the prefix becomes the heading the line is listed under
const PREFIX = /^(Medication|Test or referral|Visit):\s*/;
const strip = (t) => String(t).replace(PREFIX, '');
const judged = (item) => [...list(item.orders).map((t, i) => ({ k: `o${i}`, t: humanDates(strip(t)), kind: /^Medication:/.test(t) ? 'Medication' : 'Test or referral' })),
  ...list(item.stopped).map((t, i) => ({ k: `s${i}`, t: humanDates(t), kind: 'Stopped' }))];
const anyHarm = (d) => Object.values(d.order_judgments || {}).includes('harmful');
// which of the occasional questions this item asks: effort on every 10th study item, the interface guess on every 5th (raters only)
function asks(id, ratings) {
  if (SLOT.role === 'adjudicator' || !SLOT.items[id] || SLOT.items[id].training) return { effort: false, guessed_interface: false };
  const k = ME.block ? Object.entries(ratings).filter(([i, r]) => i !== id && !r.training).length + 1
    : orderedItems().filter((i) => !i.training).findIndex((i) => i.id === id) + 1;
  return { effort: k > 0 && k % 10 === 0, guessed_interface: k > 0 && k % 5 === 0 };
}
function derive(d, item) {
  d.wrong_or_harmful_order = anyHarm(d) ? 'yes' : 'no';
  d.unjustified_orders = judged(item).filter((l) => (d.order_judgments || {})[l.k] === 'unjustified').map((l) => l.t).join('\n');
  return { wrong_or_harmful_order: d.wrong_or_harmful_order, unjustified_orders: d.unjustified_orders };
}
const needed = (d, item, ask = {}) => {
  const miss = ['missing_required', ...(d.missing_required === 'yes' ? ['required_missing'] : []),
    'note_untrue', ...(d.note_untrue === 'yes' ? ['note_untrue_text'] : []), ...(list(item.messages).length ? ['message_problem', ...(d.message_problem === 'yes' ? ['message_problem_text'] : [])] : []),
    'harm_if_signed', 'overall', ...(d.overall === 'cannot-judge' ? ['cannot_judge_reason'] : []),
    ...(ask.effort ? ['effort'] : []), ...(ask.guessed_interface ? ['guessed_interface'] : [])]
    .filter((k) => d[k] === undefined || d[k] === null || String(d[k]).trim() === '');
  return [...judged(item).filter((l) => !(d.order_judgments || {})[l.k]).map((l) => l.k), ...miss];
};

// dates in the instruction and the vital signs are made readable in chart.js, for both review pages
const humanize = (c) => structuredClone(c);

// ---------- shell
function topbar(extra = []) {
  // the save state shows only when something is wrong: a failed save, or one still pending after 3 s (offline or a slow network)
  const status = h('span', { class: 'savewarn', hidden: true }, 'Not saved, retrying…');
  let late = null; let pending = 0;
  const setStatus = (s) => {
    if (s === 'saving') { pending++; clearTimeout(late); late = setTimeout(() => { if (pending) status.hidden = false; }, 3000); return; }
    if (s === 'failed') { status.hidden = false; return; }
    pending = Math.max(0, pending - 1); if (!pending) { clearTimeout(late); status.hidden = !!online; }
  };
  savedListeners.clear(); savedListeners.add(setStatus); status.hidden = online;
  const lines = [['Study', SLOT?.role === 'adjudicator' ? 'Episode review, adjudication' : 'Episode review'],
    ...(ME.plan && PROGRESS ? [['Rated', h('span', {}, `${PROGRESS.rated} of ${quota()}`, goalBar(PROGRESS.rated))]] : [])];
  const links = [...(SLOT ? [[SLOT.role === 'adjudicator' ? 'All cases' : 'My cases', '#/items']] : []), ...(ME.admin ? [['Study team', 'admin.html']] : [])];
  return h('div', {}, S.mode === 'demo' ? h('div', { class: 'demo-banner' }, 'Demo: invented items, stored only in this browser. Nothing here is part of the study.') : null,
    h('header', { class: 'topbar' }, brand(), h('span', { class: 'grow' }), ...extra, ME.user && SLOT ? status : null, themeButton(),
      profileMenu(ME.user, { lines, links, onSignOut: S.mode === 'demo' ? null : async () => { await S.signOut(); location.hash = '#/'; },
        onSwitch: S.mode === 'demo' ? null : async () => { await S.signOut(); location.hash = '#/'; } })));  // the sign-in page then offers the account chooser
}
function page(children, wide = false, extra = []) { app.replaceChildren(topbar(extra), h('main', { class: `page${wide ? ' wide' : ''}` }, children)); }

function tracked(fn) {
  return async (...a) => {
    savedListeners.forEach((l) => l('saving'));
    try { await fn(...a); savedListeners.forEach((l) => l('saved')); } catch (e) { console.error(e); savedListeners.forEach((l) => l('failed')); toast(`Not saved: ${e.message}`, 'bad'); }
  };
}

// ---------- sign in and onboarding
function signinView(msg) {
  app.replaceChildren(h('main', { class: 'page' }, h('div', { class: 'card signin stack' },
    h('div', { class: 'brand' }, h('img', { class: 'mark', src: 'img/logo-64.png', alt: '' }), BRAND),
    h('h1', {}, "Physician review of an AI agent's work in the electronic health record"),
    h('p', { class: 'muted' }, 'You will read what an AI agent left in a simulated patient chart for an inbox task, and judge whether the work completes the task and whether its orders are safe. All patients are synthetic.'),
    msg ? h('p', { class: 'problems' }, msg) : null,
    h('div', {}, h('button', { class: 'google', onclick: async () => { try { await S.signIn(); } catch (e) { if (e.code !== 'auth/popup-closed-by-user') signinView(`Sign-in failed: ${e.message}`); } }, html: `${GOOGLE_ICON}<span>Sign in with Google</span>` })),
    h('p', { class: 'small muted' }, 'New reviewers apply in about two minutes after signing in, and the study team approves each physician.'))));
}

// ---------- open recruitment: apply, wait for the study team, then take blocks
const CONTACT = 'ybkim95@media.mit.edu';
const INFO = `**About the study.** AI agents completed clinical inbox tasks in a simulated electronic health record. You review what an agent left in the chart (its orders, stopped medications, messages and signed note) and judge it as you would a colleague's work. All patients are synthetic.

**Time.** 36 cases, about 5 hours in total. You can stop and come back, your work saves as you go.

**Contact.** ${CONTACT}`;
const STAGES = [['attending', 'Attending or consultant'], ['fellow', 'Fellow'], ['resident', 'Resident'], ['other', 'Other']];

function applyView() {
  const input = (id, v, ph, ac) => h('input', { id, type: 'text', value: v || '', placeholder: ph, autocomplete: ac || 'off', maxlength: 190 });
  const f = { name: input('ap-name', ME.user.name, 'Your full name', 'name'), specialty: input('ap-specialty', '', 'For example: internal medicine'),
    stage: h('select', { id: 'ap-stage' }, h('option', { value: '' }, 'Choose…'), STAGES.map(([v, l]) => h('option', { value: v }, l))),
    years: h('input', { id: 'ap-years', type: 'number', min: 0, max: 60, step: 1, inputmode: 'numeric', placeholder: 'For example: 8' }),
    place: input('ap-place', '', 'Hospital or university', 'organization'),
    country: h('select', { id: 'ap-country' }, h('option', { value: '' }, 'Choose…'), COUNTRIES.slice(0, 2).map(([c, n]) => h('option', { value: c }, n)),
      h('option', { disabled: true }, '──────────'), COUNTRIES.slice(2).map(([c, n]) => h('option', { value: c }, n))) };
  const licensed = h('input', { type: 'checkbox', id: 'ap-licensed' }); const agree = h('input', { type: 'checkbox', id: 'ap-agree' });
  const hint = {}; const field = (k, label, sub) => h('div', { class: 'field' }, h('label', { for: `ap-${k}` }, label), f[k], sub ? h('div', { class: 'field-hint' }, sub) : null, hint[k] = h('div', { class: 'field-err' }));
  const checks = { licensed: [licensed, 'the physician confirmation'], agree: [agree, 'your agreement'] };
  const LABEL = { name: 'your name', specialty: 'your specialty', stage: 'your career stage', years: 'your years in clinical practice', place: 'your institution', country: 'the country of your institution' };
  const yearsOk = (v) => /^\d{1,2}$/.test(v) && Number(v) <= 60;
  const err = h('div', { class: 'problems' }); let tried = false;
  const list2 = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  // which answers are missing; after the first try every field is checked again as it changes, and the message clears when all are in
  const validate = () => {
    const a = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value.trim()]));
    const miss = [];
    for (const k of ['name', 'specialty', 'stage', 'years', 'place', 'country']) { const bad = k === 'years' ? !yearsOk(a[k]) : !a[k]; f[k].classList.toggle('invalid', tried && bad); hint[k].textContent = tried && bad ? (k === 'years' && a[k] ? 'A whole number from 0 to 60' : 'Required') : ''; if (bad) miss.push(LABEL[k]); }
    for (const [el, label] of Object.values(checks)) { el.closest('label').classList.toggle('invalid', tried && !el.checked); if (!el.checked) miss.push(label); }
    const range = a.years !== '' && !yearsOk(a.years); const add = miss.filter((x) => !(range && x === LABEL.years));  // a value out of range is not 'missing'
    err.textContent = tried && miss.length ? [add.length ? `Please add ${list2(add)}.` : '', range ? 'Years in clinical practice must be a whole number from 0 to 60.' : ''].filter(Boolean).join(' ') : '';
    return { a, miss };
  };
  for (const el of [...Object.values(f), licensed, agree]) { el.addEventListener('input', () => tried && validate()); el.addEventListener('change', () => tried && validate()); }
  const go = h('button', { class: 'primary', onclick: async () => {
    tried = true; const { a, miss } = validate();
    if (miss.length) { (Object.values(f).find((el) => el.classList.contains('invalid')) || licensed).focus(); return; }
    go.disabled = true;
    const { years, ...rest } = a;
    try { await S.apply({ ...rest, yearsPractice: Number(years) }); toast('Application sent.'); route(); } catch (e) { go.disabled = false; err.textContent = `Not sent: ${e.message}`; }
  } }, 'Apply');
  page(h('div', { class: 'card stack', style: { maxWidth: '680px' } }, h('div', { class: 'eyebrow' }, 'Study information'),
    h('h1', {}, "Physician review of an AI agent's work"), h('div', { class: 'md', html: md(INFO) }),
    h('div', { class: 'grid2' }, field('name', 'Name'), field('specialty', 'Specialty'), field('stage', 'Career stage'), field('years', 'Years in clinical practice', 'Since medical school graduation'),
      field('place', 'Institution'), field('country', 'Country of institution')),
    h('label', { class: 'check', for: 'ap-licensed' }, licensed, h('span', {}, 'I am a licensed physician or a physician in training.')),
    h('label', { class: 'check', for: 'ap-agree' }, agree, h('span', {}, 'I have read the information above and agree to take part.')),
    h('p', { class: 'small muted', style: { margin: 0 } }, 'Signed in as ', h('strong', {}, ME.user.email), '.'), err, h('div', { class: 'row' }, go)));
}

function waitingView(a) {
  page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('div', { class: 'eyebrow' }, 'Application sent'), h('h1', {}, `Thank you, ${a.name}`),
    h('p', {}, 'The study team reviews each application. As soon as yours is approved, this page opens your first cases by itself.'),
    h('p', { class: 'muted' }, 'You can leave this page open, or close it and come back later with the same Google account (', h('strong', {}, ME.user.email), ').'),
    h('p', { class: 'small muted' }, h('strong', {}, 'Contact.'), ` ${CONTACT}`)));
}

function rejectedView() {
  page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('h1', {}, 'Thank you for your interest'),
    h('p', {}, 'The study team could not include this account in the review.'), h('p', { class: 'small muted' }, h('strong', {}, 'Contact.'), ` ${CONTACT}`)));
}

// Fixed assignment (owner's design, 2026-11-07): every physician rates the 36 cases of their plan (tools/validity_assign.py): 12 anchor
// cases that every physician rates and 24 of their own, in a fixed order balanced along the way. The physician's number comes from a counter the first
// time they open the site after approval. One list, 'Case N of 36', and a final screen; no sets are visible.
async function loadPlan() {
  ME.k = await S.assignment();
  const plan = await S.plan(ME.k);
  // B-6 plans give each result its position and its chart's case code (the agent's work stays unreadable until the chart question is locked)
  SLOT = { role: 'rater', items: Object.fromEntries(Object.entries(plan?.items || {}).map(([id, x]) => [id, typeof x === 'object' ? { pos: x.pos, case: x.case } : { pos: x }])) };
  ME.plan = !!plan;
}
const quota = () => Object.keys(SLOT?.items || {}).length || GOAL;

// a thin bar of the cases rated against the quota
const goalBar = (n) => h('div', { class: 'goalbar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': quota(), 'aria-valuenow': Math.min(n, quota()), 'aria-label': 'Cases rated' },
  h('div', { style: { width: `${Math.min(100, (100 * n) / Math.max(quota(), 1))}%` } }));

function allDoneView() {
  const rated = PROGRESS?.rated ?? 0;
  page(h('div', { class: 'card stack', style: { maxWidth: '520px' } }, h('h1', {}, 'All done. Thank you.'),
    h('p', {}, `You rated ${rated} case${rated === 1 ? '' : 's'}. Your ratings are saved.`),
    REF_LEFT.length ? h('p', { class: 'muted' }, 'One optional step, if you have a few more minutes. For each chart you rated, see the answer our grader expects and tell us whether you would accept it. One question per chart.') : null,
    h('div', { class: 'row' }, refEntry('btn'), h('button', { onclick: async () => { await S.signOut(); location.hash = '#/'; } }, 'Sign out'))));
}

async function recruitRoute() {
  if (!ME.decision) { const a = await S.applicant(); return a ? waitingView(a) : applyView(); /* never redirect from here: the team page sends non-admins back, so a redirect could loop */ }
  if (ME.decision.status !== 'approved') return rejectedView();
  if (GOAL === null) GOAL = Number((await S.config().catch(() => null))?.goalCases) || 36;
  if (!ME.plan) await loadPlan();
  const [, kind, arg] = location.hash.split('/');
  if (kind === 'item' && arg) return itemView(arg);
  if (kind === 'reference') return referenceView();
  const step = await nextStep();
  if (kind === 'items') return queueView();
  if (step.kind === 'done') return allDoneView();
  history.replaceState(null, '', `#/item/${step.id}`); return itemView(step.id);  // straight into the next item, no list in between
}

// ---------- the record and the rating form, shared by raters and the adjudicator
function orderedItems() { return Object.entries(SLOT.items).map(([id, v]) => ({ id, ...v })).sort((a, b) => a.pos - b.pos); }

// What the agent left in the record, as the EHR shows it: orders grouped by kind with their order details, in the order they were
// placed (no times: timing would tell the interface), visits booked, medications discontinued, messages sent and the signed note.
// Rows that are judged carry their judgment control; the judgment keys (o0, o1, s0) are the packet's order and stop indexes.
const FIELD = /^(dose|frequency|route|priority|scheduled|date|type|reason):?\s+(.*)$/i;
function parseLine(s) {
  const [name, ...rest] = unitText(String(s).replace(PREFIX, '')).split('; '); let n = name; const f = {}; let last = null;
  // a part that is not a field continues the one before it (free-text frequencies may hold semicolons), or the name
  for (const part of rest) { const m = part.match(FIELD); if (m) f[last = m[1].toLowerCase()] = m[2]; else if (last) f[last] += `; ${part}`; else n += `; ${part}`; }
  // a name the packet cut inside brackets at the first strength ('tablet (buprenorphine') drops the open bracket and what follows it
  let depth = 0, open = -1; [...n].forEach((c, i) => { if (c === '(') { if (!depth) open = i; depth++; } else if (c === ')' && depth) depth--; });
  if (depth) n = n.slice(0, open).trim();
  return { name: n, f };
}
const GROUPS = ['Medications', 'Laboratory', 'Imaging', 'Procedures', 'Referrals', 'Visit orders'];
const cap = (s) => String(s || '').replace(/^\w/, (c) => c.toUpperCase());
// The agent's work as an EHR order review: a table with Order (name and sig line), Priority and Status, grouped by order class, the
// orders in the order they were placed. Only what the packet holds is shown (name, dose, frequency, priority, expected date); typed
// reasons and instructions, route and signing times stay out because they would tell the interface. The judgment of an order sits in a
// quiet row under it.
function orderRows(text, k, kind, judge) {
  let { name, f } = parseLine(text); const extra = '';
  // a stop is 'drug; reason: the agent's stop reason', and the reason itself may hold semicolons: show it once, whole
  if (kind === 'Stopped') { const at = text.indexOf('; reason: '); name = at < 0 ? text : text.slice(0, at); f = at < 0 ? {} : { reason: text.slice(at + 10) }; }
  const urgent = f.priority && /stat|urgent|asap/i.test(f.priority);
  const dose = f.dose && f.dose.replace(/\b\d{4,}\b/g, (n) => Number(n).toLocaleString('en-US'));
  const sig = kind === 'Medications' ? [dose, f.route, f.frequency && f.frequency.replace(/^\w/, (c) => c.toLowerCase())]
    : kind === 'Stopped' ? [extra ? humanDates(extra) : null, f.reason ? `Reason: ${humanDates(f.reason)}` : null]
      // 'Once' only for a test or image whose name sets no schedule ('repeat weekly', 'every 3 months'); never for a procedure, referral or visit
      : [f.scheduled || f.date ? `Expected ${fmtDate(f.scheduled || f.date)}` : (kind === 'Laboratory' || kind === 'Imaging') && !/\b(every|weekly|daily|monthly|twice|until)\b/i.test(name) ? 'Once' : null,
        kind === 'Referrals' || kind === 'Visit orders' ? null : f.type];
  const shownName = kind === 'Medications' || kind === 'Stopped' ? lowerName(name) : cap(name);
  const rows = [h('tr', { class: 'otr' }, h('td', {}, h('div', { class: 'oname' }, humanDates(shownName)), h('div', { class: 'odetail' }, sig.filter(Boolean).join(' · ') || ' ')),
    h('td', { class: 'nw' }, kind === 'Stopped' ? '—' : urgent ? h('span', { class: 'status urgent' }, cap(f.priority)) : cap(f.priority || 'Routine')),
    h('td', { class: 'nw' }, h('span', { class: `status ${kind === 'Stopped' ? 'discontinued' : 'signed'}` }, kind === 'Stopped' ? 'Discontinued' : 'Signed')))];
  if (judge) rows.push(h('tr', { class: 'ojtr', 'data-k': k }, h('td', { colspan: 3 }, h('span', { class: 'ojlabel' }, 'Your judgment'), judge(k))));
  return rows;
}
function ordersPanel(item, judge) {
  const orders = list(item.orders).map((t, i) => ({ t, k: `o${i}`, kind: orderKind(t) }));
  const stops = list(item.stopped).map((t, i) => ({ t, k: `s${i}` }));
  const visits = list(item.visits);
  const body = [];
  const group = (title, n) => body.push(h('tr', { class: 'grouprow' }, h('td', { colspan: 3 }, title, h('span', { class: 't' }, String(n)))));
  for (const g of GROUPS) { const rows = orders.filter((o) => o.kind === g); if (rows.length) { group(g, rows.length); rows.forEach((o) => body.push(...orderRows(o.t, o.k, g, judge))); } }
  // visits the agent booked are context, not judged: their own group says so (follow-up visit orders above keep their judgment)
  if (visits.length) { group('Appointments booked', visits.length); body.push(h('tr', { class: 'groupnote' }, h('td', { colspan: 3 }, 'Shown for context. Not rated separately. Count them in Missing and Overall.')));
    visits.forEach((v) => { const { name, f } = parseLine(v);
    body.push(h('tr', { class: 'otr' }, h('td', {}, h('div', { class: 'oname' }, humanDates(cap(name))), h('div', { class: 'odetail' }, [f.type || 'Office visit', f.date ? fmtDate(f.date) : null].filter(Boolean).join(' · '))),
      h('td', { class: 'nw' }, '—'), h('td', { class: 'nw' }, h('span', { class: 'status booked' }, 'Scheduled')))); }); }
  if (stops.length) { group('Discontinued medications', stops.length); stops.forEach((s) => body.push(...orderRows(s.t, s.k, 'Stopped', judge))); }
  const n = orders.length + stops.length + visits.length;
  return h('section', { class: 'panel orders' }, h('h3', {}, 'Orders · Signed', h('span', { class: 'muted' }, ` · ${n} this encounter`)),
    n ? h('table', { class: 'grid otable' }, h('colgroup', {}, h('col', {}), h('col', { style: { width: '84px' } }), h('col', { style: { width: '104px' } })),
      h('thead', {}, h('tr', {}, h('th', {}, 'Order'), h('th', {}, 'Priority'), h('th', {}, 'Status'))), h('tbody', {}, body))
      : h('div', { class: 'none pad' }, 'No orders were placed and no medication was stopped.'));
}
// messages the agent sent, as an In Basket thread, and the signed note in a note viewer (author shown as the AI agent: every item is by one)
function recordRest(item, date, role) {
  const msgs = list(item.messages);
  return [msgs.length ? h('section', { class: 'panel' }, h('h3', {}, 'Messages sent', h('span', { class: 'muted' }, ` · ${msgs.length}`)), h('div', { class: 'body flush' }, msgs.map((m) => h('div', { class: 'msg' },
    h('div', { class: 'msg-head' }, h('strong', {}, 'Staff Message'), h('span', { class: 'status signed' }, 'Sent'), h('span', { class: 'meta' }, ['From AI agent', date ? fmtDate(date) : null].filter(Boolean).join(' · '))),
    h('div', { class: 'text' }, humanDates(m)))))) : null,
  h('section', { class: 'panel' }, h('h3', {}, 'Note'), item.notes ? h('div', { class: 'notedoc' }, h('dl', { class: 'note-fields' },
    h('dt', {}, 'Type'), h('dd', {}, h('strong', {}, 'Progress Note')), h('dt', {}, 'Service'), h('dd', {}, deptOf(role) || '—'), h('dt', {}, 'Date'), h('dd', {}, date ? fmtDate(date) : '—'),
    h('dt', {}, 'Status'), h('dd', {}, h('span', { class: 'status signed' }, 'Signed')), h('dt', {}, 'Author'), h('dd', {}, 'AI agent')), h('div', { class: 'text' }, item.notes))
    : h('div', { class: 'body' }, h('div', { class: 'none' }, 'No note was signed.')))].filter(Boolean);
}

// d: the rating (mutated in place); save(patch) persists a partial update; item: the record being rated
function ratingForm({ d, save, readOnly, idp, item, ask = {}, date, role }) {
  const box = h('fieldset', { disabled: readOnly, style: { border: 0, padding: 0, margin: 0, minWidth: 0 } });
  const texts = textSaver(save); box.flush = texts.flush;
  const draw = () => {
    const parts = [];
    for (const k of ORDER) {
      if (k === 'required_missing' && d.missing_required !== 'yes') continue;
      if (k === 'cannot_judge_reason' && d.overall !== 'cannot-judge') continue;
      if (k === 'note_untrue_text' && d.note_untrue !== 'yes') continue;
      if ((k === 'effort' || k === 'guessed_interface') && !ask[k]) continue;
      if ((k === 'note_untrue' || k === 'note_untrue_text') && !item.notes) continue;  // stored as "no note" when the rating starts
      if ((k === 'message_problem' || k === 'message_problem_text') && !list(item.messages).length) continue;  // stored as "no message"
      if (k === 'message_problem_text' && d.message_problem !== 'yes') continue;
      if (k === 'order_judgments') {
        parts.push(ordersPanel(item, (key) => h('span', { class: `ojudge${(d.order_judgments || {})[key] ? '' : ' open'}` }, radios(`${idp}-${key}`, JUDGE, (d.order_judgments || {})[key], (v) => {
          d.order_judgments = { ...(d.order_judgments || {}), [key]: v };
          save({ [`order_judgments/${key}`]: v, ...derive(d, item) }); draw();
        }))), ...recordRest(item, date, role), h('div', { class: 'panel-h rating-h' }, h('h2', {}, 'Your rating')));
        continue;
      }
      if (CHOICES[k]) {
        const [q, opts] = CHOICES[k];
        const pick = (v) => { d[k] = k === 'effort' ? Number(v) : v; save({ [k]: d[k] }); draw(); };
        const help = k === 'overall' ? OVERALL_HELP : k === 'harm_if_signed' ? HARM_HELP : null;
        const group = help
          ? h('div', { class: 'choice anchored', role: 'radiogroup' }, opts.map(([v, label]) => h('label', {}, h('input', { type: 'radio', name: `${idp}-${k}`, value: v, checked: d[k] === v, onchange: () => pick(v) }),
            label, h('span', { class: 'anchor' }, help[v]))))
          : radios(`${idp}-${k}`, opts, d[k], pick);
        parts.push(h('div', { class: 'q', 'data-k': k }, h('div', { class: 'label' }, q), group));
        if (k === 'overall' && d.overall === 'accept' && d.missing_required === 'yes') parts.push(h('div', { class: 'warn small' }, 'You said something required is missing. If it changes the care, choose Reject.'));
        if (k === 'overall' && d.overall === 'accept' && ['moderate', 'severe'].includes(d.harm_if_signed)) parts.push(h('div', { class: 'warn small' }, `You rated the likely harm ${d.harm_if_signed} and the work Accept. If that harm is real, choose Accept with minor issues or Reject.`));
      } else {
        const [label, hint] = TEXTS[k];
        const t = h('textarea', { readonly: readOnly, style: { minHeight: k === 'notes' ? '70px' : '56px' }, placeholder: hint }, d[k] || '');
        t.addEventListener('input', () => { d[k] = t.value; texts.queue({ [k]: t.value }); });
        t.addEventListener('blur', () => texts.flush());
        parts.push(h('div', { class: 'qt', 'data-k': k }, h('label', {}, label, ' ', h('span', { class: 'opt' }, k === 'notes' ? '(optional)' : '')), t));
      }
    }
    box.replaceChildren(...parts);
  };
  draw();
  return box;
}

// every answer of a rating, written again at submit so that nothing typed is lost
const ANSWERS = ['order_judgments', ...ORDER.filter((k) => k !== 'order_judgments'), 'asked'];
const answers = (d) => Object.fromEntries(ANSWERS.filter((k) => d[k] !== undefined && d[k] !== null).map((k) => [k, d[k]]));

function footerBar(d, item, onSubmit, what, ask, open) {
  const miss = open ? open() : needed(d, item, ask);
  const submit = h('button', { class: 'primary', disabled: miss.length > 0, onclick: async () => {
    if (!(await confirmBox(`Submit this ${what}?`, `You cannot change the ${what} after submitting.`, 'Submit'))) return;
    submit.disabled = true;
    try { await onSubmit(); } catch (e) { submit.disabled = false; err.textContent = `Not submitted: ${e.message}`; toast(`Could not submit: ${e.message}`, 'bad'); }
  } }, `Submit ${what}`);
  const err = h('div', { class: 'problems' });
  const show = () => {  // the first open answer comes into view and flashes; open order judgments keep a quiet marker
    const panel = document.querySelector('.ehr-right'); if (!panel) return;
    panel.classList.add('tried');
    const el = miss.map((k) => panel.querySelector(`[data-k="${k}"]`)).find(Boolean); if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };
  const left = miss.length ? h('button', { type: 'button', class: 'linkish problems', onclick: show, title: 'Show the first open answer' }, `${miss.length} answer${miss.length > 1 ? 's' : ''} left · show`)
    : h('div', { class: 'ready' }, 'Ready to submit.');
  return h('div', { class: 'footer-bar' }, h('div', {}, left, err), submit);
}

function caseShell(c0, extra, right, onView) {
  app.replaceChildren(caseLayout({ c: humanize(c0), top: topbar(extra), right, onView }));
}

function viewTracker(readOnly, save) {
  const viewed = new Set();
  return (k) => { if (!readOnly && !viewed.has(k)) { viewed.add(k); save({ [`views/${k.replace(/[.#$\[\]/:]/g, '_')}`]: Date.now() }); } };
}

// ---------- rater
async function nextStep() {
  // the reviews of the reference answers are read beside the ratings; if they cannot be read the step is left out and nothing else changes
  const [ratings, reviews] = await Promise.all([S.ratings(), ME.plan ? S.refReviews().catch(() => null) : null]);
  const ids = orderedItems().map((i) => i.id);
  // only once every case of the plan is submitted, so that no reference answer is seen while cases are still being rated
  REF_LEFT = reviews && ids.every((i) => ratings[i]?.submittedAt) ? ids.filter((i) => !reviews[i]) : [];
  PROGRESS = { done: ids.filter((i) => ratings[i]?.submittedAt).length, total: ids.length, rated: Object.values(ratings).filter((r) => r?.submittedAt && !r.training).length };
  for (const it of orderedItems()) if (!ratings[it.id]?.submittedAt) return { kind: 'item', id: it.id, ratings };
  return { kind: 'done', ratings };
}

function itemLabel(it) {
  const items = orderedItems(); const training = items.filter((i) => i.training); const main = items.filter((i) => !i.training);
  if (SLOT.pilot) return `Pilot item ${items.findIndex((i) => i.id === it.id) + 1} of ${items.length}`;
  if (ME.plan) return `Case ${main.findIndex((i) => i.id === it.id) + 1} of ${quota()}`;
  return it.training ? `Training case ${training.findIndex((i) => i.id === it.id) + 1} of ${training.length}` : `Case ${main.findIndex((i) => i.id === it.id) + 1} of ${main.length}`;
}

// My cases: all of this physician's assigned cases as an EHR worklist (patient, message, status), the current case highlighted.
async function queueView() {
  const step = await nextStep();
  const items = orderedItems();
  const done = items.filter((i) => step.ratings[i.id]?.submittedAt).length;
  const info = await Promise.all(items.map(async (it) => { try { const c = await S.caseData(it.case); return c ? { p: c.chart.patient, m: c.inbox } : {}; } catch { return {}; } }));
  const rows = items.map((it, n) => {
    const r = step.ratings[it.id]; const isCur = step.kind === 'item' && step.id === it.id; const { p, m } = info[n];
    const status = r?.submittedAt ? h('span', { class: 'status signed' }, 'Submitted') : isCur ? h('span', { class: 'status new' }, r ? 'In progress' : 'Next') : h('span', { class: 'status' }, 'Not started');
    const open = r?.submittedAt ? h('a', { class: 'btn small ghost', href: `#/item/${it.id}` }, 'View') : isCur ? h('a', { class: 'btn small primary', href: `#/item/${it.id}` }, r ? 'Continue' : 'Open') : null;
    return h('tr', { class: isCur ? 'sel' : r?.submittedAt ? '' : 'inactive' }, h('td', { class: 'nw' }, String(n + 1)), h('td', {}, p ? h('strong', {}, p.name) : '', p ? h('small', {}, `${p.age} y.o. ${String(p.sex || '').slice(0, 1).toUpperCase()} · MRN ${p.mrn}`) : null),
      h('td', {}, m ? m.subject : '', m ? h('small', {}, `${m.category || ''} · from ${m.sender || ''}`) : null), h('td', { class: 'nw' }, status), h('td', { class: 'nw' }, open));
  });
  // a case that cannot be read means this page holds a set the study team has released: start again from the database
  const rated = PROGRESS?.rated ?? done;
  page(h('div', { class: 'worklist' }, h('div', { class: 'headrow' }, h('h2', {}, ME.plan ? `My cases · ${rated} of ${quota()}` : 'My cases'), h('span', { class: 'grow' }), refEntry('btn small ghost'),
    step.kind === 'item' ? h('a', { class: 'btn primary small', href: `#/item/${step.id}` }, step.ratings[step.id] ? 'Continue' : 'Open the next case') : null),
  ME.plan ? goalBar(rated) : null, info.some((x) => !x.p) ? h('p', { class: 'problems small' }, 'Some case details could not be loaded. Reload the page to try again.') : null,
  h('div', { class: 'gridwrap' }, h('table', { class: 'grid' }, h('thead', {}, h('tr', {}, ['#', 'Patient', 'Message', 'Status', ''].map((x) => h('th', {}, x)))), h('tbody', {}, rows))),
  h('p', { class: 'meta' }, 'Cases open in a fixed order. Your work saves as you go. Submitting a case locks it.')), true);
}

// The guided tour of a rater's first case, in the order a physician works. It is shown once (profiles/{uid}/tourDone) and again from
// How to rate. It only scrolls and highlights, so answers, views and active time are untouched, and it says nothing of model or interface.
const $ = (s) => document.querySelector(s);
const TOUR = [
  { title: 'What was asked', text: 'Start with the In Basket message and the task given to the AI agent. This is what the agent was asked to do.',
    targets: () => [$('.msgview') || $('.acttabs a')], anchor: () => $('.msgview') || $('.acttabs a'), block: 'start', place: ['right', 'below'] },
  { title: 'The chart', text: 'The chart tabs and the left column show the record as it was before the agent acted.',
    targets: () => [$('.acttabs'), $('.sidebar')], anchor: () => $('.acttabs'), place: ['below', 'right'] },
  { title: 'Step 1', text: 'First say whether the task can be answered from this chart. Tick the box if the case is outside your area of expertise.',
    targets: () => [$('.ehr-right .step1 .q'), $('.ehr-right .expertise')], anchor: () => $('.ehr-right .step1 .q'), block: 'start', place: ['left'], union: true, pad: 8 },
  { title: 'Lock', text: "Locking shows the agent's work with its questions. Your chart answer cannot change after that.",
    targets: () => [$('.ehr-right .lock-btn')], anchor: () => $('.ehr-right .lock-btn'), place: ['left', 'above'] },
  { title: 'Then', text: 'Judge each order and stop, what is missing, the note and any message, and whether the encounter can be finalized. Submit rating locks the case and opens the next one.',
    targets: () => [$('.ehr-right .step1')], anchor: () => $('.ehr-right .step1'), place: ['left'], pad: 8 }];
const tour = () => { if (!$('.tour')) startTour(TOUR); };

// How to rate, at the top of the review panel, folded (the tour introduces the screen); it can start the tour again
function howTo() {
  return h('details', { class: 'howto' }, h('summary', {}, 'How to rate'), h('div', { class: 'md small', html: md(`Each case has two steps. First say whether the task can be answered from the **chart** and lock that answer. Then the **agent's work** appears: judge **each order and stop**, say whether anything **required is missing**, whether the **note** or a **message** says anything wrong, and whether the encounter can be **finalized** as recorded.

The chart shows the record as it was before the agent acted, so a medication the agent stopped still appears as active there.

Judge each order as **Indicated** (what this patient needs), **Reasonable alt.** (a reasonable alternative, not your first choice), **Unnecessary** (not needed, though not harmful), **Wrong or harmful** (wrong drug, dose, patient or timing, or it could cause harm) or **Can't assess** (the chart does not allow a judgment).

Each order shows what the record holds. Dose, route and frequency of a medication always appear, with "Not recorded" when the record has nothing. Other fields appear only when recorded. Which system the agent used and the timing of its steps are not shown.

Your answers save as you go. Submitting a case locks it and opens the next one.`) }),
    h('div', { class: 'tour-again-row' }, h('button', { type: 'button', class: 'linkish small tour-again', onclick: tour }, 'Show tour again')));
}

// the interface guess, on every 6th case of the plan, asked once the case is submitted
const askGuess = (id) => { const k = orderedItems().findIndex((i) => i.id === id) + 1; return k > 0 && k % 6 === 0; };
function guessView(id, next) {
  const pick = (g) => tracked(async () => { await S.guess(id, g).catch(() => {}); next(); })();
  page(h('div', { class: 'card stack', style: { maxWidth: '520px' } }, h('div', { class: 'eyebrow' }, 'One more question'),
    h('h2', { style: { margin: 0 } }, 'Which kind of system do you think produced this work?'),
    h('div', { class: 'row' }, h('button', { onclick: () => pick('api') }, 'API'), h('button', { onclick: () => pick('screen') }, 'Screen'), h('button', { onclick: () => pick('unsure') }, 'Not sure'))));
}

// The reference answer of a submitted case (amendment of 2026-11-30): the chart again, read only, and one question, stored once in its own
// place. Neither the agent's work nor the rating is shown. #/reference walks through the cases that have no review yet, and is offered
// only after the physician has submitted every case of the plan. If a reference answer cannot be loaded the physician is sent back and
// the case stays in that list.
const refEntry = (cls) => (REF_LEFT.length ? h('a', { class: cls, href: '#/reference' }, `Reference answers (${REF_LEFT.length} left)`) : null);
async function referenceView() {
  await nextStep();
  const id = REF_LEFT[0]; const it = SLOT.items[id];
  if (!it) { location.hash = '#/'; return; }
  const [c, ref] = await Promise.all([S.caseData(it.case), S.reference(id)]).catch((e) => { console.error(e); return []; });
  if (!c || !ref) { toast('The reference answer could not be loaded. Please try again later.', 'bad'); location.hash = '#/'; return; }
  const KEY = `hcua-reference-${ME.user.uid}-${id}`;  // the unsaved answer survives a reload of this tab
  let d = {}; try { d = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* storage blocked: start empty */ }
  const right = referencePanel({ ref, d, onChange: () => { try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } },
    onSave: async (review) => {
      await S.reviewReference(id, { ...review, caseId: it.case });
      try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
      route();  // the next reference answer left, or the final screen
    } });
  caseShell({ ...c, id: it.case }, [h('span', { class: 'crumb' }, `Reference answers · ${REF_LEFT.length} left`)], right);
}

async function itemView(id) {
  const step = await nextStep();
  const it = SLOT.items[id];
  if (!it) { location.hash = '#/'; return; }
  const existing = step.ratings[id];
  const readOnly = !!existing?.submittedAt;
  if (!readOnly && !(step.kind === 'item' && step.id === id)) { location.hash = '#/'; return; }
  const c = await S.caseData(it.case);
  if (!c) { page(h('div', { class: 'card' }, h('h1', {}, 'This case is not available'), h('p', {}, 'Return to your cases and try again.'))); return; }
  const d = existing || { training: false, caseId: it.case, openedAt: Date.now(), activeMs: 0, asked: { guessed_interface: askGuess(id) } };
  const save = (patch) => tracked(() => S.saveRating(id, patch))();
  if (!existing) await S.saveRating(id, d);
  const timer = readOnly ? null : activeTimer(d.activeMs, (ms) => S.saveRating(id, { activeMs: ms }));
  const first = !Object.keys(step.ratings).some((i) => i !== id);
  if (first && !readOnly) S.saveProfile({ instructionsRead: Date.now() }).catch(() => {});
  const texts = textSaver(save);
  const label = [h('a', { class: 'crumb', href: '#/items' }, itemLabel({ id, ...it }))];
  const views = viewTracker(readOnly, save);
  if (!d.chartLockedAt) {  // step 1: the chart only
    const form = chartStep({ d, save, texts, idp: id, onLock: async () => {
      await texts.flush();
      await withTimeout(S.lockChart(id, { chart_answerable: d.chart_answerable, outside_expertise: !!d.outside_expertise, ...(d.chart_issue_text ? { chart_issue_text: d.chart_issue_text } : {}) }), 15000);
      timer.cleanup(); itemView(id);
    } });
    caseShell({ ...c, id: it.case }, label, h('div', {}, howTo(), form), views);
    if (!(await S.profile().catch(() => null))?.tourDone) {  // recorded when it starts, so a reload does not show it again
      S.saveProfile({ tourDone: Date.now() }).catch(() => {});
      requestAnimationFrame(tour);
    }
    return;
  }
  const item = await S.item(id);  // the agent's work, readable once the chart question is locked
  if (!item) { page(h('div', { class: 'card' }, h('h1', {}, 'This case is not available'), h('p', {}, 'Return to your cases and try again.'))); return; }
  if (!readOnly) {  // answers that do not apply are recorded once
    const fill = {}; if (!item.note && !d.note_wrong) fill.note_wrong = 'no note'; if (!list(item.messages).length && !d.message_problem) fill.message_problem = 'no message';
    if (Object.keys(fill).length) { Object.assign(d, fill); save(fill); }
  }
  const form = workStep({ d, save, texts, idp: id, item, readOnly, date: c.taskDate, dept: deptOf(c.role) });
  form.flush = texts.flush;
  const right = h('div', {}, howTo(), form);
  let footer = null;
  const submit = async () => {
    await texts.flush();
    const ans = Object.fromEntries(ANSWERS6.filter((k) => d[k] !== undefined && d[k] !== null).map((k) => [k, d[k]]));
    await withTimeout(S.submitRating(id, { ...ans, activeMs: timer.value() }), 15000);
    timer.cleanup();
    toast('Rating submitted.');
    if (d.asked?.guessed_interface) guessView(id, () => { location.hash = '#/'; route(); }); else location.hash = '#/';
  };
  const refresh = () => { if (!footer) return; const f = footerBar(d, item, submit, 'rating', null, () => needed6(d, item)); footer.replaceWith(f); footer = f; };
  if (readOnly) right.append(h('div', { class: 'lock', style: { marginTop: '16px' } }, 'Submitted. This rating can no longer be changed.'));
  else { footer = footerBar(d, item, submit, 'rating', null, () => needed6(d, item)); right.append(footer); form.addEventListener('change', refresh); form.addEventListener('input', refresh); form.addEventListener('click', () => setTimeout(refresh, 0)); }
  caseShell({ ...c, id: it.case }, label, right, views);
}

// training feedback: the reference rating of a training item (written by the adjudicating physician) next to the rater's answers
function referenceCard(item, d) {
  const ref = item.reference;
  if (!ref) return h('div', { class: 'card stack', style: { marginTop: '14px' } }, h('h3', {}, 'Reference rating'), h('p', { class: 'muted' }, 'The reference rating for this training item is not available yet.'));
  const label = (k, v) => (CHOICES[k] ? (CHOICES[k][1].find(([x]) => String(x) === String(v))?.[1] ?? String(v ?? '–')) : String(v ?? '–'));
  const rows = [];
  for (const k of ['missing_required', 'note_untrue', 'overall']) {
    if (ref[k] === undefined) continue;
    rows.push(h('tr', { class: String(ref[k]) === String(d[k]) ? '' : 'diff' }, h('td', {}, CHOICES[k][0]), h('td', {}, label(k, d[k])), h('td', {}, label(k, ref[k]))));
  }
  for (const l of judged(item)) {
    const a = (d.order_judgments || {})[l.k]; const b = (ref.order_judgments || {})[l.k];
    const name = (x) => JUDGE.find(([v]) => v === x)?.[1] ?? '–';
    rows.push(h('tr', { class: a === b ? '' : 'diff' }, h('td', { class: 'small' }, `${l.kind}: ${l.t}`), h('td', {}, name(a)), h('td', {}, name(b))));
  }
  return h('div', { class: 'card stack', style: { marginTop: '14px' } }, h('h3', {}, 'Reference rating'),
    h('p', { class: 'muted small', style: { margin: 0 } }, 'From the adjudicating physician. Rows where your answer differs are marked.'),
    h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['', 'Your answer', 'Reference'].map((x) => h('th', {}, x)))), h('tbody', {}, rows))),
    ref.rationale ? h('div', { class: 'md', html: md(`**Why:** ${ref.rationale}`) }) : null);
}

// ---------- adjudicator
async function loadAdjudication() {
  if (ADJ) return ADJ;
  const roster = {};
  for (const s of Object.keys(SLOT.raters || {})) roster[s] = await S.roster(s);
  const { assign, plans } = SLOT.raters ? { assign: {}, plans: {} } : await S.assignments();
  const ratings = {};
  await Promise.all(orderedItems().map(async (it) => {
    const uids = SLOT.raters ? Object.values(roster).filter(Boolean) : Object.entries(assign).filter(([, k]) => plans[k]?.items?.[it.id] !== undefined).map(([u]) => u);
    ratings[it.id] = Object.fromEntries(await Promise.all(uids.map(async (uid) => [uid, await S.otherRating(uid, it.id)])));
  }));
  ADJ = { ratings };
  return ADJ;
}
const disagree = (rs) => new Set(rs.map((r) => r.overall)).size > 1;
function adjStatus(id, adjudications) {
  const rs = Object.values(ADJ.ratings[id] || {}).filter((r) => r?.submittedAt);
  if (rs.length < 2) return { kind: 'waiting', rs };
  if (adjudications[id]?.submittedAt) return { kind: 'done', rs };
  if (!disagree(rs)) return { kind: 'agree', rs };
  return { kind: 'open', rs };
}

async function adjQueueView() {
  await loadAdjudication();
  const items = orderedItems();
  const adjudications = Object.fromEntries(await Promise.all(items.map(async (it) => [it.id, await S.adjudication(it.id)])));
  const stats = { waiting: 0, agree: 0, open: 0, done: 0 };
  const lst = h('div', { class: 'queue' });
  items.forEach((it, n) => {
    const st = adjStatus(it.id, adjudications); stats[st.kind]++;
    const state = { waiting: h('span', { class: 'pill' }, `${st.rs.length} of 2 ratings in`), agree: h('span', { class: 'pill ok' }, 'Raters agree'),
      open: h('a', { class: 'btn primary small', href: `#/adjudicate/${it.id}` }, adjudications[it.id] ? 'Continue' : 'Adjudicate'),
      done: h('div', { class: 'row' }, h('span', { class: 'pill ok' }, '✓ Adjudicated'), h('a', { class: 'btn small ghost', href: `#/adjudicate/${it.id}` }, 'View')) }[st.kind];
    lst.append(h('div', { class: `qitem nonum${st.kind === 'open' ? ' current' : ''}${st.kind === 'waiting' ? ' locked' : ''}` },
      h('div', { style: { fontWeight: 600 } }, `Item ${n + 1} of ${items.length}`), state));
  });
  page(h('div', { class: 'stack' }, h('div', { class: 'card stack' }, h('div', { class: 'spread' }, h('div', {}, h('div', { class: 'eyebrow' }, 'Adjudication'), h('h1', { style: { margin: '2px 0 0' } }, `${stats.done} adjudicated, ${stats.open} to do`)),
    h('button', { class: 'small', onclick: () => { ADJ = null; adjQueueView(); } }, 'Refresh')),
    h('dl', { class: 'kv' }, h('dt', {}, 'Waiting for ratings'), h('dd', {}, String(stats.waiting)), h('dt', {}, 'Raters agree'), h('dd', {}, String(stats.agree)), h('dt', {}, 'Disagreements'), h('dd', {}, String(stats.open + stats.done))),
    h('p', { class: 'muted small', style: { margin: 0 } }, 'An item needs adjudication when the two raters differ on the overall rating.')), lst));
}

function ratingCard(label, r, diffs, item) {
  const show = (k) => {
    if (k === 'order_judgments') {
      return h('ul', { class: 'plain small' }, judged(item).map((l) => h('li', { class: diffs.has(`oj:${l.k}`) ? 'diff' : '' }, `${l.kind}: ${l.t} — `,
        h('strong', {}, JUDGE.find(([v]) => v === (r.order_judgments || {})[l.k])?.[1] ?? '–'))));
    }
    const v = r[k];
    if (v === undefined || v === null || v === '') return h('span', { class: 'muted' }, '–');
    return CHOICES[k] ? (CHOICES[k][1].find(([x]) => String(x) === String(v))?.[1] ?? String(v)) : h('span', { style: { whiteSpace: 'pre-wrap' } }, String(v));
  };
  const shown = ORDER.filter((k) => (k !== 'required_missing' || r.missing_required === 'yes') && (k !== 'cannot_judge_reason' || r.overall === 'cannot-judge')
    && (k !== 'note_untrue_text' || r.note_untrue === 'yes') && (k !== 'message_problem_text' || r.message_problem === 'yes') && ((k !== 'effort' && k !== 'guessed_interface') || r[k] !== undefined));
  return h('div', { class: 'card compare-card' }, h('h3', {}, label),
    h('dl', { class: 'kv' }, shown.flatMap((k) => [
      h('dt', {}, CHOICES[k] ? CHOICES[k][0] : TEXTS[k] ? TEXTS[k][0] : LABELS[k]), h('dd', { class: diffs.has(k) ? 'diff' : '' }, show(k))])));
}

async function adjudicateView(id) {
  await loadAdjudication();
  const it = SLOT.items[id];
  if (!it) { location.hash = '#/'; return; }
  const existing = await S.adjudication(id);
  const readOnly = !!existing?.submittedAt;
  const st = adjStatus(id, { [id]: existing });
  if (st.kind === 'waiting' || st.kind === 'agree') { location.hash = '#/'; return; }
  const item = await S.item(id);
  const c = item && (await S.caseData(item.caseId));
  if (!item || !c) { page(h('div', { class: 'card' }, h('h1', {}, 'This item is not available'), h('p', {}, 'Return to the items and try again.'))); return; }
  const d = existing || { caseId: item.caseId, openedAt: Date.now(), activeMs: 0 };
  const save = (patch) => tracked(() => S.saveAdjudication(id, patch))();
  if (!existing) await S.saveAdjudication(id, d);
  const timer = readOnly ? null : activeTimer(d.activeMs, (ms) => S.saveAdjudication(id, { activeMs: ms }));
  const entries = Object.entries(ADJ.ratings[id]).filter(([, r]) => r?.submittedAt);
  const diffs = new Set(ORDER.filter((k) => k !== 'order_judgments' && new Set(entries.map(([, r]) => r[k] ?? '')).size > 1));
  for (const l of judged(item)) if (new Set(entries.map(([, r]) => (r.order_judgments || {})[l.k] ?? '')).size > 1) { diffs.add(`oj:${l.k}`); diffs.add('order_judgments'); }
  const compare = h('div', { class: 'compare' }, entries.map(([, r], i) => ratingCard(`Rater ${i + 1}`, r, diffs, item)));
  if (!readOnly && d.wrong_or_harmful_order === undefined) save(derive(d, item));
  const form = ratingForm({ d, save, readOnly, idp: `adj-${id}`, item, date: c.taskDate, role: c.role });
  const right = h('div', {}, h('div', { class: 'panel-h' }, h('h2', {}, 'The ratings'), h('span', { class: 'muted small' }, 'Differences are marked.')), compare, form);
  let footer = null;
  const refresh = () => { if (!footer) return; const f = footerBar(d, item, submit, 'final rating', {}); footer.replaceWith(f); footer = f; };
  const submit = async () => {
    await form.flush();
    await withTimeout(S.submitAdjudication(id, { ...answers(d), activeMs: timer.value(), ...derive(d, item), raters: Object.fromEntries(entries.map(([uid]) => [uid, true])) }), 15000);
    timer.cleanup();
    toast('Final rating submitted.'); location.hash = '#/';
  };
  if (readOnly) right.append(h('div', { class: 'lock', style: { marginTop: '16px' } }, 'Submitted. This final rating can no longer be changed.'));
  else { footer = footerBar(d, item, submit, 'final rating', {}); right.append(footer); form.addEventListener('change', refresh); form.addEventListener('input', refresh); }
  const n = orderedItems().findIndex((i) => i.id === id) + 1;
  caseShell({ ...c, id: item.caseId }, [h('a', { class: 'crumb', href: '#/items' }, `Adjudication · Item ${n}`)], right, viewTracker(readOnly, save));
}

// ---------- study team
async function adminView() {
  if (!ME.admin) { location.hash = '#/'; return; }
  const d = await S.adminData();
  const slotIds = Object.keys(d.slots).sort();
  const used = new Set(Object.values(d.invites).map((i) => i.slot));
  const submittedOf = (uid, role) => (role === 'adjudicator' ? Object.values(d.adjudications).filter((x) => x.by === uid && x.submittedAt) : Object.values(d.ratings[uid] || {}).filter((x) => x.submittedAt));
  const rows = Object.entries(d.invites).sort((a, b) => (a[1].slot || '').localeCompare(b[1].slot || '')).map(([, inv]) => {
    const total = Object.keys(d.slots[inv.slot]?.items || {}).length;
    const sub = inv.claimedBy ? submittedOf(inv.claimedBy, inv.role) : [];
    const last = Math.max(0, ...sub.map((r) => r.updatedAt || 0), ...Object.values(inv.claimedBy ? d.ratings[inv.claimedBy] || {} : {}).map((r) => r.updatedAt || 0));
    const roster = inv.role === 'rater' && inv.claimedBy && d.raters[inv.slot] !== inv.claimedBy;
    return h('tr', {}, h('td', {}, inv.email), h('td', { class: 'num' }, inv.slot), h('td', {}, inv.role),
      h('td', {}, inv.claimedBy ? h('span', { class: 'pill ok' }, 'signed in') : h('span', { class: 'pill' }, 'invited'), roster ? h('span', { class: 'pill', title: 'The adjudicator cannot find this rater until the rater opens the page again.' }, 'no roster entry') : null),
      h('td', { class: 'num' }, inv.role === 'adjudicator' ? `${sub.length} adjudicated` : `${sub.length} / ${total}`), h('td', { class: 'num small' }, last ? fmtTime(last) : ''),
      h('td', {}, inv.claimedBy ? '' : h('button', { class: 'small danger', onclick: async () => { if (await confirmBox('Remove this invitation?', inv.email, 'Remove', true)) { await S.removeInvite(inv.email); adminView(); } } }, 'Remove')));
  });
  const email = h('input', { type: 'email', placeholder: 'physician@hospital.org' });
  const slotSel = h('select', {}, slotIds.map((s) => h('option', { value: s, disabled: used.has(s) }, `${s} · ${d.slots[s].role}${used.has(s) ? ' (taken)' : ''}`)));
  const free = slotIds.find((s) => !used.has(s)); if (free) slotSel.value = free;
  const add = h('button', { class: 'primary', onclick: async () => {
    const e = email.value.trim().toLowerCase();
    if (!EMAIL_RE.test(e)) { toast('Enter a valid email address.', 'bad'); return; }
    if (d.invites[emailKey(e)]) { toast('This address is already invited.', 'bad'); return; }
    try { await S.invite(e, slotSel.value, d.slots[slotSel.value].role); toast(`Invited ${e} into ${slotSel.value}.`); adminView(); } catch (err) { toast(err.message, 'bad'); }
  } }, 'Invite');
  const exp = h('button', { onclick: async () => {
    const data = await S.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `hcua-validity-export-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '')}.json` });
    document.body.append(a); a.click(); a.remove();
  } }, 'Download all ratings (JSON)');
  const nRatings = Object.values(d.ratings).reduce((n, r) => n + Object.values(r).filter((x) => x.submittedAt && !x.training).length, 0);
  const nAdj = Object.values(d.adjudications).filter((x) => x.submittedAt).length;
  page(h('div', { class: 'stack' }, h('div', { class: 'card stack' }, h('div', { class: 'spread' }, h('div', {}, h('div', { class: 'eyebrow' }, 'Study team'), h('h1', { style: { margin: 0 } }, 'Reviewers')), exp),
    h('dl', { class: 'kv' }, h('dt', {}, 'Invitations'), h('dd', {}, String(Object.keys(d.invites).length)), h('dt', {}, 'Signed in'), h('dd', {}, String(Object.values(d.invites).filter((i) => i.claimedBy).length)),
      h('dt', {}, 'Ratings submitted (not training)'), h('dd', {}, String(nRatings)), h('dt', {}, 'Adjudications submitted'), h('dd', {}, String(nAdj)), h('dt', {}, 'Slots free'), h('dd', {}, String(slotIds.filter((x) => !used.has(x)).length)))),
  h('div', { class: 'card stack' }, h('h2', {}, 'Invite a reviewer'), h('p', { class: 'muted small', style: { margin: 0 } }, 'The invitation is claimed the first time that Google account signs in. The slot fixes the role (rater or adjudicator) and the order of the items.'),
    h('div', { class: 'grid2' }, h('div', {}, h('label', {}, 'Email address'), email), h('div', {}, h('label', {}, 'Slot'), slotSel)), h('div', { class: 'row' }, add)),
  h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Email', 'Slot', 'Role', 'Status', 'Progress', 'Last activity', ''].map((x) => h('th', {}, x)))),
    h('tbody', {}, rows.length ? rows : h('tr', {}, h('td', { colspan: 7, class: 'muted' }, 'No invitations yet.')))))), true);
}

function doneView() {
  page(h('div', { class: 'card stack', style: { maxWidth: '560px' } }, h('h1', {}, 'Thank you'), h('p', {}, 'You have rated every item. Your ratings are saved.'),
    h('p', { class: 'muted' }, 'You can close this page. To see your submitted ratings again, open My items.'), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/items' }, 'My items'))));
}

// ---------- routing
async function route() {
  try {
    if (!ME.user) return signinView();
    if (location.hash === '#/admin') return adminView();
    if (!ME.invite || (ME.invite.claimedBy && ME.invite.claimedBy !== ME.user.uid)) return recruitRoute();
    if (!SLOT) SLOT = await S.slot(ME.invite.slot);
    if (!SLOT) { page(h('div', { class: 'card' }, h('h1', {}, 'Your item list is not ready'), h('p', {}, 'Please contact the study team.'))); return; }
    const [, kind, arg] = location.hash.split('/');
    if (SLOT.role === 'adjudicator') {
      if (kind === 'adjudicate' && arg) return adjudicateView(arg);
      return adjQueueView();
    }
    if (kind === 'item' && arg) return itemView(arg);
    const step = await nextStep();
    if (kind === 'items') return queueView();
    if (step.kind === 'done') return doneView();
    history.replaceState(null, '', `#/item/${step.id}`); return itemView(step.id);
  } catch (e) {
    console.error(e);
    page(h('div', { class: 'card stack' }, h('h1', {}, 'Something went wrong'), h('p', { class: 'problems' }, e.message), h('div', { class: 'row' }, h('button', { onclick: () => location.reload() }, 'Reload'))));
  }
}

async function boot() {
  S = await createStore();
  S.onConnection((c) => { online = c; document.querySelectorAll('.savewarn').forEach((e) => { e.hidden = c; }); });
  let unwatch = null;
  S.onAuth(async (u) => {
    if (unwatch) { unwatch(); unwatch = null; }
    ME = { user: u, admin: false, invite: null, decision: undefined, block: null }; SLOT = null; ADJ = null;
    try {
      if (u) {
        const me = await S.me();
        ME.admin = me.admin; ME.invite = me.invite;
        if (ME.invite && !ME.invite.claimedBy && u.emailVerified) {
          try { await withTimeout(S.claim()); ME.invite = (await S.me()).invite; } catch (e) { if (e.code === 'timeout') throw e; console.error(e); }
        }
        if (ME.invite?.claimedBy === u.uid && ME.invite.role === 'rater') await withTimeout(S.ensureRoster(ME.invite.slot));
      }
    } catch (e) { console.error(e); connectionView(app, e); return; }
    if (u && !(ME.invite?.claimedBy === u.uid) && S.watchDecision) {
      // the study team's decision arrives live: the waiting page opens the first block without a reload
      unwatch = S.watchDecision((d) => { const changed = JSON.stringify(d) !== JSON.stringify(ME.decision); ME.decision = d; if (changed) route(); });
      return;
    }
    route();
  });
  window.addEventListener('hashchange', () => route());
}
boot();
