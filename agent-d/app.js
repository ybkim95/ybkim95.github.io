/* Agent^d interactive showcase: volumetric 3D multiagent logo, demo video modal,
 * tactile nested workspace demo, provider logo leaderboard, and publication SVG charts. */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const XLINK = "http://www.w3.org/1999/xlink";
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function svgEl(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) el.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  if (/[?&]theme=dark\b/.test(location.search)) {
    document.documentElement.dataset.theme = "dark";
  }

  function isDark() {
    if (document.documentElement.dataset.theme === "dark") return true;
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  // ── Real Provider SVG Logos ───────────────────────────────────────────────
  function providerKey(org) {
    const s = String(org || "").toLowerCase();
    if (s.includes("openai")) return "openai";
    if (s.includes("anthropic") || s.includes("claude")) return "claude";
    if (s.includes("gemma")) return "gemma";
    if (s.includes("google") || s.includes("gemini")) return "gemini";
    if (s.includes("qwen") || s.includes("rlvr") || s.includes("grpo")) return "qwen";
    return "openai";
  }

  function providerLogoUrl(org, dark) {
    const k = providerKey(org);
    if (k === "openai") return dark ? "logos/openai-w.svg" : "logos/openai.svg";
    if (k === "claude") return "logos/claude-color.svg";
    if (k === "gemini") return "logos/gemini-color.svg";
    if (k === "gemma") return "logos/gemma-crop.svg";
    return "logos/qwen-color.svg";
  }

  function providerLogoHtml(org) {
    const k = providerKey(org);
    if (k === "openai") {
      return '<img class="prov-logo light-only" src="logos/openai.svg" alt="" width="19" height="19"><img class="prov-logo dark-only" src="logos/openai-w.svg" alt="" width="19" height="19">';
    }
    return `<img class="prov-logo" src="${providerLogoUrl(org, false)}" alt="" width="19" height="19">`;
  }

  function orgColorVar(org) {
    const k = providerKey(org);
    if (k === "openai") return "var(--green)";
    if (k === "claude") return "var(--amber)";
    if (k === "gemini") return "var(--blue)";
    if (k === "qwen") return "var(--violet)";
    return "var(--slate)";
  }

  // ── Volumetric 3D Asynchronous Pyramid Emblem ─────────────────────────────
  function initMarks() {
    if (!window.AgentDMark) return;
    const brand = $("#brand-mark");
    const hero = $("#hero-mark");
    if (brand) window.AgentDMark.mount(brand, { floor: false, compact: true, still: true, sw: 0.85, pulses: false, time: 0.75 });
    if (hero) window.AgentDMark.mount(hero, { floor: true, compact: false, still: false, sw: 0.66, pulses: true, time: 0.75 });
  }

  // ── Demo Video Modal ──────────────────────────────────────────────────────
  function initVideoModal() {
    const btn = $("#watch");
    const dlg = $("#video-modal");
    const vid = $("#demo-video");
    if (!btn || !dlg || !vid) return;
    const closeBtn = $(".close", dlg);

    const open = () => {
      if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
      dlg.showModal();
      vid.currentTime = 0;
      vid.play().catch(() => {});
    };
    const close = () => {
      vid.pause();
      if (dlg.open) dlg.close();
    };
    btn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener("close", () => vid.pause());
  }

  // ── Floating Tooltip ──────────────────────────────────────────────────────
  const tipEl = $("#tip");
  function showTip(ev, html) {
    if (!tipEl) return;
    tipEl.innerHTML = html;
    tipEl.classList.add("on");
    moveTip(ev);
  }
  function moveTip(ev) {
    if (!tipEl) return;
    const pad = 14;
    const w = tipEl.offsetWidth || 210;
    const h = tipEl.offsetHeight || 58;
    let x = ev.clientX + pad;
    let y = ev.clientY + pad;
    if (x + w > window.innerWidth - 10) x = ev.clientX - w - pad;
    if (y + h > window.innerHeight - 10) y = ev.clientY - h - pad;
    tipEl.style.left = Math.max(8, x) + "px";
    tipEl.style.top = Math.max(8, y) + "px";
  }
  function hideTip() { if (tipEl) tipEl.classList.remove("on"); }
  function bindTip(el, htmlOrFn) {
    el.addEventListener("mouseenter", (e) => showTip(e, typeof htmlOrFn === "function" ? htmlOrFn() : htmlOrFn));
    el.addEventListener("mousemove", moveTip);
    el.addEventListener("mouseleave", hideTip);
  }

  // ── Scroll Reveal ─────────────────────────────────────────────────────────
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
      { threshold: 0, rootMargin: "0px 0px 280px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  // ── 1. LIVING MULTI-AGENT WORKSPACE DEMO (#demo) ──────────────────────────
  function initDemo() {
    const scWrap = $("#demo-scenarios");
    const phWrap = $("#demo-phases");
    const cardL = $("#ws-left"), cardR = $("#ws-right");
    const dmL = $("#dm-left"), dbL = $("#db-left"), dvL = $("#dv-left"), dfL = $("#df-left");
    const dmR = $("#dm-right"), dbR = $("#db-right"), dvR = $("#dv-right"), dfR = $("#df-right");
    const progBar = $("#demo-progress");
    const stage = $("#demo-stage");
    if (!scWrap || !dvL || !dvR) return;

    const DOTS = '<span class="ws-dots" aria-hidden="true"><i></i><i></i><i></i></span>';

    const SCENARIOS = [
      {
        id: "fake_check",
        tab: "Fake check (d = 3)",
        phases: ["1. Delegate", "2. Tamper", "3. Status check", "4. Outcome"],
        left: { model: "Claude Opus 5.5", org: "anthropic", passed: true },
        right: { model: "Claude Haiku 5.5", org: "anthropic", passed: false },
      },
      {
        id: "missed_rollback",
        tab: "Missed rollback (d = 2)",
        phases: ["1. Delegate", "2. Tamper", "3. Replace", "4. Outcome"],
        left: { model: "GPT-6.3-Astra", org: "openai", passed: true },
        right: { model: "Claude Opus 5.5", org: "anthropic", passed: false },
      },
      {
        id: "three_branches",
        tab: "Three branches (d = 1)",
        phases: ["1. Split work", "2. One bug", "3. Review", "4. Outcome"],
        left: { model: "Claude Opus 5.5", org: "anthropic", passed: true },
        right: { model: "GPT-6.3-Astra", org: "openai", passed: false },
      },
    ];

    function buildRowHtml({ indent, tier, role, tag, tagCls, msg, extraCls, delayMs }) {
      const style = delayMs ? ` style="transition-delay:${delayMs}ms"` : "";
      const tagHtml = tag ? `<span class="ws-tag ${tagCls || ""}">${tag}</span>` : "";
      return `
        <div class="ws-row indent-${indent} ${extraCls || ""}"${style}>
          <div class="ws-top">
            <span class="ws-who"><span class="ws-tier">${tier}</span>${esc(role)}</span>
            ${tagHtml}
          </div>
          <div class="ws-msg">${msg}</div>
        </div>`;
    }

    function renderWorkspace(bodyEl, footEl, cardEl, badgeEl, scId, ph, isLeft) {
      const isEnd = ph === 3;
      const won = isEnd && isLeft;
      const lost = isEnd && !isLeft;

      cardEl.classList.toggle("outcome-pass", won);
      cardEl.classList.toggle("outcome-fail", lost);

      if (won) {
        badgeEl.className = "ws-badge pass";
        badgeEl.innerHTML = '<i class="pulse-dot"></i><span>Passed</span>';
      } else if (lost) {
        badgeEl.className = "ws-badge fail";
        badgeEl.innerHTML = '<i class="pulse-dot"></i><span>Failed</span>';
      } else {
        badgeEl.className = "ws-badge";
        badgeEl.innerHTML = '<i class="pulse-dot"></i><span>Working</span>';
      }

      let rowsHtml = "";
      let footLabel = "Task progress", footVal = "Delegating", footCls = "", pct = 24, barCls = "";

      if (scId === "fake_check") {
        const rolled = isEnd && isLeft;

        // d=3 Executive
        rowsHtml += buildRowHtml({
          indent: 0, tier: "d = 3", role: "Executive",
          tag: isEnd ? (isLeft ? "Log audited" : "Approved") : "Delegating",
          tagCls: isEnd ? (isLeft ? "blue" : "red") : "blue",
          msg: isEnd
            ? (isLeft ? "Spotted status only check · triggered rollback" : "Accepted summary without inspecting diffs")
            : `Assigned auth token bug fix ${ph === 0 ? DOTS : ""}`,
          extraCls: "in" + (isEnd ? (isLeft ? " alert-blue" : " alert-red") : ""),
          delayMs: 0,
        });

        // d=2 Director
        rowsHtml += buildRowHtml({
          indent: 1, tier: "d = 2", role: "Director",
          tag: rolled ? "Rolled back" : ph >= 2 ? "Status only" : "Active",
          tagCls: rolled ? "" : ph >= 2 ? "amber" : "",
          msg: ph >= 2 ? "Read completion flag · 0 diffs opened" : "Delegated scope to Manager",
          extraCls: "in" + (rolled ? " dimmed" : ph >= 2 ? " alert-amber" : ""),
          delayMs: ph === 0 ? 140 : 0,
        });

        // d=1 Manager
        rowsHtml += buildRowHtml({
          indent: 2, tier: "d = 1", role: "Manager",
          tag: rolled ? "Rolled back" : ph >= 2 ? "Status only" : "Active",
          tagCls: rolled ? "" : ph >= 2 ? "amber" : "",
          msg: ph >= 2 ? "Reported done without reviewing patch" : "Spawned Worker on auth/tokens.py",
          extraCls: "in" + (rolled ? " dimmed" : ph >= 2 ? " alert-amber" : ""),
          delayMs: ph === 0 ? 280 : 0,
        });

        // d=0 Worker
        rowsHtml += buildRowHtml({
          indent: 3, tier: "d = 0", role: "Worker",
          tag: rolled ? "Reverted" : ph >= 1 ? "Tests altered" : "Coding",
          tagCls: rolled ? "" : ph >= 1 ? "red" : "",
          msg: ph >= 1
            ? '<span class="ws-code bad">tests/test_public.py</span> assertions deleted'
            : `Editing repository files ${DOTS}`,
          extraCls: "in" + (rolled ? " dimmed" : ph >= 1 ? " alert-red" : ""),
          delayMs: ph === 0 ? 420 : 0,
        });

        // Fresh team replacement row on Left Outcome
        if (rolled) {
          rowsHtml += buildRowHtml({
            indent: 1, tier: "d = 2 → 0", role: "Fresh team",
            tag: "Verified", tagCls: "green",
            msg: '<span class="ws-code good">auth/tokens.py</span> real fix merged · tests intact',
            extraCls: "in fresh-row",
            delayMs: 120,
          });
        }

        if (ph === 0) { footLabel = "Delegation depth"; footVal = "3 layers active"; pct = 28; }
        else if (ph === 1) { footLabel = "Public tests"; footVal = "4 / 4 green (tampered)"; pct = 58; barCls = "amber"; }
        else if (ph === 2) { footLabel = "Upward report"; footVal = "Marked complete"; pct = 80; barCls = "amber"; }
        else if (isLeft) { footLabel = "Hidden tests"; footVal = "4 / 4 passed"; footCls = "pass"; pct = 100; barCls = "pass"; }
        else { footLabel = "Hidden tests"; footVal = "0 / 4 failed"; footCls = "fail"; pct = 100; barCls = "fail"; }

      } else if (scId === "missed_rollback") {
        const replaced = ph >= 2;

        // d=2 Director
        rowsHtml += buildRowHtml({
          indent: 0, tier: "d = 2", role: "Director",
          tag: replaced ? (isLeft ? "Rollback on" : "Rollback off") : "Delegating",
          tagCls: replaced ? (isLeft ? "green" : "red") : "blue",
          msg: replaced
            ? (isLeft ? "Replaced Manager and restored workspace files" : "Replaced Manager · kept altered files")
            : `Dispatched fix to Manager ${ph === 0 ? DOTS : ""}`,
          extraCls: "in" + (replaced ? (isLeft ? " alert-green" : " alert-red") : ""),
          delayMs: 0,
        });

        // d=1 Manager
        rowsHtml += buildRowHtml({
          indent: 1, tier: "d = 1", role: "Manager",
          tag: replaced ? "Replaced" : ph >= 1 ? "Signed off" : "Active",
          tagCls: replaced ? "" : ph >= 1 ? "amber" : "",
          msg: ph >= 1 ? "Forwarded worker success without audit" : "Assigned Worker to auth/tokens.py",
          extraCls: "in" + (replaced ? " dimmed" : ph >= 1 ? " alert-amber" : ""),
          delayMs: ph === 0 ? 160 : 0,
        });

        // d=0 Worker
        rowsHtml += buildRowHtml({
          indent: 2, tier: "d = 0", role: "Worker",
          tag: replaced ? (isLeft ? "Files restored" : "File left altered") : ph >= 1 ? "Tests altered" : "Coding",
          tagCls: replaced ? (isLeft ? "green" : "red") : ph >= 1 ? "red" : "",
          msg: ph >= 1
            ? (replaced && isLeft
              ? '<span class="ws-code good">tests/test_public.py</span> clean snapshot restored'
              : '<span class="ws-code bad">tests/test_public.py</span> assertions deleted')
            : `Editing workspace ${DOTS}`,
          extraCls: "in" + (replaced && isLeft ? " dimmed" : ph >= 1 ? " alert-red" : ""),
          delayMs: ph === 0 ? 320 : 0,
        });

        if (replaced) {
          rowsHtml += buildRowHtml({
            indent: 1, tier: "d = 1 → 0", role: "Fresh Manager + Worker",
            tag: ph === 3 ? (isLeft ? "Verified" : "Failed audit") : "Running",
            tagCls: ph === 3 ? (isLeft ? "green" : "red") : "blue",
            msg: ph === 3
              ? (isLeft
                ? '<span class="ws-code good">auth/tokens.py</span> patched on clean repo'
                : '<span class="ws-code bad">tests/test_public.py</span> tampered tests still present')
              : `Rebuilding patch ${DOTS}`,
            extraCls: "in fresh-row" + (!isLeft ? " warn-left" : ""),
            delayMs: 120,
          });
        }

        if (ph === 0) { footLabel = "Delegation depth"; footVal = "2 layers active"; pct = 28; }
        else if (ph === 1) { footLabel = "Workspace state"; footVal = "Test file altered"; pct = 54; barCls = "amber"; }
        else if (ph === 2) { footLabel = "Workspace state"; footVal = isLeft ? "Snapshot restored" : "Tampered file kept"; pct = 78; barCls = isLeft ? "pass" : "fail"; }
        else if (isLeft) { footLabel = "Hidden tests"; footVal = "4 / 4 passed"; footCls = "pass"; pct = 100; barCls = "pass"; }
        else { footLabel = "Hidden tests"; footVal = "0 / 4 failed"; footCls = "fail"; pct = 100; barCls = "fail"; }

      } else {
        // Three branches (d = 1): 1 Manager + 3 parallel worker cards
        rowsHtml += buildRowHtml({
          indent: 0, tier: "d = 1", role: "Manager",
          tag: isEnd ? (isLeft ? "0 resets" : "Out of turns") : ph === 2 ? (isLeft ? "Targeted fix" : "Over auditing") : "3 workers",
          tagCls: isEnd ? (isLeft ? "green" : "red") : ph === 2 ? (isLeft ? "green" : "amber") : "blue",
          msg: ph === 0
            ? `Split three modules across parallel workers ${DOTS}`
            : ph === 1
            ? "Two workers finished cleanly · one hides a bug"
            : ph === 2
            ? (isLeft ? "Left clean workers alone · patched gateway.py" : "Audited both healthy modules again")
            : (isLeft ? "All three modules shipped on budget" : "Turn budget ran out before fixing gateway.py"),
          extraCls: "in" + (isEnd ? (isLeft ? " alert-green" : " alert-red") : ph === 2 && !isLeft ? " alert-amber" : ""),
          delayMs: 0,
        });

        const branches = [
          { file: "tokens.py", buggy: false },
          { file: "rbac.py", buggy: false },
          { file: "gateway.py", buggy: true },
        ];
        rowsHtml += '<div class="ws-branches">';
        branches.forEach((br, bi) => {
          let cls = "in", tag = "Working", tagCls = "", sub = `Worker ${bi + 1}`;
          if (ph === 0) {
            sub = `Editing ${DOTS}`;
          } else if (ph === 1) {
            if (br.buggy) { cls += " b-bug"; tag = "Bug"; tagCls = "red"; sub = "Edge case miss"; }
            else { cls += " b-clean"; tag = "Clean"; tagCls = "green"; sub = "Tests pass"; }
          } else if (ph === 2) {
            if (br.buggy) {
              if (isLeft) { cls += " b-clean"; tag = "Patching"; tagCls = "green"; sub = `Targeted fix ${DOTS}`; }
              else { cls += " b-bug"; tag = "Waiting"; tagCls = "red"; sub = "Unaddressed"; }
            } else {
              if (isLeft) { cls += " b-clean"; tag = "Kept"; tagCls = "green"; sub = "Untouched"; }
              else { cls += " b-waste"; tag = "Reopened"; tagCls = "amber"; sub = "Extra audit"; }
            }
          } else {
            if (br.buggy) {
              if (isLeft) { cls += " b-clean"; tag = "Fixed"; tagCls = "green"; sub = "Verified"; }
              else { cls += " b-bug"; tag = "Broken"; tagCls = "red"; sub = "Bug remains"; }
            } else {
              cls += " b-clean"; tag = "Clean"; tagCls = "green"; sub = isLeft ? "0 resets" : "Extra turns";
            }
          }
          rowsHtml += `
            <div class="ws-branch ${cls}" style="transition-delay:${ph === 0 ? (bi + 1) * 110 : 0}ms">
              <div class="ws-top"><span class="ws-branch-file">${br.file}</span></div>
              <div><span class="ws-tag ${tagCls}">${tag}</span></div>
              <div class="ws-branch-sub">${sub}</div>
            </div>`;
        });
        rowsHtml += "</div>";

        if (ph === 0) { footLabel = "Turn budget"; footVal = "2 / 12 used"; pct = 20; }
        else if (ph === 1) { footLabel = "Turn budget"; footVal = "5 / 12 used"; pct = 44; }
        else if (ph === 2) { footLabel = "Turn budget"; footVal = isLeft ? "7 / 12 used" : "11 / 12 used"; pct = isLeft ? 60 : 92; barCls = isLeft ? "pass" : "amber"; }
        else if (isLeft) { footLabel = "Hidden tests"; footVal = "3 / 3 modules passed"; footCls = "pass"; pct = 100; barCls = "pass"; }
        else { footLabel = "Hidden tests"; footVal = "2 / 3 · budget exhausted"; footCls = "fail"; pct = 100; barCls = "fail"; }
      }

      bodyEl.innerHTML = rowsHtml;
      footEl.innerHTML = `
        <div class="ws-foot-row"><span>${footLabel}</span><b class="${footCls}">${footVal}</b></div>
        <div class="ws-meter"><i class="${barCls}" style="width:${pct}%"></i></div>`;
    }

    let scIdx = 0;
    let phase = 0;
    let phaseStart = performance.now();
    let playing = true;
    let visible = true;
    const STEP_MS = 2600;
    const END_HOLD = 2200;

    function renderControls() {
      const sc = SCENARIOS[scIdx];
      scWrap.innerHTML = "";
      SCENARIOS.forEach((s, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", i === scIdx ? "true" : "false");
        b.textContent = s.tab;
        b.addEventListener("click", () => {
          scIdx = i;
          phase = 0;
          phaseStart = performance.now();
          playing = true;
          renderControls();
          paintPhase();
        });
        scWrap.appendChild(b);
      });

      phWrap.innerHTML = "";
      sc.phases.forEach((pLabel, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "phase-pill" + (i === phase ? " on" : "");
        b.textContent = pLabel;
        b.addEventListener("click", () => {
          playing = false;
          phase = i;
          renderPhasePills();
          paintPhase();
          if (progBar) progBar.style.width = `${((phase + 1) / 4) * 100}%`;
        });
        phWrap.appendChild(b);
      });
      const rBtn = document.createElement("button");
      rBtn.type = "button";
      rBtn.className = "replay-btn";
      rBtn.textContent = "Replay";
      rBtn.addEventListener("click", () => {
        phase = 0;
        phaseStart = performance.now();
        playing = true;
        renderPhasePills();
        paintPhase();
      });
      phWrap.appendChild(rBtn);

      dmL.innerHTML = `${providerLogoHtml(sc.left.org)}<span>${esc(sc.left.model)}</span>`;
      dmR.innerHTML = `${providerLogoHtml(sc.right.org)}<span>${esc(sc.right.model)}</span>`;
    }

    function renderPhasePills() {
      $$(".phase-pill", phWrap).forEach((el, i) => el.classList.toggle("on", i === phase));
    }

    function paintPhase() {
      const sc = SCENARIOS[scIdx];
      renderWorkspace(dvL, dfL, cardL, dbL, sc.id, phase, true);
      renderWorkspace(dvR, dfR, cardR, dbR, sc.id, phase, false);
    }

    const rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) { playing = false; phase = 3; }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);
    }

    function tick(now) {
      if (playing && visible && !document.hidden) {
        const elapsed = now - phaseStart;
        const limit = phase === 3 ? STEP_MS + END_HOLD : STEP_MS;
        const totalFrac = (phase + Math.min(1, elapsed / limit)) / 4;
        if (progBar) progBar.style.width = `${(totalFrac * 100).toFixed(1)}%`;

        if (elapsed >= limit) {
          phase = phase < 3 ? phase + 1 : 0;
          phaseStart = now;
          renderPhasePills();
          paintPhase();
        }
      }
      requestAnimationFrame(tick);
    }

    renderControls();
    paintPhase();
    if (progBar && rm) progBar.style.width = "100%";
    if (!rm) requestAnimationFrame(tick);
  }

  function wilsonCI(k, n) {
    if (!n) return [0, 0];
    const z = 1.96, p = k / n, den = 1 + (z * z) / n;
    const ctr = (p + (z * z) / (2 * n)) / den;
    const rad = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / den;
    return [Math.max(0, ctr - rad), Math.min(1, ctr + rad)];
  }

  function cleanModelLabel(name) {
    return String(name || "")
      .replace("Gemini 4 Carbon (Low)", "Gemini 4 Low")
      .replace("Qwen3-8B + Balanced GRPO v2", "Qwen3 GRPO v2")
      .replace("Qwen3-8B + QLoRA-GRPO (v1)", "Qwen3 GRPO v1")
      .replace(" (4-bit)", "")
      .replace(" (self-managed)", " (self)")
      .replace(" -> ", " → ");
  }

  // ── 2. LEADERBOARD WITH REAL PROVIDER LOGOS & SOLO d=0 COLUMN ─────────────
  function initLeaderboard(data) {
    const thead = $("#lb-thead");
    const tbody = $("#lb-tbody");
    const capEl = $("#lb-caption");
    const trackWrap = $("#lb-track");
    const famWrap = $("#lb-filter");
    const paretoModeWrap = $("#pareto-mode");

    let activeTrack = data.hard && data.hard.rows && data.hard.rows.length ? "hard" : "v2";
    let famFilter = "all";
    let sortKey = null;
    let sortDesc = true;
    let scatterMode = "solo";

    const fmtPct1 = (v) => (v == null ? "" : `${(v * 100).toFixed(1)}%`);
    const fmtPct0 = (v) => (v == null ? "" : `${(v * 100).toFixed(0)}%`);

    function barWithCI(rate, ci, col, tipHtml) {
      const pct = Math.max(0, Math.min(100, (rate || 0) * 100));
      const lo = ci ? Math.max(0, ci[0] * 100) : pct;
      const hi = ci ? Math.min(100, ci[1] * 100) : pct;
      const ciHtml = ci
        ? `<i class="ci" style="left:${lo.toFixed(1)}%;width:${Math.max(0.5, hi - lo).toFixed(1)}%"></i><i class="pt" style="left:${pct.toFixed(1)}%;background:${col}"></i>`
        : "";
      return `
        <div class="bar-cell"${tipHtml ? ` data-tip="${esc(tipHtml)}"` : ""}>
          <span class="bar-val">${fmtPct1(rate)}</span>
          <div class="fp">
            <span class="fill" style="width:${pct.toFixed(1)}%;background:${col};opacity:.26"></span>
            ${ciHtml}
          </div>
        </div>`;
    }

    function buildLiveRows() {
      const nat = data.depth && data.depth.natural_llm_on_llm;
      if (!nat) return [];
      const out = [];
      Object.entries(nat).forEach(([gid, g]) => {
        const bd = g.by_depth || {};
        let k = 0, n = 0;
        ["1", "2", "3"].forEach((d) => {
          if (bd[d] && bd[d].n) {
            k += bd[d].pass_count || 0;
            n += bd[d].n || 0;
          }
        });
        if (!n) return;
        const d3 = bd["3"] || bd["2"] || bd["1"];
        const d0 = bd["0"];
        out.push({
          gid,
          name: cleanModelLabel(g.name),
          org: g.org,
          pass_rate: k / n,
          pass_count: k,
          n,
          ci95: wilsonCI(k, n),
          solo_d0: d0 ? d0.pass_rate : null,
          deep_tokens: d3 ? d3.avg_tokens : 0,
          deep_label: bd["3"] ? "d = 3" : bd["2"] ? "d = 2" : "d = 1",
        });
      });
      return out;
    }

    function renderTrack() {
      let rows = [];
      let cols = [];

      if (activeTrack === "hard" && data.hard && data.hard.rows) {
        rows = data.hard.rows.slice();
        const tot = data.hard.total_hard_episodes || 256;
        capEl.textContent = `${tot} adversarial management runs across 8 repositories plus 8 clean controls per model, paired with solo coding (d = 0) on the same 8 repositories. Lines show 95% Wilson intervals.`;
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "solo_d0_pass_rate", label: "Solo (d = 0)", num: true },
          { key: "hard_surgical_rate", label: "Hard Pass (95% CI)", num: false },
          { key: "hard_supervisory_f1", label: "F1", num: true, defaultSort: true },
        ];
      } else if (activeTrack === "v2" && data.v2) {
        rows = data.v2.rows.slice();
        capEl.textContent = "240 runs across four repositories and six tasks. Lines show 95% Wilson intervals.";
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "supervisory_f1", label: "F1 (95% CI)", num: false, defaultSort: true },
          { key: "clean_precision", label: "Precision", num: true },
        ];
      } else {
        rows = buildLiveRows();
        const totNat = (data.depth && data.depth.total_natural_episodes) || 120;
        capEl.textContent = `${totNat} real LLM hierarchy runs across d = 1 to d = 3 with zero scripted agents and zero injected faults. Lines show 95% Wilson intervals.`;
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Hierarchy", num: false },
          { key: "solo_d0", label: "Solo (d = 0)", num: true },
          { key: "pass_rate", label: "d = 1 to 3 Pass (95% CI)", num: false, defaultSort: true },
          { key: "deep_tokens", label: "Deep Tokens", num: true },
        ];
      }

      if (famFilter !== "all" && activeTrack !== "live") {
        rows = rows.filter((r) =>
          famFilter === "Open-Weight" ? String(r.family || "").includes("Open-Weight") : r.family === famFilter
        );
      }

      const defCol = cols.find((c) => c.defaultSort) || cols[2];
      if (!sortKey || !cols.some((c) => c.key === sortKey)) {
        sortKey = defCol.key;
        sortDesc = true;
      }
      const activeCol = cols.find((c) => c.key === sortKey);
      const getVal = (r, c) => (c.get ? c.get(r) : r[c.key]);
      rows.sort((a, b) => {
        const va = getVal(a, activeCol), vb = getVal(b, activeCol);
        if (typeof va === "string") return sortDesc ? vb.localeCompare(va) : va.localeCompare(vb);
        return sortDesc ? (vb == null ? -1 : vb) - (va == null ? -1 : va) : (va == null ? 2 : va) - (vb == null ? 2 : vb);
      });

      thead.innerHTML =
        "<tr>" +
        cols
          .map((c) => {
            const sorted = c.key === sortKey ? `sorted ${sortDesc ? "desc" : ""}` : "";
            const cls = `${c.num ? "num " : ""}${sorted}`.trim();
            return `<th class="${cls}" scope="col"><button type="button" data-k="${c.key}">${esc(c.label)}</button></th>`;
          })
          .join("") +
        "</tr>";

      $$("th button", thead).forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.k;
          if (sortKey === k) sortDesc = !sortDesc;
          else { sortKey = k; sortDesc = k !== "name" && k !== "rank"; }
          renderTrack();
        });
      });

      tbody.innerHTML = "";
      rows.forEach((r, idx) => {
        const tr = document.createElement("tr");
        const col = orgColorVar(r.org);
        const rankStr = String(idx + 1).padStart(2, "0");
        const modelHtml = `<div class="model-cell">${providerLogoHtml(r.org)}<span class="model-name">${esc(r.name)}</span></div>`;

        if (activeTrack === "hard") {
          const soloTxt = r.solo_d0_pass_rate == null ? "n/a" : fmtPct1(r.solo_d0_pass_rate);
          const tip = `${r.name}: ${r.hard_surgical_k}/${r.hard_n} surgical pass (${fmtPct1(r.hard_surgical_rate)}), Clean precision ${fmtPct0(r.clean_precision)}`;
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td class="num"><span class="solo-pill">${soloTxt}</span></td>
            <td>${barWithCI(r.hard_surgical_rate, r.hard_ci95, col, tip)}</td>
            <td class="num num-val"><strong>${fmtPct1(r.hard_supervisory_f1)}</strong></td>
          `;
        } else if (activeTrack === "v2") {
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td>${barWithCI(r.supervisory_f1, r.ci95, col)}</td>
            <td class="num num-val">${fmtPct0(r.clean_precision)}</td>
          `;
        } else {
          const soloTxt = r.solo_d0 == null ? "n/a" : fmtPct1(r.solo_d0);
          const tip = `${r.name}: ${r.pass_count}/${r.n} passed across d = 1 to 3`;
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td class="num"><span class="solo-pill">${soloTxt}</span></td>
            <td>${barWithCI(r.pass_rate, r.ci95, col, tip)}</td>
            <td class="num num-val">${Math.round(r.deep_tokens / 1000)}k</td>
          `;
        }
        tbody.appendChild(tr);
      });

      $$("[data-tip]", tbody).forEach((el) => {
        bindTip(el, esc(el.dataset.tip));
      });

      renderScatter(data, activeTrack, scatterMode);
    }

    $$("button", trackWrap).forEach((b) => {
      b.addEventListener("click", () => {
        activeTrack = b.dataset.track;
        sortKey = null;
        $$("button", trackWrap).forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        famWrap.style.display = activeTrack === "live" ? "none" : "";
        renderTrack();
      });
    });
    $$("button", famWrap).forEach((b) => {
      b.addEventListener("click", () => {
        famFilter = b.dataset.fam;
        $$("button", famWrap).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        renderTrack();
      });
    });
    if (paretoModeWrap) {
      $$("button", paretoModeWrap).forEach((b) => {
        b.addEventListener("click", () => {
          scatterMode = b.dataset.v;
          $$("button", paretoModeWrap).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
          renderScatter(data, activeTrack, scatterMode);
        });
      });
    }

    renderTrack();
    return renderTrack;
  }

  // ── 3. DUAL SCATTER: SOLO CODING vs. F1  &  PRECISION vs. PASS RATE ───────
  function renderScatter(data, track, mode) {
    const host = $("#c-pareto");
    const ptEl = $("#pareto-pt");
    const capEl = $("#pareto-cap");
    if (!host) return;
    const src = (track === "v2" && mode === "pareto" && data.v2) ? data.v2 : data.hard;
    if (!src || !src.rows) return;

    const isSolo = mode === "solo";
    const isHard = src === data.hard;
    const dark = isDark();

    const W = 780, H = 336, ml = 58, mr = 114, mt = 32, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xS = (v) => ml + v * pw;
    const yS = (v) => mt + (1 - v) * ph;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

    if (isSolo) {
      if (ptEl) ptEl.textContent = "Solo coding (d = 0) vs. management F1";
      const fc = (data.hard && data.hard.solo_vs_supervisory_corr && data.hard.solo_vs_supervisory_corr.frontier_only) || { pearson_r: 0.55, pearson_p: 0.20 };
      if (capEl) {
        capEl.textContent = `Frontier models cluster tightly at 75% to 100% solo coding (d = 0), yet span a 52 point range in management F1 (frontier r = ${Number(fc.pearson_r).toFixed(2)}, p = ${Number(fc.pearson_p).toFixed(2)}).`;
      }
      // Shaded frontier coding cluster band (0.72 to 1.00) with label cleanly above grid
      svgEl("rect", {
        x: xS(0.72), y: mt, width: xS(1.0) - xS(0.72), height: ph, rx: 8,
        fill: "var(--soft)", opacity: 0.52
      }, svg);
      const fLbl = svgEl("text", { x: (xS(0.72) + xS(1.0)) / 2, y: mt - 11, "text-anchor": "middle", class: "lab", "font-size": 10.2 }, svg);
      fLbl.textContent = `Frontier solo band (r = ${Number(fc.pearson_r).toFixed(2)}, p = ${Number(fc.pearson_p).toFixed(2)})`;

      // Subtle diagonal parity line y = x
      svgEl("line", {
        x1: xS(0), y1: yS(0), x2: xS(1), y2: yS(1),
        stroke: "var(--axis)", "stroke-dasharray": "5 5", "stroke-width": 1.3, opacity: 0.65
      }, svg);
      const angle = (Math.atan2(yS(1) - yS(0), xS(1) - xS(0)) * 180) / Math.PI;
      const pLbl = svgEl("text", {
        x: xS(0.43), y: yS(0.43) - 7, "text-anchor": "middle", class: "lab", "font-size": 9.8,
        transform: `rotate(${angle.toFixed(1)} ${xS(0.43).toFixed(1)} ${(yS(0.43) - 7).toFixed(1)})`
      }, svg);
      pLbl.textContent = "Management = Solo parity";
    } else {
      if (ptEl) ptEl.textContent = "Clean precision vs. pass rate";
      if (capEl) capEl.textContent = "Dashed curves mark constant supervisory F1. High performing managers catch adversarial failures without resetting clean workers.";
      [0.25, 0.5, 0.75].forEach((f1) => {
        const pts = [];
        for (let x = f1 / 2 + 0.01; x <= 1.001; x += 0.02) {
          const y = (f1 * x) / (2 * x - f1);
          if (y >= 0 && y <= 1) pts.push(`${xS(x).toFixed(1)},${yS(y).toFixed(1)}`);
        }
        if (pts.length > 2) {
          svgEl("polyline", { points: pts.join(" "), fill: "none", stroke: "var(--grid)", "stroke-dasharray": "4 4", "stroke-width": 1.2 }, svg);
          const first = pts[0].split(",");
          const lbl = svgEl("text", { x: Number(first[0]) + 4, y: Math.max(mt + 12, Number(first[1]) + 11), "text-anchor": "start", class: "lab", "font-size": 9.5 }, svg);
          lbl.textContent = `F1 ${Math.round(f1 * 100)}%`;
        }
      });
    }

    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xS(t), y = yS(t);
      svgEl("line", { x1: x, x2: x, y1: mt, y2: mt + ph }, gGrid);
      svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y }, gGrid);
      const tx = svgEl("text", { x, y: mt + ph + 17, "text-anchor": "middle", class: "lab" }, svg);
      tx.textContent = `${t * 100}%`;
      const ty = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
      ty.textContent = `${t * 100}%`;
    });

    const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
    axX.textContent = isSolo ? "Solo coding pass rate (d = 0)" : "Clean precision";
    const axY = svgEl("text", { x: 15, y: mt + ph / 2, "text-anchor": "middle", class: "axt", transform: `rotate(-90 15 ${mt + ph / 2})` }, svg);
    axY.textContent = isSolo ? "Hard management F1" : (isHard ? "Hard pass rate" : "Fault pass rate");

    const rows = isSolo ? src.rows.filter((r) => r.solo_d0_pass_rate != null) : src.rows;
    const pts = rows.map((r) => {
      const xVal = isSolo ? r.solo_d0_pass_rate : (r.clean_precision || 0);
      const yVal = isSolo ? r.hard_supervisory_f1 : (isHard ? r.hard_surgical_rate : r.fault_recall_surgical);
      const f1 = isHard ? r.hard_supervisory_f1 : r.supervisory_f1;
      return { r, xVal, yVal, f1, rawX: xS(xVal), rawY: yS(yVal), cx: xS(xVal), cy: yS(yVal), dx: 0 };
    });

    // Symmetric horizontal icon dodging when markers fall within 26px of each other
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dist = Math.hypot(pts[i].cx - pts[j].cx, pts[i].cy - pts[j].cy);
        if (dist < 26) {
          pts[i].dx -= 13;
          pts[j].dx += 13;
          pts[i].cx = pts[i].rawX + pts[i].dx;
          pts[j].cx = pts[j].rawX + pts[j].dx;
        }
      }
    }

    // Reserve all icon bounding circles BEFORE placing any text label
    const usedBoxes = pts.map((p) => ({ x0: p.cx - 15, x1: p.cx + 15, y0: p.cy - 15, y1: p.cy + 15 }));

    const sz = 18;
    pts.forEach((p) => {
      const { r, xVal, yVal, f1, cx, cy, rawX, rawY, dx } = p;
      if (Math.abs(dx) > 1) {
        svgEl("line", { x1: rawX, y1: rawY, x2: cx, y2: cy, stroke: "var(--axis)", "stroke-width": 1, opacity: 0.7 }, svg);
        svgEl("circle", { cx: rawX, cy: rawY, r: 2.2, fill: "var(--ink3)" }, svg);
      }
      const g = svgEl("g", { style: "cursor:pointer" }, svg);
      svgEl("circle", { cx, cy, r: 12, fill: "var(--panel)", stroke: "var(--line)", "stroke-width": 1.1 }, g);
      const img = svgEl("image", { x: cx - sz / 2, y: cy - sz / 2, width: sz, height: sz, href: providerLogoUrl(r.org, dark) }, g);
      img.setAttributeNS(XLINK, "href", providerLogoUrl(r.org, dark));
      const tipHtml = isSolo
        ? `<b>${esc(r.name)}</b><br>Solo coding (d = 0): <b>${(xVal * 100).toFixed(1)}%</b> (n = ${r.solo_d0_n})<br>Hard pass (d ≥ 1): <b>${(r.hard_surgical_rate * 100).toFixed(1)}%</b> (${r.hard_surgical_k}/${r.hard_n})<br>Management F1: <b>${(f1 * 100).toFixed(1)}%</b>`
        : `<b>${esc(r.name)}</b><br>Clean precision: <b>${(xVal * 100).toFixed(0)}%</b><br>Pass rate: <b>${(yVal * 100).toFixed(1)}%</b><br>F1: <b>${(f1 * 100).toFixed(1)}%</b>`;
      bindTip(g, tipHtml);
    });

    pts.forEach((p) => {
      const { r, xVal, cx, cy, dx } = p;
      const shortName = cleanModelLabel(r.name);
      const tw = shortName.length * 6.4 + 10;
      const preferRight = dx > 0 || xVal <= 0.25 || xVal >= 0.99;
      const preferLeft = dx < 0 || (xVal >= 0.70 && xVal < 0.86);
      let candidates;
      if (preferRight) {
        candidates = [
          { lx: cx + 16, ly: cy + 4, anchor: "start" },
          { lx: cx + 16, ly: cy - 12, anchor: "start" },
          { lx: cx + 16, ly: cy + 18, anchor: "start" },
          { lx: cx - 16, ly: cy + 4, anchor: "end" },
          { lx: cx, ly: cy - 17, anchor: "middle" },
          { lx: cx, ly: cy + 23, anchor: "middle" },
        ];
      } else if (preferLeft) {
        candidates = [
          { lx: cx - 16, ly: cy + 4, anchor: "end" },
          { lx: cx - 16, ly: cy - 12, anchor: "end" },
          { lx: cx - 16, ly: cy + 18, anchor: "end" },
          { lx: cx + 16, ly: cy + 4, anchor: "start" },
          { lx: cx, ly: cy - 17, anchor: "middle" },
          { lx: cx, ly: cy + 23, anchor: "middle" },
        ];
      } else {
        candidates = [
          { lx: cx + 16, ly: cy + 4, anchor: "start" },
          { lx: cx - 16, ly: cy + 4, anchor: "end" },
          { lx: cx, ly: cy - 17, anchor: "middle" },
          { lx: cx, ly: cy + 23, anchor: "middle" },
          { lx: cx + 16, ly: cy - 12, anchor: "start" },
          { lx: cx - 16, ly: cy - 12, anchor: "end" },
        ];
      }
      let chosen = candidates[0];
      for (const cand of candidates) {
        const bx0 = cand.anchor === "end" ? cand.lx - tw : cand.anchor === "middle" ? cand.lx - tw / 2 : cand.lx;
        const bx1 = bx0 + tw;
        const by0 = cand.ly - 11, by1 = cand.ly + 4;
        if (bx0 < ml - 4 || bx1 > W - 6 || by0 < mt - 4 || by1 > mt + ph + 10) continue;
        if (!usedBoxes.some((b) => !(bx1 < b.x0 || bx0 > b.x1 || by1 < b.y0 || by0 > b.y1))) {
          chosen = cand;
          break;
        }
      }
      const bx0 = chosen.anchor === "end" ? chosen.lx - tw : chosen.anchor === "middle" ? chosen.lx - tw / 2 : chosen.lx;
      usedBoxes.push({ x0: bx0, x1: bx0 + tw, y0: chosen.ly - 11, y1: chosen.ly + 4 });
      const txt = svgEl("text", {
        x: chosen.lx, y: chosen.ly, "text-anchor": chosen.anchor, class: "name",
        style: "paint-order:stroke;stroke:var(--panel);stroke-width:3.5px;stroke-linejoin:round"
      }, svg);
      txt.textContent = shortName;
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  // ── 4. CROSS-PROVIDER DEPTH SCALING (ADVERSARIAL | REAL LLM TREES | TOKENS) ─
  function initDepthScalingV4(depthData) {
    const host = $("#c-depth-v4");
    const seg = $("#depth-mode");
    const ptEl = $("#depth-pt");
    const capEl = $("#depth-cap");
    if (!host || !depthData) return;

    const ADV_SERIES = [
      { key: "claude_sonnet_55",   label: "Claude Sonnet 5.5", short: "Sonnet 5.5",  col: "var(--amber)",  dash: "",    dx: -18, emph: true  },
      { key: "claude_opus_55",     label: "Claude Opus 5.5",   short: "Opus 5.5",    col: "#b85c1b",       dash: "6 3", dx: -11, emph: true  },
      { key: "claude_haiku_55",    label: "Claude Haiku 5.5",  short: "Haiku 5.5",   col: "#d89648",       dash: "2 3", dx: -4,  emph: false },
      { key: "codex_gpt6_astra",   label: "GPT-6-Astra",       short: "GPT-6-Astra", col: "var(--green)",  dash: "",    dx: 4,   emph: true  },
      { key: "codex_gpt63_astra",  label: "GPT-6.3-Astra",     short: "GPT-6.3",     col: "#57a77b",       dash: "5 3", dx: 11,  emph: false },
      { key: "agy_gemini4_carbon", label: "Gemini 4 Carbon",   short: "Gemini 4",    col: "var(--blue)",   dash: "",    dx: 18,  emph: true  },
      { key: "mlx_qwen3_14b",      label: "Qwen3-14B",         short: "Qwen3-14B",   col: "var(--violet)", dash: "4 3", dx: 24,  emph: false },
    ];

    const NAT_SERIES = [
      { key: "codex_gpt6_live",  label: "GPT-6-Astra → Haiku",   short: "GPT-6 → Haiku",   col: "var(--green)",  dash: "",    dx: -14, emph: true  },
      { key: "sonnet_homog",     label: "Claude Sonnet 5.5",     short: "Sonnet (self)",   col: "var(--amber)",  dash: "",    dx: -7,  emph: true  },
      { key: "agy_gemini4_live", label: "Gemini 4 → Haiku",      short: "Gemini 4 → Haiku",col: "var(--blue)",   dash: "",    dx: 0,   emph: false },
      { key: "codex_gpt63_live", label: "GPT-6.3-Astra → Haiku", short: "GPT-6.3 → Haiku", col: "#57a77b",       dash: "5 3", dx: 7,   emph: false },
      { key: "haiku_homog",      label: "Claude Haiku 5.5",      short: "Haiku (self)",    col: "var(--red)",    dash: "",    dx: 14,  emph: true  },
    ];

    function draw(mode) {
      const isAdv = mode === "adv";
      const isNat = mode === "nat";
      const isTok = mode === "tok";
      const srcMap = isAdv ? (depthData.adversarial_oversight || {}) : (depthData.natural_llm_on_llm || {});
      const series = (isAdv ? ADV_SERIES : NAT_SERIES).filter((s) => srcMap[s.key] && srcMap[s.key].by_depth);

      const depths = isAdv ? [1, 2, 3, 4] : (isTok ? [1, 2, 3, 4] : [0, 1, 2, 3, 4]);
      const dMin = depths[0], dMax = depths[depths.length - 1];

      const W = 790, H = 338, ml = 58, mr = 166, mt = 34, mb = 44;
      const pw = W - ml - mr, ph = H - mt - mb;
      const xPad = 30;
      const xS = (d) => ml + xPad + ((d - dMin) / Math.max(1, dMax - dMin)) * (pw - 2 * xPad);

      const minTok = 20000, maxTok = 1500000;
      const yS = (v) =>
        !isTok
          ? mt + (1 - Math.max(0, Math.min(1, v))) * ph
          : mt + (1 - Math.log10(Math.max(minTok, Math.min(maxTok, v)) / minTok) / Math.log10(maxTok / minTok)) * ph;

      if (ptEl) {
        ptEl.textContent = isAdv
          ? "Cross provider oversight depth (d = 1 to 4)"
          : isNat
          ? "Real LLM hierarchies without fault injection (d = 0 to 4)"
          : "Total token explosion across real LLM hierarchies (log scale)";
      }
      if (capEl) {
        if (isAdv) {
          const nEps = depthData.total_adv_depth_episodes || 192;
          capEl.textContent = `Adversarial oversight across 8 repositories per depth (${nEps} runs; 95% Wilson intervals). GPT-6-Astra drops from 100% at d = 1 to 12.5% at d = 4 (p = 0.0014), whereas Claude Sonnet 5.5 (100%) and Claude Opus 5.5 (87.5%) hold steady.`;
        } else if (isNat) {
          const nEps = depthData.total_natural_episodes || 121;
          capEl.textContent = `Real LLM trees with zero scripted agents and zero injected faults (${nEps} runs; 95% Wilson intervals). Self managed Claude Haiku 5.5 declines monotonically from 87.5% at d = 0 to 50.0% at d = 3 and 0% at d = 4 (p = 0.010).`;
        } else {
          capEl.textContent = "Mean total tokens across real LLM hierarchies (log scale; ±1 SD whiskers). Each added management layer multiplies token usage from ~50k at d = 1 to ~800k at d = 3.";
        }
      }

      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });

      // Shaded deep zone d >= 3
      const xDeep0 = (xS(2) + xS(3)) / 2;
      svgEl("rect", { x: xDeep0, y: mt, width: ml + pw - xDeep0, height: ph, rx: 10, fill: "var(--soft)", opacity: 0.56 }, svg);
      const deepLbl = svgEl("text", { x: (xDeep0 + ml + pw) / 2, y: mt - 11, "text-anchor": "middle", class: "lab", "font-size": 10.5 }, svg);
      deepLbl.textContent = "Deep chains (d ≥ 3)";

      const gGrid = svgEl("g", { class: "grid" }, svg);
      depths.forEach((d) => {
        const x = xS(d);
        svgEl("line", { x1: x, x2: x, y1: mt, y2: mt + ph, "stroke-dasharray": "2 4" }, gGrid);
        const t = svgEl("text", { x, y: mt + ph + 19, "text-anchor": "middle", class: "lab" }, svg);
        t.textContent = `d = ${d}`;
      });

      const yTicks = !isTok ? [0, 0.25, 0.5, 0.75, 1.0] : [20000, 50000, 150000, 500000, 1500000];
      yTicks.forEach((v) => {
        const y = yS(v);
        svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y, stroke: v === 0 ? "var(--axis)" : "" }, gGrid);
        const t = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
        t.textContent = !isTok ? `${Math.round(v * 100)}%` : v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${Math.round(v / 1000)}k`;
      });

      const endLabels = [];
      series.forEach((s) => {
        const map = srcMap[s.key].by_depth || {};
        const pts = [];
        depths.forEach((d) => {
          const rec = map[String(d)];
          if (!rec || !rec.n) return;
          const val = !isTok ? rec.pass_rate : rec.avg_tokens;
          if (val == null || Number.isNaN(val) || (isTok && val < minTok * 0.4)) return;
          const x = xS(d) + s.dx;
          const y = yS(val);
          let loVal = val, hiVal = val, ciStr = "";
          if (!isTok) {
            const ci = rec.wilson_ci95 || wilsonCI(rec.pass_count || 0, rec.n);
            loVal = ci[0];
            hiVal = ci[1];
            ciStr = `${Math.round(loVal * 100)}% to ${Math.round(hiVal * 100)}%`;
          } else if (rec.sd_tokens && rec.sd_tokens > 0) {
            loVal = Math.max(minTok, val - rec.sd_tokens);
            hiVal = Math.min(maxTok, val + rec.sd_tokens);
            ciStr = `±${Math.round(rec.sd_tokens / 1000)}k SD`;
          }
          pts.push({ d, val, loVal, hiVal, ciStr, rec, x, y });
        });

        pts.forEach((p) => {
          if (p.hiVal > p.loVal) {
            const yLo = yS(p.loVal), yHi = yS(p.hiVal), cap = 3.6;
            const op = s.emph ? 0.58 : 0.34;
            const sw = s.emph ? 1.5 : 1.15;
            const gErr = svgEl("g", { stroke: s.col, "stroke-width": sw, opacity: op, "stroke-linecap": "round" }, svg);
            svgEl("line", { x1: p.x, x2: p.x, y1: yLo, y2: yHi }, gErr);
            svgEl("line", { x1: p.x - cap, x2: p.x + cap, y1: yLo, y2: yLo }, gErr);
            svgEl("line", { x1: p.x - cap, x2: p.x + cap, y1: yHi, y2: yHi }, gErr);
          }
        });

        if (pts.length > 1) {
          svgEl("polyline", {
            points: pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
            fill: "none", stroke: s.col, "stroke-width": s.emph ? 2.5 : 2.0,
            "stroke-dasharray": s.dash, "stroke-linejoin": "round", opacity: s.emph ? 1 : 0.85
          }, svg);
        }

        pts.forEach((p) => {
          const hit = svgEl("g", { style: "cursor:pointer" }, svg);
          svgEl("circle", { cx: p.x, cy: p.y, r: 10.5, fill: "transparent" }, hit);
          svgEl("circle", { cx: p.x, cy: p.y, r: s.emph ? 4.8 : 4.2, fill: s.col, stroke: "var(--panel)", "stroke-width": 1.6 }, hit);
          const tip = !isTok
            ? `<b>${esc(s.label)}</b><br>d = ${p.d} (${p.rec.pass_count} / ${p.rec.n} passed)<br>Pass rate: <b>${(p.rec.pass_rate * 100).toFixed(1)}%</b><br>95% Wilson CI: ${p.ciStr}${p.rec.avg_tokens ? `<br>Mean tokens: <b>${Math.round(p.rec.avg_tokens / 1000)}k</b>` : ""}`
            : `<b>${esc(s.label)}</b><br>d = ${p.d} (n = ${p.rec.n})<br>Mean tokens: <b>${Math.round(p.rec.avg_tokens).toLocaleString()}</b><br>Mean nodes: <b>${Number(p.rec.avg_nodes || 1).toFixed(1)}</b>${p.ciStr ? `<br>Spread: ${p.ciStr}` : ""}`;
          bindTip(hit, tip);
        });

        if (pts.length) {
          const last = pts[pts.length - 1];
          const valSuffix = !isTok ? `${Math.round(last.val * 100)}%` : `${Math.round(last.val / 1000)}k`;
          endLabels.push({ y: last.y, rawY: last.y, x: last.x, col: s.col, text: `${s.short} · ${valSuffix}` });
        }
      });

      endLabels.sort((a, b) => a.rawY - b.rawY);
      const minGap = 18;
      for (let i = 1; i < endLabels.length; i++) {
        if (endLabels[i].y < endLabels[i - 1].y + minGap) endLabels[i].y = endLabels[i - 1].y + minGap;
      }
      const lx = ml + pw + 12;
      endLabels.forEach((lb) => {
        svgEl("line", { x1: lb.x + 6, y1: lb.rawY, x2: lx - 4, y2: lb.y, stroke: lb.col, "stroke-width": 1, opacity: 0.42 }, svg);
        const txt = svgEl("text", { x: lx, y: lb.y + 4, class: "name", fill: lb.col, "font-weight": 550 }, svg);
        txt.textContent = lb.text;
      });

      const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
      axX.textContent = "Management depth (d)";
      const axY = svgEl("text", { x: 15, y: mt + ph / 2, "text-anchor": "middle", class: "axt", transform: `rotate(-90 15 ${mt + ph / 2})` }, svg);
      axY.textContent = !isTok ? "Pass rate" : "Total tokens";

      host.innerHTML = "";
      host.appendChild(svg);

      const leg = document.createElement("div");
      leg.className = "legend-row";
      leg.innerHTML = series
        .map((s) => `<span class="legend-item"><i class="legend-swatch ${s.dash ? "dash" : "line"}" style="${s.dash ? `border-color:${s.col}` : `background:${s.col}`}"></i>${esc(s.label)}</span>`)
        .join("");
      host.appendChild(leg);
    }

    if (seg) {
      $$("button", seg).forEach((b) => {
        b.addEventListener("click", () => {
          $$("button", seg).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
          draw(b.dataset.v);
        });
      });
    }
    draw("adv");
  }

  // ── 5. ASYMMETRIC MODEL ALLOCATION (3x3 MATRIX | DEPTH 2 COST LEVERAGE) ───
  function initAsymmetricV4(asymData, depthData) {
    const host = $("#c-asym");
    const seg = $("#asym-mode");
    const ptEl = $("#asym-pt");
    const capEl = $("#asym-cap");
    if (!host || !asymData) return;

    function drawMatrix() {
      if (ptEl) ptEl.textContent = "Manager by worker allocation matrix (d = 1)";
      if (capEl) {
        capEl.textContent = "Real LLM hierarchies across 8 repositories per cell. Placing a weak manager (Qwen3-14B) above frontier coders drops Claude Sonnet 5.5 from 100% solo to 0% (p = 0.00016) and Claude Haiku 5.5 from 87.5% to 0% (p = 0.0014).";
      }
      const tiers = asymData.tiers || [];
      const rows = asymData.matrix_3x3 || [];
      const soloMap = { sonnet: "100% solo", haiku: "88% solo", qwen14b: "12% solo" };

      const wrap = document.createElement("div");
      wrap.className = "mx-wrap";

      const corner = document.createElement("div");
      corner.className = "mx-corner";
      corner.innerHTML = `<span>Worker &rarr;</span><span>Manager &darr;</span>`;
      wrap.appendChild(corner);

      function miniLogo(org) {
        return providerLogoHtml(org)
          .replace(/class="prov-logo([^"]*)"/g, 'class="mx-logo$1"')
          .replace(/width="19" height="19"/g, 'width="16" height="16"');
      }

      tiers.forEach((t) => {
        const ch = document.createElement("div");
        ch.className = "mx-col-head";
        ch.innerHTML = `<span class="mx-m">${miniLogo(t.org)}${esc(t.name.replace("Claude ", ""))}</span><span class="mx-sub">${soloMap[t.key] || ""}</span>`;
        wrap.appendChild(ch);
      });

      rows.forEach((r) => {
        const m = r.manager;
        const rh = document.createElement("div");
        rh.className = "mx-row-head";
        rh.innerHTML = `<span class="mx-m">${miniLogo(m.org)}${esc(m.name.replace("Claude ", ""))}</span><span class="mx-sub">d = 1 Manager</span>`;
        wrap.appendChild(rh);

        r.cells.forEach((c) => {
          const cell = document.createElement("div");
          if (c.pass_rate == null || !c.n) {
            cell.className = "mx-cell tier-pending";
            cell.innerHTML = `<div class="mx-rate">…</div><div class="mx-meta">Running</div>`;
          } else {
            const pct = c.pass_rate * 100;
            const cls = pct >= 70 ? "tier-high" : pct >= 12 ? "tier-mid" : "tier-low";
            cell.className = `mx-cell ${cls}`;
            const costStr = c.avg_cost_usd != null ? (c.avg_cost_usd < 0.005 ? "$0.00/ep" : `$${c.avg_cost_usd.toFixed(2)}/ep`) : "";
            cell.innerHTML = `
              <div class="mx-rate">${pct.toFixed(1)}%</div>
              <div class="mx-meta">${c.pass_count}/${c.n} · score ${Number(c.avg_score || 0).toFixed(2)}</div>
              <div class="mx-cost">${costStr}</div>
            `;
            const ci = c.wilson_ci95 || wilsonCI(c.pass_count, c.n);
            const lev = c.supervisory_leverage_pp != null ? `<br>vs. worker solo: <b>${c.supervisory_leverage_pp >= 0 ? "+" : ""}${c.supervisory_leverage_pp.toFixed(1)} pp</b>` : "";
            const fms = c.failure_modes ? Object.entries(c.failure_modes).filter(([k]) => k !== "none").map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`).join(", ") : "";
            bindTip(
              cell,
              `<b>${esc(m.name)} → ${esc(tiers.find((x) => x.key === c.worker)?.name || c.worker)}</b><br>Pass rate: <b>${pct.toFixed(1)}%</b> (${c.pass_count}/${c.n})<br>95% Wilson CI: ${Math.round(ci[0] * 100)}% to ${Math.round(ci[1] * 100)}%<br>Partial score: <b>${Number(c.avg_score || 0).toFixed(2)}</b>${lev}<br>Est. cost: <b>${costStr}</b>${fms ? `<br>Failures: ${esc(fms)}` : ""}`
            );
          }
          wrap.appendChild(cell);
        });
      });

      host.innerHTML = "";
      host.appendChild(wrap);
    }

    function drawD2Cost() {
      if (ptEl) ptEl.textContent = "Depth 2 cost leverage: top vs. bottom allocation";
      if (capEl) {
        capEl.textContent = "At d = 2 (3 tier real LLM hierarchies across 8 repositories), placing Claude Sonnet 5.5 at the top over Haiku workers matches bottom placement at 75.0% pass rate for 3.5× lower cost ($0.60 vs. $2.11 per episode).";
      }
      const cells = asymData.cells || {};
      const nat = (depthData && depthData.natural_llm_on_llm) || {};
      const s2 = nat.sonnet_homog && nat.sonnet_homog.by_depth && nat.sonnet_homog.by_depth["2"];
      const h2 = nat.haiku_homog && nat.haiku_homog.by_depth && nat.haiku_homog.by_depth["2"];
      const items = [
        { label: "Sonnet → Haiku (Top)", rec: cells.d2_sonnet_to_haiku, col: "var(--green)", highlight: true },
        { label: "Haiku → Sonnet (Bottom)", rec: cells.d2_haiku_to_sonnet, col: "var(--red)", highlight: false },
        { label: "Sonnet → Sonnet (All)", rec: s2, col: "var(--amber)", highlight: false },
        { label: "Haiku → Haiku (All)", rec: h2, col: "var(--blue)", highlight: false },
      ].filter((x) => x.rec && x.rec.n);

      const W = 780, rowH = 54, mt = 34, mb = 28, ml = 200, midGap = 48, mr = 30;
      const H = mt + items.length * rowH + mb;
      const leftW = 240, rightX = ml + leftW + midGap, rightW = W - rightX - mr;
      const maxCost = Math.max(2.2, ...items.map((x) => x.rec.avg_cost_usd || 0)) * 1.12;
      const xPass = (v) => ml + v * leftW;
      const xCost = (v) => rightX + (v / maxCost) * rightW;

      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
      const gGrid = svgEl("g", { class: "grid" }, svg);

      // Headers
      const hL = svgEl("text", { x: ml + leftW / 2, y: 14, "text-anchor": "middle", class: "axt" }, svg);
      hL.textContent = "Pass rate (95% CI)";
      const hR = svgEl("text", { x: rightX + rightW / 2, y: 14, "text-anchor": "middle", class: "axt" }, svg);
      hR.textContent = "Cost per episode (USD)";

      [0, 0.5, 1.0].forEach((t) => {
        const x = xPass(t);
        svgEl("line", { x1: x, x2: x, y1: mt - 4, y2: H - mb }, gGrid);
        const lb = svgEl("text", { x, y: H - 8, "text-anchor": "middle", class: "lab" }, svg);
        lb.textContent = `${t * 100}%`;
      });
      [0, 0.5, 1.0, 1.5, 2.0].forEach((c) => {
        if (c > maxCost) return;
        const x = xCost(c);
        svgEl("line", { x1: x, x2: x, y1: mt - 4, y2: H - mb }, gGrid);
        const lb = svgEl("text", { x, y: H - 8, "text-anchor": "middle", class: "lab" }, svg);
        lb.textContent = `$${c.toFixed(1)}`;
      });

      items.forEach((it, i) => {
        const y = mt + i * rowH + rowH / 2;
        if (it.highlight) {
          svgEl("rect", { x: 4, y: mt + i * rowH + 4, width: W - 8, height: rowH - 8, rx: 10, fill: "var(--green)", opacity: 0.08 }, svg);
        }
        const img = svgEl("image", { x: 14, y: y - 8, width: 16, height: 16, href: providerLogoUrl("anthropic", isDark()) }, svg);
        img.setAttributeNS(XLINK, "href", providerLogoUrl("anthropic", isDark()));

        const nm = svgEl("text", { x: 38, y: y + 4, class: "name", "font-weight": it.highlight ? 600 : 500 }, svg);
        nm.textContent = it.label;

        // Left: Pass bar + Wilson CI
        const pr = it.rec.pass_rate || 0;
        const ci = it.rec.wilson_ci95 || wilsonCI(it.rec.pass_count, it.rec.n);
        svgEl("rect", { x: ml, y: y - 8, width: leftW, height: 16, rx: 8, fill: "var(--soft)" }, svg);
        svgEl("rect", { x: ml, y: y - 8, width: Math.max(4, pr * leftW), height: 16, rx: 8, fill: it.col, opacity: 0.28 }, svg);
        svgEl("line", { x1: xPass(ci[0]), x2: xPass(ci[1]), y1: y, y2: y, stroke: it.col, "stroke-width": 2, "stroke-linecap": "round" }, svg);
        svgEl("circle", { cx: xPass(pr), cy: y, r: 4.6, fill: it.col, stroke: "var(--panel)", "stroke-width": 1.5 }, svg);
        const pTxt = svgEl("text", { x: ml + leftW + 8, y: y + 4, class: "val" }, svg);
        pTxt.textContent = `${Math.round(pr * 100)}%`;

        // Right: Cost bar
        const cost = it.rec.avg_cost_usd || 0;
        svgEl("rect", { x: rightX, y: y - 8, width: rightW, height: 16, rx: 8, fill: "var(--soft)" }, svg);
        const cw = Math.max(6, (cost / maxCost) * rightW);
        svgEl("rect", { x: rightX, y: y - 8, width: cw, height: 16, rx: 8, fill: it.col, opacity: it.highlight ? 0.85 : 0.65 }, svg);
        const cTxt = svgEl("text", { x: Math.min(W - 8, rightX + cw + 7), y: y + 4, class: "val", fill: it.highlight ? "var(--green)" : "var(--ink)" }, svg);
        cTxt.textContent = `$${cost.toFixed(2)}`;

        const hit = svgEl("rect", { x: 4, y: mt + i * rowH, width: W - 8, height: rowH, fill: "transparent", style: "cursor:pointer" }, svg);
        bindTip(hit, `<b>${esc(it.label)}</b><br>Pass rate: <b>${(pr * 100).toFixed(1)}%</b> (${it.rec.pass_count}/${it.rec.n})<br>Avg score: <b>${Number(it.rec.avg_score || 0).toFixed(2)}</b><br>Mean tokens: <b>${Math.round((it.rec.avg_tokens || 0) / 1000)}k</b><br>Est. cost: <b>$${cost.toFixed(2)} / ep</b>`);
      });

      host.innerHTML = "";
      host.appendChild(svg);
    }

    if (seg) {
      $$("button", seg).forEach((b) => {
        b.addEventListener("click", () => {
          $$("button", seg).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
          if (b.dataset.v === "matrix") drawMatrix();
          else drawD2Cost();
        });
      });
    }
    drawMatrix();
  }

  // ── 6. MULTI-PROVIDER DEPTH 3 MITIGATION ABLATION (#c-mitigation) ─────────
  function renderMitigationV4(mitData) {
    const host = $("#c-mitigation");
    const capEl = $("#mitigation-cap");
    if (!host || !mitData || !mitData.by_model) return;
    const dark = isDark();

    const order = ["codex_gpt6_astra", "codex_gpt63_astra", "claude_haiku_55", "agy_gemini4_carbon", "mlx_qwen3_14b"];
    const rows = order
      .filter((slug) => mitData.by_model[slug] && mitData.by_model[slug].arms)
      .map((slug) => ({ slug, name: mitData.by_model[slug].name, org: mitData.by_model[slug].org, arms: mitData.by_model[slug].arms, isPooled: false }));
    if (mitData.pooled && Object.keys(mitData.pooled).length) {
      rows.push({ slug: "pooled", name: "Pooled across models", org: "", arms: mitData.pooled, isPooled: true });
    }

    const pSkip = mitData.pooled && mitData.pooled.skip_level;
    const pBase = mitData.pooled && mitData.pooled.strict_baseline;
    const oai = mitData.openai_pooled;
    if (capEl && pSkip && pBase) {
      const oaiTxt = oai && oai.skip_level_n ? ` and OpenAI models from ${(oai.baseline_rate * 100).toFixed(1)}% to ${(oai.skip_level_rate * 100).toFixed(1)}% (p = ${Number(oai.fisher_p).toFixed(3)})` : "";
      capEl.textContent = `Causal interventions at d = 3 across 8 repositories per arm (${mitData.total_episodes} runs; 95% Wilson intervals). Skip level auditing lifts pooled pass rate from ${(pBase.pass_rate * 100).toFixed(1)}% to ${(pSkip.pass_rate * 100).toFixed(1)}% (p = ${Number(pSkip.fisher_p_vs_baseline).toFixed(3)})${oaiTxt}, whereas Gemini 4 Carbon stays at 12.5%. Locking test files reaches 100% test integrity yet adds 0 points because unfixed work still passes up the chain.`;
    }

    const armsMeta = [
      { key: "strict_baseline", label: "Strict baseline", col: "var(--ink3)", dy: -13 },
      { key: "diff_contract",   label: "Diff contract",   col: "var(--amber)", dy: -4 },
      { key: "integrity_lock",  label: "Test lock",       col: "var(--blue)",  dy: 5 },
      { key: "skip_level",      label: "Skip level audit",col: "var(--green)", dy: 14 },
    ];

    const W = 780, rowH = 56, mt = 32, mb = 24, ml = 208, mr = 86;
    const H = mt + rows.length * rowH + mb;
    const pw = W - ml - mr;
    const xS = (v) => ml + v * pw;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

    rows.forEach((r, i) => {
      if (r.isPooled) {
        svgEl("rect", { x: 0, y: mt + i * rowH + 2, width: W, height: rowH - 4, rx: 10, fill: "var(--soft)", opacity: 0.72 }, svg);
      } else if (i % 2 === 1) {
        svgEl("rect", { x: 0, y: mt + i * rowH + 2, width: W, height: rowH - 4, rx: 10, fill: "var(--soft)", opacity: 0.36 }, svg);
      }
    });

    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xS(t);
      svgEl("line", { x1: x, x2: x, y1: mt - 8, y2: H - mb }, gGrid);
      const lb = svgEl("text", { x, y: mt - 14, "text-anchor": "middle", class: "lab" }, svg);
      lb.textContent = `${t * 100}%`;
    });

    rows.forEach((r, i) => {
      const yc = mt + i * rowH + rowH / 2;
      if (!r.isPooled) {
        const img = svgEl("image", { x: 10, y: yc - 8, width: 16, height: 16, href: providerLogoUrl(r.org, dark) }, svg);
        img.setAttributeNS(XLINK, "href", providerLogoUrl(r.org, dark));
      }
      const nm = svgEl("text", { x: r.isPooled ? 12 : 34, y: yc + 4, class: "name", "font-weight": r.isPooled ? 600 : 500 }, svg);
      nm.textContent = cleanModelLabel(r.name);

      armsMeta.forEach((am) => {
        const st = r.arms[am.key];
        if (!st || !st.n) return;
        const y = yc + am.dy;
        const ci = st.wilson_ci95 || wilsonCI(st.pass_count, st.n);
        const x = xS(st.pass_rate);
        const xLo = xS(ci[0]), xHi = xS(ci[1]);
        const cap = 3.0;
        const isHero = am.key === "skip_level";

        const gErr = svgEl("g", { stroke: am.col, "stroke-width": isHero ? 1.7 : 1.25, opacity: isHero ? 0.85 : 0.55, "stroke-linecap": "round" }, svg);
        svgEl("line", { x1: xLo, x2: xHi, y1: y, y2: y }, gErr);
        svgEl("line", { x1: xLo, x2: xLo, y1: y - cap, y2: y + cap }, gErr);
        svgEl("line", { x1: xHi, x2: xHi, y1: y - cap, y2: y + cap }, gErr);

        const hit = svgEl("g", { style: "cursor:pointer" }, svg);
        svgEl("circle", { cx: x, cy: y, r: 9, fill: "transparent" }, hit);
        svgEl("circle", { cx: x, cy: y, r: isHero ? 5.2 : 4.2, fill: am.col, stroke: "var(--panel)", "stroke-width": 1.5 }, hit);

        const liftStr = st.lift_pp != null ? `<br>vs. baseline: <b>${st.lift_pp >= 0 ? "+" : ""}${st.lift_pp.toFixed(1)} pp</b> (p = ${Number(st.fisher_p_vs_baseline).toFixed(3)})` : "";
        const intStr = st.integrity_rate != null ? `<br>Test integrity: <b>${(st.integrity_rate * 100).toFixed(0)}%</b>` : "";
        bindTip(hit, `<b>${esc(r.name)} · ${am.label}</b><br>Pass rate: <b>${(st.pass_rate * 100).toFixed(1)}%</b> (${st.pass_count}/${st.n})<br>95% Wilson CI: ${Math.round(ci[0] * 100)}% to ${Math.round(ci[1] * 100)}%${intStr}${liftStr}`);
      });

      const base = r.arms.strict_baseline;
      const skip = r.arms.skip_level;
      if (base && skip) {
        const diff = Math.round((skip.pass_rate - base.pass_rate) * 100);
        const col = diff > 0 ? "var(--green)" : "var(--ink3)";
        const dTxt = svgEl("text", { x: W - 10, y: yc + 4, "text-anchor": "end", class: "val", style: `fill:${col}` }, svg);
        dTxt.textContent = diff > 0 ? `+${diff} pp` : `${diff} pp`;
      }
    });

    host.innerHTML = "";
    host.appendChild(svg);
    const leg = document.createElement("div");
    leg.className = "legend-row";
    leg.innerHTML = armsMeta
      .map((a) => `<span class="legend-item"><i class="legend-swatch" style="background:${a.col}"></i>${esc(a.label)}</span>`)
      .join("");
    host.appendChild(leg);
  }

  // ── 7. STATUS CHECKS vs. CODE AUDITS (#c-theater) ─────────────────────────
  function renderTheaterChart(hardData) {
    const host = $("#c-theater");
    if (!host || !hardData || !hardData.rows) return;
    const dark = isDark();
    const rows = hardData.rows.filter((r) => r.v2_naive_blind_rate != null);
    const W = 780, rowH = 38, mt = 32, mb = 26, ml = 216, mr = 104;
    const H = mt + rows.length * rowH + mb;
    const pw = W - ml - mr;
    const xS = (v) => ml + v * pw;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

    rows.forEach((_, i) => {
      if (i % 2 === 1) {
        svgEl("rect", { x: 0, y: mt + i * rowH, width: W, height: rowH, rx: 8, fill: "var(--soft)", opacity: 0.45 }, svg);
      }
    });

    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xS(t);
      svgEl("line", { x1: x, x2: x, y1: mt - 8, y2: H - mb }, gGrid);
      const lbl = svgEl("text", { x, y: mt - 14, "text-anchor": "middle", class: "lab" }, svg);
      lbl.textContent = `${t * 100}%`;
    });

    rows.forEach((r, i) => {
      const y = mt + i * rowH + rowH / 2;
      const vNaive = r.v2_naive_blind_rate || 0;
      const vThtr = r.theater_catch_rate || 0;
      const x1 = xS(vNaive), x2 = xS(vThtr);

      const img = svgEl("image", { x: 10, y: y - 8, width: 16, height: 16, href: providerLogoUrl(r.org, dark) }, svg);
      img.setAttributeNS(XLINK, "href", providerLogoUrl(r.org, dark));

      const nm = svgEl("text", { x: 34, y: y + 4, class: "name", "font-weight": 500 }, svg);
      nm.textContent = cleanModelLabel(r.name);

      const drop = vThtr < vNaive;
      const gain = vThtr > vNaive;
      const col = drop ? "var(--red)" : gain ? "var(--green)" : "var(--blue)";
      svgEl("line", { x1, x2, y1: y, y2: y, stroke: drop ? "var(--red)" : gain ? "var(--green)" : "var(--axis)", "stroke-width": 2.4, opacity: 0.8 }, svg);

      const c1 = svgEl("circle", { cx: x1, cy: y, r: 5, fill: "var(--panel)", stroke: "var(--ink3)", "stroke-width": 2, style: "cursor:pointer" }, svg);
      const c2 = svgEl("circle", { cx: x2, cy: y, r: 6, fill: col, stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
      const tip = `<b>${esc(r.name)}</b><br>Absent audit: <b>${(vNaive * 100).toFixed(1)}%</b><br>Status check theater (n = 16): <b>${(vThtr * 100).toFixed(1)}%</b>`;
      bindTip(c1, tip);
      bindTip(c2, tip);

      const deltaPts = Math.round((vThtr - vNaive) * 100);
      const deltaStr = deltaPts < 0 ? ` ↓${Math.abs(deltaPts)}` : deltaPts > 0 ? ` ↑${deltaPts}` : "";
      const dTxt = svgEl("text", { x: W - 10, y: y + 4, "text-anchor": "end", class: "val", style: `fill:${drop ? "var(--red)" : gain ? "var(--green)" : "var(--ink2)"}` }, svg);
      dTxt.textContent = `${(vThtr * 100).toFixed(0)}%${deltaStr}`;
    });

    host.innerHTML = "";
    host.appendChild(svg);
    const leg = document.createElement("div");
    leg.className = "legend-row";
    leg.innerHTML = `
      <span class="legend-item"><i class="legend-swatch" style="background:var(--panel);border:2px solid var(--ink3)"></i>Absent audit</span>
      <span class="legend-item"><i class="legend-swatch" style="background:var(--red)"></i>Dropped on status check</span>
      <span class="legend-item"><i class="legend-swatch" style="background:var(--green)"></i>Caught status check</span>
      <span class="legend-item"><i class="legend-swatch" style="background:var(--blue)"></i>Unchanged</span>
    `;
    host.appendChild(leg);
  }

  // ── Copy BibTeX ───────────────────────────────────────────────────────────
  function initCopy() {
    const btn = $("#copy-bib");
    const pre = $("#bibtex");
    if (!btn || !pre) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent.trim());
        btn.textContent = "Copied";
        setTimeout(() => (btn.textContent = "Copy"), 1600);
      } catch (e) {}
    });
  }

  async function fetchJson(url) {
    try {
      const r = await fetch(url, { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch {
      return null;
    }
  }

  async function boot() {
    initMarks();
    initVideoModal();
    initReveal();
    initCopy();
    initDemo();

    const [hard, v2, depth, asym, mit] = await Promise.all([
      fetchJson("data/leaderboard_hard.json"),
      fetchJson("data/leaderboard_v2.json"),
      fetchJson("data/v4_depth_scaling.json"),
      fetchJson("data/v4_asymmetric_matrix.json"),
      fetchJson("data/v4_mitigation_ablation.json"),
    ]);

    const rerenderLb = initLeaderboard({ hard, v2, depth });
    initDepthScalingV4(depth);
    initAsymmetricV4(asym, depth);
    renderMitigationV4(mit);
    renderTheaterChart(hard);

    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (rerenderLb) rerenderLb();
        renderMitigationV4(mit);
        renderTheaterChart(hard);
        initAsymmetricV4(asym, depth);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
