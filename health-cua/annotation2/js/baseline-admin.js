// Study team page of annotation2 (Study D): applications arrive live; one click approves or rejects; each physician's progress and
// the JSON download. The database rules let only the addresses in hcua_baseline/admins read or write any of this. Approve a physician
// only after their access to the Stanford records is confirmed: approval opens their first case at once.
import { FIREBASE_CONFIG, BASELINE_ROOT as R } from './config.js?v=104a7535ec';
import { COUNTRIES } from './countries.js?v=104a7535ec';
import { h, toast, confirmBox, fmtTime, emailKey, GOOGLE_ICON, withTimeout, themeButton, connectionView, brand, profileMenu } from './ui.js?v=104a7535ec';

const SDK = 'https://www.gstatic.com/firebasejs/10.14.1';
const STUDY = /baseline-admin\.html$/.test(location.pathname) ? 'baseline.html' : './';  // published as index.html
const app = document.getElementById('app');
const COUNTRY = Object.fromEntries(COUNTRIES);
const STAGE = { attending: 'Attending or consultant', fellow: 'Fellow', resident: 'Resident', other: 'Other' };
let A; let D; let auth; let db; let user = null;
let apps = {}; let decisions = {}; let admins = new Set(); let PROG = {};

async function init() {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('emulator');
  const [{ initializeApp }, a, d] = await Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-database.js`)]);
  A = a; D = d;
  const cfg = local ? { apiKey: 'demo-key', authDomain: 'demo-hcua.firebaseapp.com', projectId: 'demo-hcua', databaseURL: 'http://127.0.0.1:9000?ns=demo-hcua' } : FIREBASE_CONFIG;
  const fb = initializeApp(cfg);  // the default app: one sign-in shared with the study page
  auth = A.getAuth(fb); db = D.getDatabase(fb);
  if (local) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, '127.0.0.1', 9000); }
  await A.setPersistence(auth, A.browserLocalPersistence);
  await A.getRedirectResult(auth).catch((e) => console.error('sign-in redirect', e));
  return local;
}
const ref = (p) => D.ref(db, p);
const val = async (p) => { const s = await withTimeout(D.get(ref(p))); return s.exists() ? s.val() : null; };

function shell(...children) {
  const me = user ? { name: user.displayName, email: user.email, photo: user.photoURL } : null;
  app.replaceChildren(h('header', { class: 'topbar' }, brand(`${location.pathname.split('/').pop() || 'admin.html'}${location.search}`), h('span', { class: 'crumb' }, 'Study team'), h('span', { class: 'grow' }), themeButton(),
    profileMenu(me, { lines: [['Role', 'Study team']], links: [['Study page', `${STUDY}${location.search}`]], onSignOut: () => A.signOut(auth), onSwitch: () => A.signOut(auth) })),
  h('main', { class: 'page wide' }, h('div', { class: 'stack' }, ...children)));
}

function signin(local) {
  shell(h('div', { class: 'card signin stack' }, h('h1', {}, 'Study team sign-in'),
    h('div', {}, h('button', { class: 'google', html: `${GOOGLE_ICON}<span>Sign in with Google</span>`, onclick: async () => {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      if (local) return A.signInWithRedirect(auth, p);
      try { await A.signInWithPopup(auth, p); } catch (e) { if (e.code === 'auth/popup-blocked') A.signInWithRedirect(auth, p); else if (e.code !== 'auth/popup-closed-by-user') toast(e.message, 'bad'); }
    } }))));
}

async function decide(uid, status) {
  try {
    await withTimeout(D.set(ref(`${R}/decisions/${uid}`), { status, at: D.serverTimestamp(), by: user.email }));
    toast(status === 'approved' ? 'Approved. The physician\'s first case opens at once.' : 'Rejected.');
  } catch (e) { toast(`Not saved: ${e.message}`, 'bad'); }
}

function applicationsCard() {
  const rows = Object.entries(apps).sort((a, b) => (b[1].appliedAt || 0) - (a[1].appliedAt || 0)).map(([uid, a]) => {
    const d = decisions[uid]; const team = admins.has(emailKey(a.email));
    const status = !d ? h('span', { class: 'pill accent' }, 'Waiting') : d.status === 'approved' ? h('span', { class: 'pill ok' }, 'Approved') : h('span', { class: 'pill' }, 'Rejected');
    const approve = async () => {
      if (team && !(await confirmBox('Approve a study team account?', `${a.email} is on the study team. Approving it gives this account the next real plan, and its cases count as a physician's.`, 'Approve anyway', true))) return;
      decide(uid, 'approved');
    };
    const actions = !d ? h('div', { class: 'row' }, h('button', { class: 'small primary', onclick: approve }, 'Approve'),
      h('button', { class: 'small danger', onclick: async () => { if (await confirmBox('Reject this application?', `${a.name} (${a.email})`, 'Reject', true)) decide(uid, 'rejected'); } }, 'Reject'))
      : h('button', { class: 'small ghost', onclick: async () => {
        if (!(await confirmBox('Undo this decision?', 'The physician goes back to waiting. Cases already submitted are kept.', 'Undo', true))) return;
        D.remove(ref(`${R}/decisions/${uid}`)).catch((e) => toast(e.message, 'bad'));
      } }, 'Undo');
    const p = PROG[uid];
    return h('tr', {}, h('td', {}, h('strong', {}, a.name), h('div', { class: 'small muted' }, a.email), team ? h('div', { class: 'small', style: { color: 'var(--bad)' } }, 'Study team account') : null),
      h('td', {}, d ? status : actions, d ? actions : null), h('td', {}, a.specialty), h('td', {}, STAGE[a.stage] || a.stage), h('td', { class: 'nw num' }, a.yearsSinceGraduation ?? ''),
      h('td', {}, a.ehrs), h('td', {}, a.place), h('td', { title: a.country || '' }, COUNTRY[a.country] || a.country || ''),
      h('td', { class: 'nw num' }, p ? `${p.done} of ${p.of}` : d?.status === 'approved' ? 'not opened' : ''), h('td', { class: 'nw small' }, a.appliedAt ? fmtTime(a.appliedAt) : ''));
  });
  const waiting = Object.keys(apps).filter((u) => !decisions[u]).length;
  return h('div', { class: 'card stack', id: 'apps' }, h('div', { class: 'spread' }, h('div', {}, h('div', { class: 'eyebrow' }, 'Applications'), h('h1', { style: { margin: 0 } }, `${waiting} waiting`)),
    h('span', { class: 'muted small' }, 'Updates live. Approve after the physician\'s access to the Stanford records is confirmed; their first case opens at once.')),
  h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Physician', 'Decision', 'Specialty', 'Stage', 'Years', 'EHR', 'Institution', 'Country', 'Cases', 'Applied'].map((x) => h('th', {}, x)))),
    h('tbody', {}, rows.length ? rows : h('tr', {}, h('td', { colspan: 10, class: 'muted' }, 'No applications yet.'))))));
}

const download = () => h('button', { class: 'small', onclick: async () => {
  const nodes = ['applicants', 'decisions', 'assign', 'plan', 'blocks', 'current', 'attempts', 'surveys', 'profiles'];
  const data = { exportedAt: new Date().toISOString(), ...Object.fromEntries(await Promise.all(nodes.map(async (p) => [p, await val(`${R}/${p}`)]))) };
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })), download: `${R}-export-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '')}.json` });
  document.body.append(a); a.click(); a.remove();
} }, 'Download all (JSON)');

// each physician's plan: blocks done, cases submitted, the current block, median active minutes per case, the last activity
async function progressCard() {
  const [assign, plans, blocks, attempts, surveys, current] = await Promise.all(['assign', 'plan', 'blocks', 'attempts', 'surveys', 'current'].map((p) => val(`${R}/${p}`).catch(() => null)));
  const median = (xs) => { const s = [...xs].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
  const uids = Object.keys(assign || {}).sort((x, y) => assign[x] - assign[y]); PROG = {};
  const rows = uids.map((u) => {
    const bs = Object.keys(plans?.[assign[u]]?.blocks || {});
    const codes = bs.flatMap((b) => Object.keys(blocks?.[b]?.cases || {}));
    const att = attempts?.[u] || {}; const done = codes.filter((c) => att[c]?.submittedAt);
    const blocksDone = bs.filter((b) => Object.keys(blocks?.[b]?.cases || {}).every((c) => att[c]?.submittedAt) && surveys?.[u]?.[b]).length;
    const last = Math.max(0, ...Object.values(att).map((x) => x.updatedAt || 0));
    PROG[u] = { done: done.length, of: codes.length };
    const mins = median(done.map((c) => (att[c].activeMs || 0) / 60000));
    return h('tr', {}, h('td', {}, apps[u]?.name || u), h('td', { class: 'num' }, String(assign[u])), h('td', { class: 'num' }, `${blocksDone} of ${bs.length}`),
      h('td', { class: 'num' }, `${done.length} of ${codes.length}`), h('td', {}, current?.[u] || ''), h('td', { class: 'num' }, mins === null ? '' : mins.toFixed(1)),
      h('td', { class: 'nw small' }, last ? fmtTime(last) : ''));
  });
  return h('div', { class: 'card stack' }, h('div', { class: 'spread' }, h('div', { class: 'eyebrow' }, 'Progress'), download()),
    h('h2', { style: { margin: 0 } }, `${uids.length} physician${uids.length === 1 ? '' : 's'} started`),
    h('div', { class: 'tablewrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Physician', 'Plan', 'Blocks done', 'Cases submitted', 'Current block', 'Median active minutes', 'Last activity'].map((x) => h('th', {}, x)))),
      h('tbody', {}, rows.length ? rows : h('tr', {}, h('td', { colspan: 7, class: 'muted' }, 'No physician has started yet.'))))));
}

async function render() {
  const progress = h('div', { class: 'stack' }, h('p', { class: 'muted' }, 'Loading progress…'));
  shell(applicationsCard(), progress);
  const card = await progressCard();
  app.querySelector('#apps')?.replaceWith(applicationsCard());  // now with each physician's progress
  progress.replaceChildren(card, h('div', { class: 'row' }, h('button', { class: 'small', onclick: render }, 'Refresh progress')));
}

async function boot() {
  const local = await init();
  let unsub = [];
  A.onAuthStateChanged(auth, async (u) => {
    unsub.forEach((f) => f()); unsub = []; user = u;
    if (!u) return signin(local);
    try {
      const isAdmin = (await val(`${R}/admins/${emailKey(u.email)}`).catch(() => null)) === true;
      if (!isAdmin) return location.replace(`${STUDY}${location.search}`);  // a physician who lands here goes to the study page
      admins = new Set(Object.keys((await val(`${R}/admins`).catch(() => null)) || {}));
      const loaded = new Set();
      const update = (k) => { const fresh = !loaded.has('apps') || !loaded.has('dec'); loaded.add(k); if (loaded.size < 2) return; if (fresh) render(); else app.querySelector('#apps')?.replaceWith(applicationsCard()); };
      unsub.push(D.onValue(ref(`${R}/applicants`), (s) => { apps = s.val() || {}; update('apps'); }, (e) => toast(e.message, 'bad')));
      unsub.push(D.onValue(ref(`${R}/decisions`), (s) => { decisions = s.val() || {}; update('dec'); }, (e) => toast(e.message, 'bad')));
    } catch (e) { connectionView(app, e); }
  });
}
boot();
