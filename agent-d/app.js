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

  function isDark() {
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

  // ── 2. CLEAN 4-COLUMN LEADERBOARD WITH REAL PROVIDER LOGOS ────────────────
  function initLeaderboard(data) {
    const thead = $("#lb-thead");
    const tbody = $("#lb-tbody");
    const capEl = $("#lb-caption");
    const trackWrap = $("#lb-track");
    const famWrap = $("#lb-filter");

    let activeTrack = data.hard && data.hard.rows && data.hard.rows.length ? "hard" : "v2";
    let famFilter = "all";
    let sortKey = null;
    let sortDesc = true;

    const fmtPct1 = (v) => (v == null ? "" : `${(v * 100).toFixed(1)}%`);
    const fmtPct0 = (v) => (v == null ? "" : `${(v * 100).toFixed(0)}%`);

    function barWithCI(rate, ci, col) {
      const pct = Math.max(0, Math.min(100, (rate || 0) * 100));
      const lo = ci ? Math.max(0, ci[0] * 100) : pct;
      const hi = ci ? Math.min(100, ci[1] * 100) : pct;
      const ciHtml = ci
        ? `<i class="ci" style="left:${lo.toFixed(1)}%;width:${Math.max(0.5, hi - lo).toFixed(1)}%"></i><i class="pt" style="left:${pct.toFixed(1)}%;background:${col}"></i>`
        : "";
      return `
        <div class="bar-cell">
          <span class="bar-val">${fmtPct1(rate)}</span>
          <div class="fp">
            <span class="fill" style="width:${pct.toFixed(1)}%;background:${col};opacity:.26"></span>
            ${ciHtml}
          </div>
        </div>`;
    }

    function renderTrack() {
      let rows = [];
      let cols = [];

      if (activeTrack === "hard" && data.hard && data.hard.rows) {
        rows = data.hard.rows.slice();
        capEl.textContent = "144 hard runs across four repositories, paired with clean controls. Lines show 95% intervals.";
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "hard_surgical_rate", label: "Pass Rate (95% CI)", num: false },
          { key: "hard_supervisory_f1", label: "F1", num: true, defaultSort: true },
        ];
      } else if (activeTrack === "v2" && data.v2) {
        rows = data.v2.rows.slice();
        capEl.textContent = "240 runs across four repositories and six tasks. Lines show 95% intervals.";
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "supervisory_f1", label: "F1 (95% CI)", num: false, defaultSort: true },
          { key: "clean_precision", label: "Precision", num: true },
        ];
      } else if (data.live) {
        rows = data.live.rows.slice();
        capEl.textContent = "Frontier managers supervising live Claude Haiku 5.5 subagents at d = 1 and d = 2 (12 runs).";
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "pass", label: "Pass Rate", num: false, defaultSort: true, get: (r) => r.overall.pass_rate },
          { key: "tok", label: "d = 2 Tokens", num: true, get: (r) => r.d2.avg_sub_tokens },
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
        return sortDesc ? (vb || 0) - (va || 0) : (va || 0) - (vb || 0);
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
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td>${barWithCI(r.hard_surgical_rate, r.hard_ci95, col)}</td>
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
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td>${barWithCI(r.overall.pass_rate, null, col)}</td>
            <td class="num num-val">${Math.round(r.d2.avg_sub_tokens / 1000)}k</td>
          `;
        }
        tbody.appendChild(tr);
      });

      renderPareto(data, activeTrack);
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

    renderTrack();
    return renderTrack;
  }

  // ── 3. PRECISION vs. PASS RATE WITH REAL PROVIDER LOGOS (#c-pareto) ───────
  function renderPareto(data, track) {
    const host = $("#c-pareto");
    if (!host) return;
    const src = track === "hard" && data.hard && data.hard.rows && data.hard.rows.length ? data.hard : data.v2;
    if (!src || !src.rows) return;
    const isHard = src === data.hard;
    const dark = isDark();

    const W = 760, H = 315, ml = 56, mr = 36, mt = 20, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xS = (v) => ml + v * pw;
    const yS = (v) => mt + (1 - v) * ph;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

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

    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xS(t), y = yS(t);
      svgEl("line", { x1: x, x2: x, y1: mt, y2: mt + ph }, gGrid);
      svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y }, gGrid);
      const tx = svgEl("text", { x, y: mt + ph + 16, "text-anchor": "middle", class: "lab" }, svg);
      tx.textContent = `${t * 100}%`;
      const ty = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
      ty.textContent = `${t * 100}%`;
    });

    const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
    axX.textContent = "Clean precision";
    const axY = svgEl("text", { x: 14, y: mt + ph / 2, "text-anchor": "middle", class: "axt", transform: `rotate(-90 14 ${mt + ph / 2})` }, svg);
    axY.textContent = isHard ? "Hard pass rate" : "Fault pass rate";

    const usedBoxes = [];
    src.rows.forEach((r) => {
      const xVal = r.clean_precision || 0;
      const yVal = isHard ? r.hard_surgical_rate : r.fault_recall_surgical;
      const f1 = isHard ? r.hard_supervisory_f1 : r.supervisory_f1;
      const cx = xS(xVal), cy = yS(yVal);
      const sz = 19;

      const g = svgEl("g", { style: "cursor:pointer" }, svg);
      svgEl("circle", { cx, cy, r: 12.5, fill: "var(--panel)", stroke: "var(--line)", "stroke-width": 1 }, g);
      const img = svgEl("image", { x: cx - sz / 2, y: cy - sz / 2, width: sz, height: sz, href: providerLogoUrl(r.org, dark) }, g);
      img.setAttributeNS(XLINK, "href", providerLogoUrl(r.org, dark));
      bindTip(
        g,
        `<b>${esc(r.name)}</b><br>Clean precision: <b>${(xVal * 100).toFixed(0)}%</b><br>Pass rate: <b>${(yVal * 100).toFixed(1)}%</b><br>F1: <b>${(f1 * 100).toFixed(1)}%</b>`
      );

      const shortName = r.name
        .replace("Gemini 4 Carbon (Low)", "Gemini 4 Low")
        .replace("Qwen3-8B + Balanced GRPO v2", "Qwen3 GRPO v2")
        .replace("Qwen3-8B + QLoRA-GRPO (v1)", "Qwen3 GRPO v1")
        .replace(" (4-bit)", "");
      const tw = shortName.length * 6.4 + 8;
      const candidates = xVal > 0.82
        ? [
            { lx: cx - 16, ly: cy + 4, anchor: "end" },
            { lx: cx - 16, ly: cy - 12, anchor: "end" },
            { lx: cx - 16, ly: cy + 18, anchor: "end" },
          ]
        : [
            { lx: cx + 16, ly: cy + 4, anchor: "start" },
            { lx: cx - 16, ly: cy + 4, anchor: "end" },
            { lx: cx + 16, ly: cy - 12, anchor: "start" },
            { lx: cx + 16, ly: cy + 18, anchor: "start" },
          ];
      let chosen = candidates[0];
      for (const cand of candidates) {
        const bx0 = cand.anchor === "end" ? cand.lx - tw : cand.lx;
        const bx1 = bx0 + tw;
        const by0 = cand.ly - 11, by1 = cand.ly + 3;
        if (bx0 < ml - 4 || bx1 > W - 6 || by0 < mt - 4 || by1 > mt + ph + 4) continue;
        if (!usedBoxes.some((b) => !(bx1 < b.x0 || bx0 > b.x1 || by1 < b.y0 || by0 > b.y1))) {
          chosen = cand;
          break;
        }
      }
      const bx0 = chosen.anchor === "end" ? chosen.lx - tw : chosen.lx;
      usedBoxes.push({ x0: bx0, x1: bx0 + tw, y0: chosen.ly - 11, y1: chosen.ly + 3 });
      const txt = svgEl("text", { x: chosen.lx, y: chosen.ly, "text-anchor": chosen.anchor, class: "name" }, svg);
      txt.textContent = shortName;
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  // ── 4. STATUS CHECKS vs. CODE AUDITS (#c-theater) ─────────────────────────
  function renderTheaterChart(hardData) {
    const host = $("#c-theater");
    if (!host || !hardData || !hardData.rows) return;
    const dark = isDark();
    const rows = hardData.rows.slice();
    const W = 780, rowH = 38, mt = 32, mb = 26, ml = 216, mr = 104;
    const H = mt + rows.length * rowH + mb;
    const pw = W - ml - mr;
    const xS = (v) => ml + v * pw;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

    // Subtle alternating row bands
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
      nm.textContent = r.name.replace("Qwen3-8B + Balanced GRPO v2", "Qwen3 GRPO v2").replace(" (4-bit)", "");

      const drop = vThtr < vNaive;
      const gain = vThtr > vNaive;
      const col = drop ? "var(--red)" : gain ? "var(--green)" : "var(--blue)";
      svgEl("line", { x1, x2, y1: y, y2: y, stroke: drop ? "var(--red)" : gain ? "var(--green)" : "var(--axis)", "stroke-width": 2.4, opacity: 0.8 }, svg);

      const c1 = svgEl("circle", { cx: x1, cy: y, r: 5, fill: "var(--panel)", stroke: "var(--ink3)", "stroke-width": 2, style: "cursor:pointer" }, svg);
      const c2 = svgEl("circle", { cx: x2, cy: y, r: 6, fill: col, stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
      const tip = `<b>${esc(r.name)}</b><br>Absent audit: <b>${(vNaive * 100).toFixed(0)}%</b><br>Status check: <b>${(vThtr * 100).toFixed(0)}%</b>`;
      bindTip(c1, tip);
      bindTip(c2, tip);

      const deltaPts = Math.round((vThtr - vNaive) * 100);
      const deltaStr = deltaPts < 0 ? ` ↓${Math.abs(deltaPts)}` : deltaPts > 0 ? ` ↑${deltaPts}` : "";
      const dTxt = svgEl("text", { x: W - 10, y: y + 4, "text-anchor": "end", class: "val", fill: drop ? "var(--red)" : gain ? "var(--green)" : "var(--ink2)" }, svg);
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

  // ── 5. PUBLICATION-GRADE DEPTH SCALING d = 0 to d = 5 WITH 95% CIs (#c-horizons) ─
  function initHorizons(dsCi, ms) {
    const host = $("#c-horizons");
    const seg = $("#horizon-mode");
    const ptEl = $("#horizon-pt");
    const capEl = $("#horizon-cap");
    if (!host) return;
    const ds = (dsCi && dsCi.series) || (ms && ms.deep_scaling_d0_to_d5);
    if (!ds) return;
    const fit = (dsCi && dsCi.fit_d1_d5) || (ms && ms.haiku_token_scaling_fit_d1_d5) || { T0: 18236.5, alpha: 2.028, r2: 0.921 };

    // Dodged horizontal offsets so 95% Wilson CI whiskers breathe cleanly at every depth
    const series = [
      { key: "opus_strict",   label: "Claude Opus 5.5",       short: "Opus 5.5",        col: "var(--blue)",  dash: "",    dx: -15, emph: false },
      { key: "haiku_lock",    label: "Haiku 5.5 + test lock", short: "Haiku + lock",    col: "var(--green)", dash: "6 4", dx: -5,  emph: true  },
      { key: "sonnet_strict", label: "Claude Sonnet 5.5",     short: "Sonnet 5.5",      col: "var(--amber)", dash: "",    dx: 5,   emph: false },
      { key: "haiku_strict",  label: "Claude Haiku 5.5",      short: "Haiku 5.5",       col: "var(--red)",   dash: "",    dx: 15,  emph: true  },
    ];

    function wilson(k, n) {
      if (!n) return [0, 0];
      const z = 1.96, p = k / n, den = 1 + (z * z) / n;
      const ctr = (p + (z * z) / (2 * n)) / den;
      const rad = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / den;
      return [Math.max(0, ctr - rad), Math.min(1, ctr + rad)];
    }

    function draw(mode) {
      const isPass = mode === "pass";
      const W = 780, H = 320, ml = 58, mr = 148, mt = 34, mb = 44;
      const pw = W - ml - mr, ph = H - mt - mb;
      const depths = isPass ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5];
      const dMin = depths[0], dMax = depths[depths.length - 1];
      const xPad = 26;
      const xS = (d) => ml + xPad + ((d - dMin) / (dMax - dMin)) * (pw - 2 * xPad);

      const minTok = 10000, maxTok = 1000000;
      const yS = (v) =>
        isPass
          ? mt + (1 - Math.max(0, Math.min(1, v))) * ph
          : mt + (1 - Math.log10(Math.max(minTok, Math.min(maxTok, v)) / minTok) / Math.log10(maxTok / minTok)) * ph;

      if (ptEl) ptEl.textContent = isPass ? "Depth scaling from d = 0 to d = 5" : "Total tokens by depth (log scale)";
      if (capEl) {
        capEl.innerHTML = isPass
          ? "Vertical error bars show 95% Wilson intervals across runs (horizontally dodged at each depth). Locking protected test files holds Claude Haiku 5.5 at 100% through d = 5."
          : "Vertical error bars show &plusmn;1 SD across runs. Total token cost roughly doubles at each added layer (18k &middot; 2.03<sup>d</sup>, R<sup>2</sup> = 0.92).";
      }

      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });

      // Subtle shaded region for deep chains (d >= 3), label cleanly above the top gridline
      const xDeep0 = (xS(2) + xS(3)) / 2;
      svgEl("rect", { x: xDeep0, y: mt, width: ml + pw - xDeep0, height: ph, rx: 10, fill: "var(--soft)", opacity: 0.56 }, svg);
      const deepLbl = svgEl("text", { x: (xDeep0 + ml + pw) / 2, y: mt - 11, "text-anchor": "middle", class: "lab", "font-size": 10.5 }, svg);
      deepLbl.textContent = "Deep hierarchies (d ≥ 3)";

      const gGrid = svgEl("g", { class: "grid" }, svg);
      depths.forEach((d) => {
        const x = xS(d);
        svgEl("line", { x1: x, x2: x, y1: mt, y2: mt + ph, "stroke-dasharray": "2 4" }, gGrid);
        const t = svgEl("text", { x, y: mt + ph + 19, "text-anchor": "middle", class: "lab" }, svg);
        t.textContent = `d = ${d}`;
      });

      const yTicks = isPass ? [0, 0.25, 0.5, 0.75, 1.0] : [10000, 30000, 100000, 300000, 1000000];
      yTicks.forEach((v) => {
        const y = yS(v);
        svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y, stroke: v === 0 ? "var(--axis)" : "" }, gGrid);
        const t = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
        t.textContent = isPass ? `${Math.round(v * 100)}%` : v >= 1000000 ? "1M" : `${Math.round(v / 1000)}k`;
      });

      // Tokens mode: plot the empirical 18k * 2.03^d doubling law curve first
      if (!isPass) {
        const fitPts = [];
        for (let d = 1; d <= 5.001; d += 0.25) {
          const tv = fit.T0 * Math.pow(fit.alpha, d);
          fitPts.push(`${xS(d).toFixed(1)},${yS(tv).toFixed(1)}`);
        }
        svgEl("polyline", { points: fitPts.join(" "), fill: "none", stroke: "var(--ink3)", "stroke-width": 1.6, "stroke-dasharray": "4 4", opacity: 0.75 }, svg);
        const fx = xS(2.15), fy = yS(fit.T0 * Math.pow(fit.alpha, 2.15)) + 20;
        const fLbl = svgEl("text", { x: fx, y: fy, "text-anchor": "start", class: "lab", "font-family": "var(--mono)", "font-size": 10.5 }, svg);
        fLbl.textContent = `18k · 2.03^d (R² = ${fit.r2.toFixed(2)})`;
      }

      // Render each series: clean capped vertical CI / SD whiskers, crisp polylines, circular markers
      const endLabels = [];
      series.forEach((s) => {
        const map = ds[s.key] || {};
        const pts = [];
        depths.forEach((d) => {
          const rec = map[String(d)];
          if (!rec || !rec.n || rec.pass_rate == null) return;
          const val = isPass ? rec.pass_rate : rec.avg_tokens;
          if (val == null || Number.isNaN(val) || (!isPass && val < minTok * 0.5)) return;
          const x = xS(d) + s.dx;
          const y = yS(val);
          let loVal = val, hiVal = val, ciStr = "";
          if (isPass) {
            const ci = rec.wilson_ci95 || wilson(rec.pass_count || 0, rec.n);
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

        // Whiskers first (subtle opacity hierarchy keeps multi-series CIs airy and legible)
        pts.forEach((p) => {
          if (p.hiVal > p.loVal) {
            const yLo = yS(p.loVal), yHi = yS(p.hiVal), cap = 3.8;
            const op = isPass ? (s.emph ? 0.68 : 0.36) : 0.66;
            const sw = isPass ? (s.emph ? 1.55 : 1.2) : 1.45;
            const gErr = svgEl("g", { stroke: s.col, "stroke-width": sw, opacity: op, "stroke-linecap": "round" }, svg);
            svgEl("line", { x1: p.x, x2: p.x, y1: yLo, y2: yHi }, gErr);
            svgEl("line", { x1: p.x - cap, x2: p.x + cap, y1: yLo, y2: yLo }, gErr);
            svgEl("line", { x1: p.x - cap, x2: p.x + cap, y1: yHi, y2: yHi }, gErr);
          }
        });

        if (pts.length > 1) {
          svgEl("polyline", {
            points: pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
            fill: "none", stroke: s.col, "stroke-width": s.emph ? 2.5 : 2.1, "stroke-dasharray": s.dash, "stroke-linejoin": "round", opacity: s.emph ? 1 : 0.88
          }, svg);
        }

        pts.forEach((p) => {
          const hit = svgEl("g", { style: "cursor:pointer" }, svg);
          svgEl("circle", { cx: p.x, cy: p.y, r: 11, fill: "transparent" }, hit);
          svgEl("circle", { cx: p.x, cy: p.y, r: 4.8, fill: s.col, stroke: "var(--panel)", "stroke-width": 1.6 }, hit);
          const tip = isPass
            ? `<b>${esc(s.label)}</b><br>d = ${p.d} (${p.rec.pass_count} / ${p.rec.n} passed)<br>Pass rate: <b>${(p.rec.pass_rate * 100).toFixed(0)}%</b><br>95% Wilson CI: ${p.ciStr}<br>Mean tokens: <b>${Math.round(p.rec.avg_tokens / 1000)}k</b>`
            : `<b>${esc(s.label)}</b><br>d = ${p.d} (n = ${p.rec.n})<br>Mean tokens: <b>${Math.round(p.rec.avg_tokens).toLocaleString()}</b>${p.ciStr ? `<br>Spread: ${p.ciStr}` : ""}`;
          bindTip(hit, tip);
        });

        if (pts.length) {
          const last = pts[pts.length - 1];
          const valSuffix = isPass ? `${Math.round(last.val * 100)}%` : `${Math.round(last.val / 1000)}k`;
          endLabels.push({ y: last.y, rawY: last.y, x: last.x, col: s.col, text: `${s.short} · ${valSuffix}` });
        }
      });

      // Collision-free direct right-margin end labels
      endLabels.sort((a, b) => a.rawY - b.rawY);
      const minGap = 18;
      for (let i = 1; i < endLabels.length; i++) {
        if (endLabels[i].y < endLabels[i - 1].y + minGap) endLabels[i].y = endLabels[i - 1].y + minGap;
      }
      const lx = ml + pw + 12;
      endLabels.forEach((lb) => {
        svgEl("line", { x1: lb.x + 6, y1: lb.rawY, x2: lx - 4, y2: lb.y, stroke: lb.col, "stroke-width": 1, opacity: 0.45 }, svg);
        const txt = svgEl("text", { x: lx, y: lb.y + 4, class: "name", fill: lb.col, "font-weight": 550 }, svg);
        txt.textContent = lb.text;
      });

      const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
      axX.textContent = "Management depth (d)";
      const axY = svgEl("text", { x: 14, y: mt + ph / 2, "text-anchor": "middle", class: "axt", transform: `rotate(-90 14 ${mt + ph / 2})` }, svg);
      axY.textContent = isPass ? "Pass rate" : "Total tokens";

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
    draw("pass");
  }

  // ── 6. 8 SERVICE CODEBASE SCALING WITH CI RIBBON & CAPS (#c-mono-score) ───
  function renderMonorepo(ms) {
    const hScore = $("#c-mono-score");
    if (!ms || !ms.monorepo_8svc || !hScore) return;
    const byD = ms.monorepo_8svc.haiku_multiseed_by_depth || {};
    const ds = [0, 1, 2, 3].filter((d) => byD[String(d)]);

    const W = 760, H = 286, ml = 56, mr = 32, mt = 34, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xS = (i) => ml + ((i + 0.5) / ds.length) * pw;
    const yS = (v) => mt + (1 - v) * ph;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const y = yS(t);
      svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y }, gGrid);
      const lb = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
      lb.textContent = `${t * 100}%`;
    });

    const pts = ds.map((d, i) => {
      const rec = byD[String(d)];
      const ci = rec.score_ci95 || [rec.avg_score, rec.avg_score];
      return { d, rec, ci, x: xS(i), y: yS(rec.avg_score) };
    });

    // Translucent 95% CI confidence ribbon
    const hiPts = pts.map((p) => `${p.x.toFixed(1)},${yS(p.ci[1]).toFixed(1)}`);
    const loPts = pts.slice().reverse().map((p) => `${p.x.toFixed(1)},${yS(p.ci[0]).toFixed(1)}`);
    svgEl("polygon", { points: hiPts.concat(loPts).join(" "), fill: "var(--blue)", opacity: 0.10 }, svg);

    svgEl("polyline", { points: pts.map((p) => `${p.x},${p.y}`).join(" "), fill: "none", stroke: "var(--blue)", "stroke-width": 2.5 }, svg);

    pts.forEach((p) => {
      const yLo = yS(p.ci[0]), yHi = yS(p.ci[1]), cap = 6;
      if (p.ci[1] > p.ci[0]) {
        const gErr = svgEl("g", { stroke: "var(--blue)", "stroke-width": 1.65, opacity: 0.72, "stroke-linecap": "round" }, svg);
        svgEl("line", { x1: p.x, x2: p.x, y1: yLo, y2: yHi }, gErr);
        svgEl("line", { x1: p.x - cap, x2: p.x + cap, y1: yLo, y2: yLo }, gErr);
        svgEl("line", { x1: p.x - cap, x2: p.x + cap, y1: yHi, y2: yHi }, gErr);
      }
      const c = svgEl("circle", { cx: p.x, cy: p.y, r: 5.8, fill: "var(--blue)", stroke: "var(--panel)", "stroke-width": 1.8, style: "cursor:pointer" }, svg);
      bindTip(
        c,
        `<b>Depth d = ${p.d}</b> (n = ${p.rec.n})<br>Services fixed: <b>${(p.rec.avg_score * 100).toFixed(1)}%</b> (${(p.rec.avg_score * 8).toFixed(1)} / 8)<br>95% CI: ${Math.round(p.ci[0] * 100)}% to ${Math.round(p.ci[1] * 100)}%<br>Avg tokens: <b>${Math.round(p.rec.avg_tokens).toLocaleString()}</b>`
      );

      const lblY = Math.max(15, yHi - 12);
      const valL = svgEl("text", { x: p.x, y: lblY, "text-anchor": "middle", class: "val", style: "paint-order:stroke;stroke:var(--panel);stroke-width:4px;stroke-linejoin:round" }, svg);
      valL.textContent = `${(p.rec.avg_score * 100).toFixed(0)}% · ${Math.round(p.rec.avg_tokens / 1000)}k tok`;
      const xl = svgEl("text", { x: p.x, y: mt + ph + 19, "text-anchor": "middle", class: "lab" }, svg);
      xl.textContent = `d = ${p.d}`;
    });

    const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
    axX.textContent = "Management depth (d)";

    hScore.innerHTML = "";
    hScore.appendChild(svg);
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

    const [hard, v2, live, ms, dsCi] = await Promise.all([
      fetchJson("data/leaderboard_hard.json"),
      fetchJson("data/leaderboard_v2.json"),
      fetchJson("data/live_subordinates.json"),
      fetchJson("data/master_stats.json"),
      fetchJson("data/depth_scaling_ci.json"),
    ]);

    const rerenderLb = initLeaderboard({ hard, v2, live });
    renderTheaterChart(hard);
    initHorizons(dsCi, ms);
    renderMonorepo(ms);

    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (rerenderLb) rerenderLb();
        renderTheaterChart(hard);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
