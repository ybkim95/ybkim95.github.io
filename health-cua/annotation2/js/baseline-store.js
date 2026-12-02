// Data layer of Study D (physicians doing the consultation tasks in the agents' EHR, annotation2). Firebase Auth (Google) and the
// Realtime Database in production; the emulators on localhost with ?emulator; local storage with ?demo. Every path is under
// BASELINE_ROOT and enforced by database.rules.json:
//   admins/{emailKey}            study team
//   applicants/{uid}             the application (own, until the decision)
//   decisions/{uid}              {status: approved|rejected, at, by} (study team; read by the applicant)
//   assignNext, assign/{uid}     the physician's number, taken once from a counter
//   plan/{k}                     {blocks: {blockId: order}} the blocks of physician k, in order (no task twice)
//   blocks/{blockId}             {cases: {code: position}} opaque case codes; the code to task key stays on the run host
//   current/{uid}                the block the physician works on
//   attempts/{uid}/{code}        {startedAt, session, finishedAt, status, summary, interface, interfaceWhere, lookedUp, activeMs, hiddenMs,
//                                 submittedAt} (own; locked once submitted)
//   surveys/{uid}/{blockId}      System Usability Scale after a block (own; locked once submitted)
//   profiles/{uid}               {howRead} (own)
// No chart content is ever stored here: the chart opens only inside the console's frame.
import { FIREBASE_CONFIG, BASELINE_ROOT as ROOT, CONSOLE_URL } from './config.js?v=bb49985ebd';
import { withTimeout } from './ui.js?v=bb49985ebd';

const SDK = 'https://www.gstatic.com/firebasejs/10.14.1';

export async function createStore() {
  const q = new URLSearchParams(location.search);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (local && q.has('emulator')) return firebaseStore(true, q.get('console') || 'http://127.0.0.1:8790');
  if (q.has('demo') || !FIREBASE_CONFIG.apiKey) return demoStore();
  return firebaseStore(false, CONSOLE_URL);
}

async function consoleCall(base, token, path, body) {
  if (!base) throw Object.assign(new Error('The study chart is not open yet. Please try again later.'), { code: 'no-console' });
  let r;
  try {
    r = await fetch(`${base}${path}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch { throw Object.assign(new Error('The study chart does not answer. Check your connection and try again.'), { code: 'network' }); }
  const j = await r.json().catch(() => ({}));
  // 502, 504 and 524 come from the network in front of the chart (a reset can take about a minute): the case is kept, try again
  if ([502, 504, 524].includes(r.status)) throw Object.assign(new Error('The chart is taking longer than usual to open. Please press Try again in a minute; your case is kept.'), { code: r.status });
  if (!r.ok) throw Object.assign(new Error(j.detail || `The study chart answered ${r.status}.`), { code: r.status });
  return j;
}

async function firebaseStore(emulator, consoleBase) {
  const [{ initializeApp }, A, D] = await Promise.all([
    import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-database.js`)]);
  const cfg = emulator ? { apiKey: 'demo-key', authDomain: 'demo-hcua.firebaseapp.com', projectId: 'demo-hcua',
    databaseURL: 'http://127.0.0.1:9000?ns=demo-hcua' } : FIREBASE_CONFIG;
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  const db = D.getDatabase(app);
  if (emulator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, '127.0.0.1', 9000); }
  await A.setPersistence(auth, A.browserLocalPersistence);
  await A.getRedirectResult(auth).catch((e) => { console.error('sign-in redirect', e); });
  const r = (p) => D.ref(db, `${ROOT}/${p}`);
  const val = async (p) => { const s = await withTimeout(D.get(r(p))); return s.exists() ? s.val() : null; };
  const now = D.serverTimestamp;
  const denied = (e) => { if (e.code === 'timeout') throw e; return null; };
  const ek = (e) => String(e || '').trim().toLowerCase().replaceAll('.', ',');
  let user = null;
  const token = () => auth.currentUser.getIdToken();

  return {
    mode: emulator ? 'emulator' : 'firebase',
    consoleBase,
    onAuth(cb) { return A.onAuthStateChanged(auth, (u) => { user = u; cb(u ? { uid: u.uid, email: u.email, name: u.displayName, photo: u.photoURL } : null); }); },
    async signIn() {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      if (emulator) return A.signInWithRedirect(auth, p);
      try { await A.signInWithPopup(auth, p); } catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return A.signInWithRedirect(auth, p);
        throw e;
      }
    },
    signOut() { return A.signOut(auth); },
    onConnection(cb) { return D.onValue(D.ref(db, '.info/connected'), (s) => cb(!!s.val())); },
    isAdmin: async () => (await val(`admins/${ek(user.email)}`).catch(denied)) === true,
    applicant: () => val(`applicants/${user.uid}`).catch(denied),
    apply: (a) => withTimeout(D.set(r(`applicants/${user.uid}`), { ...a, email: user.email, licensed: true, consent: 'D1', appliedAt: now() })),
    watchDecision: (cb) => D.onValue(r(`decisions/${user.uid}`), (s) => cb(s.val()), () => cb(null)),
    // the study team goes straight in, on team plan 99 (one round, all 39 cases): no application, no real plan, not study data
    teamEntry: () => withTimeout(D.set(r(`decisions/${user.uid}`), { status: 'approved', at: now(), by: user.email })),
    async assignment(team) {
      const mine = await val(`assign/${user.uid}`);
      if (mine !== null) return mine;
      if (team) { await withTimeout(D.set(r(`assign/${user.uid}`), 99)); return 99; }
      const t = await withTimeout(D.runTransaction(r('assignNext'), (n) => (n || 0) + 1));
      const k = t.snapshot.val() - 1;
      await withTimeout(D.set(r(`assign/${user.uid}`), k));
      return k;
    },
    plan: (k) => val(`plan/${k}`),
    block: (b) => val(`blocks/${b}`),
    current: () => val(`current/${user.uid}`),
    setCurrent: (b) => withTimeout(D.set(r(`current/${user.uid}`), b)),
    attempts: () => val(`attempts/${user.uid}`).then((v) => v || {}),
    markStarted: (code, x) => withTimeout(D.update(r(`attempts/${user.uid}/${code}`), { ...x, startedAt: now(), updatedAt: now() })),
    saveAttempt: (code, patch) => withTimeout(D.update(r(`attempts/${user.uid}/${code}`), { ...patch, updatedAt: now() })),
    submitAttempt: (code, patch) => withTimeout(D.update(r(`attempts/${user.uid}/${code}`), { ...patch, finishedAt: now(), updatedAt: now(), submittedAt: now() })),
    surveys: () => val(`surveys/${user.uid}`).then((v) => v || {}),
    submitSurvey: (b, s) => withTimeout(D.set(r(`surveys/${user.uid}/${b}`), { ...s, submittedAt: now() })),
    profile: () => val(`profiles/${user.uid}`),
    saveProfile: (patch) => withTimeout(D.update(r(`profiles/${user.uid}`), { ...patch, updatedAt: now() })),
    // the console: the chart of a case, and its end
    openChart: async (code) => consoleCall(consoleBase, await token(), '/api/start', { task: code }),
    closeChart: async (session, status, summary) => consoleCall(consoleBase, await token(), '/api/finish', { session, status, summary }),
  };
}

// Demo: no sign-in, local storage, two short invented blocks; the chart frame shows a placeholder page, never a record.
function demoStore() {
  const KEY = 'hcua-baseline-demo-1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let st = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private window */ } };
  const user = { uid: 'demo', email: 'demo@example.org', name: 'Demo physician' };
  const t = () => Date.now(); let decisionCb = null;
  const PLAN = { blocks: { D1: 0, D2: 1 } };
  const BLOCKS = { D1: { cases: { X1: 1, X2: 2, X3: 3 } }, D2: { cases: { Y1: 1, Y2: 2 } } };
  const at = (code) => { st.attempts = st.attempts || {}; return (st.attempts[code] = st.attempts[code] || {}); };
  return {
    mode: 'demo', consoleBase: 'demo',
    onAuth(cb) { setTimeout(() => cb(user), 0); return () => {}; },
    async signIn() {}, async signOut() { localStorage.removeItem(KEY); st = {}; location.reload(); },
    onConnection(cb) { cb(true); return () => {}; },
    isAdmin: async () => false,
    applicant: async () => st.applicant || null,
    async apply(a) { st.applicant = { ...a, appliedAt: t() }; save(); setTimeout(() => decisionCb?.({ status: 'approved' }), 1200); },  // the demo approves itself
    watchDecision(cb) { decisionCb = cb; setTimeout(() => cb(st.applicant ? { status: 'approved' } : null), 0); return () => {}; },
    async teamEntry() {}, assignment: async () => 0, plan: async () => PLAN, block: async (b) => structuredClone(BLOCKS[b]),
    current: async () => st.current || null, async setCurrent(b) { st.current = b; save(); },
    attempts: async () => structuredClone(st.attempts || {}),
    async markStarted(code, x) { Object.assign(at(code), x, { startedAt: t() }); save(); },
    async saveAttempt(code, p) { Object.assign(at(code), p); save(); },
    async submitAttempt(code, p) { Object.assign(at(code), p, { finishedAt: t(), submittedAt: t() }); save(); },
    surveys: async () => structuredClone(st.surveys || {}),
    async submitSurvey(b, s) { st.surveys = st.surveys || {}; st.surveys[b] = { ...s, submittedAt: t() }; save(); },
    profile: async () => structuredClone(st.profile || null), async saveProfile(p) { st.profile = { ...st.profile, ...p }; save(); },
    async openChart(code) {
      await new Promise((ok) => setTimeout(ok, 600));
      const a = at(code); a.demoStart = a.demoStart || t(); save();
      return { session: `demo-${code}`, frame: 'demo-chart.html', startedAt: a.demoStart, capSeconds: 1800,
        instruction: 'This is the demo. In the study, the task appears here: the same message and request the AI agents received. Work in the chart below as you would in your own EHR, and press Finish when you are done.' };
    },
    async closeChart() { return { status: 'COMPLETED' }; },
  };
}
