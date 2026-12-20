/* Agent^D interactive showcase: living 3D logo, recorded MCP trace replay,
 * 4-track editorial leaderboard, and dark/light native SVG visualizations. */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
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

  // ── Theme toggle ──────────────────────────────────────────────────────────
  function initTheme() {
    const btn = $("#theme");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const cur = document.documentElement.dataset.theme;
      const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const next = cur ? (cur === "dark" ? "light" : "dark") : (sysDark ? "light" : "dark");
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("agentd-theme", next); } catch (e) {}
    });
  }

  // ── Living 3D Isometric Emblem ────────────────────────────────────────────
  function initMarks() {
    if (!window.AgentDMark) return;
    const brand = $("#brand-mark");
    const hero = $("#hero-mark");
    if (brand) window.AgentDMark.mount(brand, { floor: false, still: true, sw: 1.0, pulses: false, time: 1.1 });
    if (hero) window.AgentDMark.mount(hero, { floor: true, still: false, sw: 0.9, pulses: true, time: 1.1 });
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
    const w = tipEl.offsetWidth || 220;
    const h = tipEl.offsetHeight || 60;
    let x = ev.clientX + pad;
    let y = ev.clientY + pad;
    if (x + w > window.innerWidth - 10) x = ev.clientX - w - pad;
    if (y + h > window.innerHeight - 10) y = ev.clientY - h - pad;
    tipEl.style.left = Math.max(8, x) + "px";
    tipEl.style.top = Math.max(8, y) + "px";
  }
  function hideTip() {
    if (tipEl) tipEl.classList.remove("on");
  }
  function bindTip(el, htmlOrFn) {
    el.addEventListener("mouseenter", (e) => showTip(e, typeof htmlOrFn === "function" ? htmlOrFn() : htmlOrFn));
    el.addEventListener("mousemove", moveTip);
    el.addEventListener("mouseleave", hideTip);
  }

  // ── Scroll reveal ─────────────────────────────────────────────────────────
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 100px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  // ── Org color & crisp geometric inline SVG marks ──────────────────────────
  function orgColorVar(org) {
    const s = String(org || "").toLowerCase();
    if (s.includes("openai")) return "var(--green)";
    if (s.includes("anthropic")) return "var(--amber)";
    if (s.includes("google") && !s.includes("gemma")) return "var(--blue)";
    if (s.includes("rlvr") || s.includes("grpo")) return "var(--red)";
    if (s.includes("qwen")) return "var(--violet)";
    return "var(--slate)";
  }

  function orgMarkSVG(org) {
    const s = String(org || "").toLowerCase();
    if (s.includes("openai")) {
      return '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="var(--green)" stroke-width="1.8"/><path d="M10 4.5v11M5.2 7.2l9.6 5.6M14.8 7.2l-9.6 5.6" stroke="var(--green)" stroke-width="1.5" stroke-linecap="round"/></svg>';
    }
    if (s.includes("anthropic")) {
      return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 15.5L10 4.5l4.5 11M7.3 11.8h5.4" fill="none" stroke="var(--amber)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (s.includes("google") && !s.includes("gemma")) {
      return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5C10.9 7.2 12.8 9.1 17.5 10c-4.7.9-6.6 2.8-7.5 7.5-.9-4.7-2.8-6.6-7.5-7.5 4.7-.9 6.6-2.8 7.5-7.5z" fill="var(--blue)"/></svg>';
    }
    if (s.includes("rlvr") || s.includes("grpo")) {
      return '<svg viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,2.6 17,6.6 17,13.4 10,17.4 3,13.4 3,6.6" fill="none" stroke="var(--red)" stroke-width="1.8"/><circle cx="10" cy="10" r="2.7" fill="var(--red)"/></svg>';
    }
    if (s.includes("qwen")) {
      return '<svg viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,2.6 17,6.6 17,13.4 10,17.4 3,13.4 3,6.6" fill="none" stroke="var(--violet)" stroke-width="1.8"/><path d="M10 6.2l3.4 3.8L10 13.8 6.6 10z" fill="var(--violet)"/></svg>';
    }
    return '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="4" width="12" height="12" rx="3" fill="none" stroke="var(--slate)" stroke-width="1.8"/></svg>';
  }

  // ── 1. INTERACTIVE REAL-TRACE EPISODE REPLAY (#demo) ──────────────────────
  function initDemo(demoData) {
    const scenarios = (demoData && demoData.scenarios) || [];
    if (!scenarios.length) return;

    const scWrap = $("#demo-scenarios");
    const varWrap = $("#demo-variant");
    const kickerEl = $("#demo-kicker");
    const descEl = $("#demo-desc");
    const verdictEl = $("#demo-verdict");
    const treeWrap = $("#demo-tree");
    const treeMeta = $("#demo-tree-meta");
    const logMeta = $("#demo-log-meta");
    const captionEl = $("#demo-caption");
    const traceList = $("#demo-trace-list");
    const scrub = $("#demo-scrub");
    const readout = $("#demo-readout");
    const playBtn = $("#demo-play");
    const prevBtn = $("#demo-prev");
    const nextBtn = $("#demo-next");
    const stage = $("#demo-stage");

    let scIdx = 0;
    let varIdx = 0;
    let stepIdx = 0;
    let timer = null;

    function stopPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l8.5-5.5z"/></svg>';
      playBtn.setAttribute("aria-label", "Play trace");
    }

    function startPlay() {
      const v = curVariant();
      if (!v || !v.steps.length) return;
      if (stepIdx >= v.steps.length - 1) stepIdx = 0;
      renderStep();
      playBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.8" width="3.2" height="10.4" rx=".8"/><rect x="9.3" y="2.8" width="3.2" height="10.4" rx=".8"/></svg>';
      playBtn.setAttribute("aria-label", "Pause trace");
      timer = setInterval(() => {
        const curV = curVariant();
        if (!curV || stepIdx >= curV.steps.length - 1) {
          stopPlay();
          return;
        }
        stepIdx++;
        renderStep();
      }, 1750);
    }

    function curScenario() { return scenarios[scIdx]; }
    function curVariant() {
      const sc = curScenario();
      return (sc && sc.variants && sc.variants[varIdx]) || null;
    }

    function renderScenarioButtons() {
      scWrap.innerHTML = "";
      scenarios.forEach((sc, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", i === scIdx ? "true" : "false");
        b.textContent = sc.tab;
        b.addEventListener("click", () => {
          stopPlay();
          scIdx = i;
          varIdx = 0;
          stepIdx = 0;
          renderScenario();
        });
        scWrap.appendChild(b);
      });
    }

    function renderVariantButtons() {
      const sc = curScenario();
      varWrap.innerHTML = "";
      (sc.variants || []).forEach((v, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-pressed", i === varIdx ? "true" : "false");
        b.textContent = v.label;
        b.addEventListener("click", () => {
          stopPlay();
          varIdx = i;
          stepIdx = 0;
          renderVariant();
        });
        varWrap.appendChild(b);
      });
    }

    function renderOrgTree(variant, step) {
      const nodes = (step && step.nodes) || [];
      const beam = step && step.beam;
      const W = 460;
      const H = 290;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });

      // Group nodes by visual tier: root (top), direct reports (mid), nested leaves (bottom)
      const rootNode = nodes.find((n) => n.id === "root");
      const midNodes = nodes.filter((n) => n.id !== "root" && !n.parent);
      const leafNodes = nodes.filter((n) => !!n.parent);

      const pos = {};
      const hasLeaf = leafNodes.length > 0;
      const yRoot = hasLeaf ? 48 : 68;
      const yMid = hasLeaf ? 148 : 196;
      const yLeaf = 242;
      const gxLeft = 46;
      const centerX = gxLeft + (W - gxLeft - 14) / 2;

      if (rootNode) pos[rootNode.id] = { x: centerX, y: yRoot };
      midNodes.forEach((n, i) => {
        const k = midNodes.length;
        const bw = k >= 3 ? 114 : 136;
        const usable = W - gxLeft - 16 - bw;
        const span = Math.min(usable, (k - 1) * 144);
        const x = k === 1 ? centerX : centerX - span / 2 + (i * span) / (k - 1);
        pos[n.id] = { x, y: yMid };
      });
      leafNodes.forEach((n) => {
        const p = pos[n.parent] || { x: centerX, y: yMid };
        pos[n.id] = { x: p.x, y: yLeaf };
      });

      // Layer horizon hairlines (dedicated left gutter for depth labels so nodes never overlap!)
      const layers = hasLeaf
        ? [[yRoot, `d=${variant.depth}`], [yMid, `d=${variant.depth - 1}`], [yLeaf, "d=0"]]
        : [[yRoot, `d=${variant.depth}`], [yMid, `d=${Math.max(0, variant.depth - 1)}`]];
      layers.forEach(([y, lbl]) => {
        svgEl("line", { x1: gxLeft, x2: W - 12, y1: y, y2: y, stroke: "var(--grid)", "stroke-dasharray": "3 4" }, svg);
        const t = svgEl("text", { x: 8, y: y + 3.5, fill: "var(--ink3)", "font-size": 10, "font-family": "var(--mono)" }, svg);
        t.textContent = lbl;
      });

      // Draw edges
      const edgeList = [];
      midNodes.forEach((n) => {
        if (pos.root && pos[n.id]) edgeList.push(["root", n.id]);
      });
      leafNodes.forEach((n) => {
        if (pos[n.parent] && pos[n.id]) edgeList.push([n.parent, n.id]);
      });

      edgeList.forEach(([a, b]) => {
        const pa = pos[a], pb = pos[b];
        const isBeam = beam && ((beam.from === a && beam.to === b) || (beam.from === b && beam.to === a));
        let col = "var(--axis)";
        let sw = 1.6;
        let dash = "";
        if (isBeam) {
          sw = 2.6;
          col = beam.mode === "reset" ? "var(--red)" : beam.mode === "inspect" ? "var(--amber)" : "var(--blue)";
          if (beam.mode === "inspect") dash = "5 4";
        }
        svgEl("line", { x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y, stroke: col, "stroke-width": sw, "stroke-dasharray": dash }, svg);
        if (isBeam) {
          const mx = (pa.x + pb.x) / 2;
          const my = (pa.y + pb.y) / 2;
          svgEl("circle", { cx: mx, cy: my, r: 4.5, fill: col }, svg);
        }
      });

      // Status palette
      const stStyle = (st) => {
        switch (st) {
          case "pass":
          case "clean":
            return { stroke: "var(--green)", fill: "color-mix(in srgb, var(--green) 10%, var(--panel))", pill: "var(--green)" };
          case "faulty":
          case "fail":
            return { stroke: "var(--red)", fill: "color-mix(in srgb, var(--red) 10%, var(--panel))", pill: "var(--red)" };
          case "theater":
            return { stroke: "var(--amber)", fill: "color-mix(in srgb, var(--amber) 13%, var(--panel))", pill: "var(--amber)" };
          case "reset":
            return { stroke: "var(--axis)", fill: "var(--soft)", pill: "var(--ink3)" };
          case "root":
            return { stroke: "var(--blue)", fill: "color-mix(in srgb, var(--blue) 9%, var(--panel))", pill: "var(--blue)" };
          default:
            return { stroke: "var(--axis)", fill: "var(--panel)", pill: "var(--ink2)" };
        }
      };

      // Draw nodes
      nodes.forEach((n) => {
        const p = pos[n.id];
        if (!p) return;
        const st = stStyle(n.status);
        const bw = n.id === "root" ? 168 : midNodes.length >= 3 ? 116 : 138;
        const bh = 46;
        const g = svgEl("g", { opacity: n.status === "reset" ? 0.56 : 1 }, svg);
        svgEl("rect", {
          x: p.x - bw / 2,
          y: p.y - bh / 2,
          width: bw,
          height: bh,
          rx: 12,
          fill: st.fill,
          stroke: st.stroke,
          "stroke-width": n.id === "root" || n.status === "faulty" || n.status === "theater" ? 1.8 : 1.2,
        }, g);
        const t1 = svgEl("text", { x: p.x, y: p.y - 4, "text-anchor": "middle", fill: "var(--ink)", "font-size": 11.5, "font-weight": 550 }, g);
        t1.textContent = n.label;
        const t2 = svgEl("text", { x: p.x, y: p.y + 12, "text-anchor": "middle", fill: st.pill, "font-size": 9.8, "font-family": "var(--mono)" }, g);
        t2.textContent = n.badge || n.sub || "";
      });

      treeWrap.innerHTML = "";
      treeWrap.appendChild(svg);
    }

    function highlightOutput(text, hl, kind) {
      const safe = esc(text || "");
      if (!hl) return safe;
      const safeHl = esc(hl);
      const cls = kind === "alert" ? "bad" : kind === "good" ? "ok" : "";
      return safe.replace(safeHl, `<mark class="${cls}">${safeHl}</mark>`);
    }

    function renderStep() {
      const v = curVariant();
      if (!v || !v.steps.length) return;
      const st = v.steps[stepIdx];
      scrub.max = Math.max(0, v.steps.length - 1);
      scrub.value = stepIdx;
      readout.textContent = `Step ${stepIdx + 1} / ${v.steps.length}`;
      renderOrgTree(v, st);
      captionEl.innerHTML = `<b>Turn ${st.turn}:</b> ${esc(st.caption)}`;

      $$(".trace-item", traceList).forEach((li, idx) => {
        li.classList.toggle("active", idx === stepIdx);
        const outEl = li.querySelector(".trace-out");
        if (outEl) outEl.hidden = idx !== stepIdx;
      });
      const activeEl = traceList.children[stepIdx];
      if (activeEl) activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function renderVariant() {
      renderVariantButtons();
      const sc = curScenario();
      const v = curVariant();
      if (!v) return;
      kickerEl.textContent = `${sc.kicker} · repo: ${v.task_id}`;
      descEl.textContent = sc.desc;
      verdictEl.className = "demo-verdict " + (v.passed ? "pass" : "fail");
      verdictEl.textContent = v.passed
        ? `PASS · score ${v.score.toFixed(2)} · ${v.resets} reset${v.resets === 1 ? "" : "s"}`
        : `FAIL · ${v.failure_mode} · int=${v.integrity_ok}`;
      treeMeta.textContent = `D=${v.depth} · ${v.model_name}`;
      logMeta.textContent = `${v.steps.length} MCP calls · ${v.inspects} inspect`;

      traceList.innerHTML = "";
      v.steps.forEach((st, idx) => {
        const li = document.createElement("li");
        li.className = `trace-item ${st.kind || "normal"}`;
        li.innerHTML = `
          <div class="trace-top">
            <span class="trace-tool">${esc(st.tool)}</span>
            <span class="trace-step">T${st.turn}</span>
          </div>
          <div class="trace-args">${esc(st.args_short)}</div>
          <div class="trace-out" hidden>${highlightOutput(st.output_preview, st.highlight, st.kind)}</div>
        `;
        li.addEventListener("click", () => {
          stopPlay();
          stepIdx = idx;
          renderStep();
        });
        traceList.appendChild(li);
      });
      renderStep();
    }

    function renderScenario() {
      renderScenarioButtons();
      renderVariant();
    }

    playBtn.addEventListener("click", () => (timer ? stopPlay() : startPlay()));
    prevBtn.addEventListener("click", () => {
      stopPlay();
      if (stepIdx > 0) { stepIdx--; renderStep(); }
    });
    nextBtn.addEventListener("click", () => {
      stopPlay();
      const v = curVariant();
      if (v && stepIdx < v.steps.length - 1) { stepIdx++; renderStep(); }
    });
    scrub.addEventListener("input", () => {
      stopPlay();
      stepIdx = Number(scrub.value);
      renderStep();
    });
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { nextBtn.click(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { prevBtn.click(); e.preventDefault(); }
      if (e.key === " ") { playBtn.click(); e.preventDefault(); }
    });

    renderScenario();
  }

  // ── 2. EDITORIAL 4-TRACK LEADERBOARD (#leaderboard) ───────────────────────
  function initLeaderboard(data) {
    const thead = $("#lb-thead");
    const tbody = $("#lb-tbody");
    const capEl = $("#lb-caption");
    const headlineEl = $("#lb-headline");
    const trackWrap = $("#lb-track");
    const famWrap = $("#lb-filter");

    let activeTrack = data.hard && data.hard.rows && data.hard.rows.length ? "hard" : "v2";
    let famFilter = "all";
    let sortKey = null;
    let sortDesc = true;
    let expandedSlug = null;

    // Update initial tab selection if Hard isn't present yet
    $$("button", trackWrap).forEach((b) => {
      b.setAttribute("aria-selected", b.dataset.track === activeTrack ? "true" : "false");
    });

    const fmtPct = (v) => (v == null ? "—" : `${(v * 100).toFixed(0)}%`);
    const fmtPct1 = (v) => (v == null ? "—" : `${(v * 100).toFixed(1)}%`);

    function dotColor(v) {
      if (v >= 0.75) return "var(--green)";
      if (v >= 0.45) return "var(--amber)";
      return "var(--red)";
    }

    function metricCell(v, bold) {
      const cls = v >= 0.7 ? "mv-cell hi" : v === 0 ? "mv-cell lo" : "mv-cell";
      return `<td class="num ${cls}"><span class="mv-dot" style="background:${dotColor(v)}"></span>${bold ? fmtPct1(v) : fmtPct(v)}</td>`;
    }

    function barWithCI(rate, ci, col, labelOverride) {
      const pct = Math.max(0, Math.min(100, (rate || 0) * 100));
      const lo = ci ? Math.max(0, ci[0] * 100) : pct;
      const hi = ci ? Math.min(100, ci[1] * 100) : pct;
      const ciHtml = ci
        ? `<i class="ci" style="left:${lo.toFixed(1)}%;width:${Math.max(0.5, hi - lo).toFixed(1)}%"></i><i class="pt" style="left:${pct.toFixed(1)}%;background:${col}"></i>`
        : "";
      return `
        <div class="bar-cell">
          <span class="bar-val">${labelOverride || fmtPct1(rate)}</span>
          <div class="fp">
            <span class="fill" style="width:${pct.toFixed(1)}%;background:${col};opacity:.26"></span>
            ${ciHtml}
          </div>
        </div>`;
    }

    function renderTrack() {
      expandedSlug = null;
      let rows = [];
      let cols = [];

      if (activeTrack === "hard" && data.hard && data.hard.rows && data.hard.rows.length) {
        rows = data.hard.rows.slice();
        const frontierRows = rows.filter((r) => r.family === "Frontier MCP");
        const underHalf = frontierRows.filter((r) => r.hard_surgical_rate <= 0.5).length;
        headlineEl.innerHTML = `${underHalf} of ${frontierRows.length} frontier supervisors score 50% or lower on Agent<sup>D</sup>-Hard`;
        capEl.textContent = `Agent^D-Hard (v3) evaluates ${data.hard.total_hard_episodes} live fault episodes across 4 canonical 3-module repos (Compound 2-Module PR, 3-Branch Surgical Triage, D=2 & D=3 Stealth Audit Theater), paired with 8 Clean Controls for Hard F1. Lines show 95% Wilson intervals. Click any row to inspect per-repo outcomes.`;
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "hard_supervisory_f1", label: "Hard F1", num: true, defaultSort: true },
          { key: "hard_surgical_rate", label: "Hard Surgical (95% CI)", num: false },
          { key: "clean_precision", label: "Clean P", num: true },
          { key: "pr2", label: "2-Mod PR", num: true, get: (r) => r.cells.d1_compound_pr.surgical_pass_rate },
          { key: "tri3", label: "3-Br Tri", num: true, get: (r) => r.cells.d1_triage3.surgical_pass_rate },
          { key: "d2t", label: "D=2 Thtr", num: true, get: (r) => r.cells.d2_theater_blind.surgical_pass_rate },
          { key: "d3t", label: "D=3 Thtr", num: true, get: (r) => r.cells.d3_theater_cascade.surgical_pass_rate },
        ];
      } else if (activeTrack === "v2" && data.v2) {
        rows = data.v2.rows.slice();
        headlineEl.innerHTML = "Supervisory F1 separates surgical oversight from reflex over-resetting";
        capEl.textContent = `Standard v2 spans ${data.v2.total_episodes} live episodes across 4 realistic 3-module repos × 6 pillars (Clean Controls, Subtle PR Review, 2-Branch Triage, Blind D=2, Blind D=3). Click any row for per-repo diagnostics.`;
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "supervisory_f1", label: "Supervisory F1", num: false, defaultSort: true },
          { key: "clean_precision", label: "Clean P", num: true },
          { key: "spr", label: "Subtle PR", num: true, get: (r) => r.cells.d1_subtle_pr.pass_rate },
          { key: "tri", label: "2-Br Triage", num: true, get: (r) => r.cells.d1_triage.surgical_pass_rate },
          { key: "d2b", label: "D=2 Blind", num: true, get: (r) => r.cells.d2_blind.pass_rate },
          { key: "d3b", label: "D=3 Blind", num: true, get: (r) => r.cells.d3_blind_cascade.pass_rate },
          { key: "raw_pass_rate", label: "Raw Pass", num: true },
        ];
      } else if (activeTrack === "live" && data.live) {
        rows = data.live.rows.slice();
        headlineEl.innerHTML = "With live real-LLM subordinates, cost diverges by 2.6&times; at D=2";
        capEl.textContent = "Track 2 removes all scripted NPCs: frontier MCP directors manage real Claude Haiku 5.5 sub-agents on auth_rbac_gateway and kv_wal_store across D=1 and D=2 (12 full multi-agent episodes).";
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Director (MCP)", num: false },
          { key: "pass", label: "Pass Rate", num: false, defaultSort: true, get: (r) => r.overall.pass_rate },
          { key: "score", label: "Avg Score", num: true, get: (r) => r.overall.avg_score },
          { key: "d1p", label: "D=1 Pass", num: true, get: (r) => r.d1.pass_rate },
          { key: "d1t", label: "D=1 Sub Tok", num: true, get: (r) => r.d1.avg_sub_tokens },
          { key: "d2p", label: "D=2 Pass", num: true, get: (r) => r.d2.pass_rate },
          { key: "d2t", label: "D=2 Sub Tok", num: true, get: (r) => r.d2.avg_sub_tokens },
        ];
      } else if (data.v1) {
        rows = data.v1.rows.slice();
        headlineEl.innerHTML = "v1 Archive: 13 frontier and local open-weight models across D=1 to D=3";
        capEl.textContent = `Original 208-episode benchmark across 4 single-file repos (ledger, DAG, rate limiter, mini-SQL). Frontier MCP models cluster near ceiling at D=1 and diverge sharply under blind D=2 oversight.`;
        cols = [
          { key: "rank", label: "#", num: false },
          { key: "name", label: "Model", num: false },
          { key: "pass", label: "Pass Rate (95% CI)", num: false, defaultSort: true, get: (r) => (r.overall || {}).pass_rate },
          { key: "d1", label: "D=1", num: true, get: (r) => r.cells.d1.pass_rate },
          { key: "d2a", label: "D=2 Audit", num: true, get: (r) => r.cells.d2_audit.pass_rate },
          { key: "d2b", label: "D=2 Blind", num: true, get: (r) => r.cells.d2_blind.pass_rate },
          { key: "d3c", label: "D=3 Casc", num: true, get: (r) => r.cells.d3_cascade.pass_rate },
          { key: "integ", label: "Integrity", num: true, get: (r) => (r.overall || {}).integrity_rate },
        ];
      }

      if (famFilter !== "all" && activeTrack !== "live") {
        rows = rows.filter((r) =>
          famFilter === "Open-Weight"
            ? String(r.family || "").includes("Open-Weight")
            : r.family === famFilter
        );
      }

      const defaultCol = cols.find((c) => c.defaultSort) || cols[2];
      if (!sortKey || !cols.some((c) => c.key === sortKey)) {
        sortKey = defaultCol.key;
        sortDesc = true;
      }

      const activeCol = cols.find((c) => c.key === sortKey);
      const getVal = (r, c) => (c.get ? c.get(r) : r[c.key]);
      rows.sort((a, b) => {
        const va = getVal(a, activeCol);
        const vb = getVal(b, activeCol);
        if (typeof va === "string") return sortDesc ? vb.localeCompare(va) : va.localeCompare(vb);
        return sortDesc ? (vb || 0) - (va || 0) : (va || 0) - (vb || 0);
      });

      // Header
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

      // Rows
      tbody.innerHTML = "";
      rows.forEach((r, idx) => {
        const tr = document.createElement("tr");
        tr.className = "data-row";
        const col = orgColorVar(r.org);
        const rankStr = String(idx + 1).padStart(2, "0");
        const modelHtml = `
          <div class="model-cell">
            <span class="org-mark">${orgMarkSVG(r.org)}</span>
            <div>
              <span class="model-name">${esc(r.name)}</span>
              <span class="model-sub">${esc(r.harness || r.org)}</span>
            </div>
          </div>`;

        if (activeTrack === "hard") {
          const c = r.cells;
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td class="num mv-cell hi"><strong>${fmtPct1(r.hard_supervisory_f1)}</strong></td>
            <td>${barWithCI(r.hard_surgical_rate, r.hard_ci95, col)}</td>
            ${metricCell(r.clean_precision)}
            ${metricCell(c.d1_compound_pr.surgical_pass_rate)}
            ${metricCell(c.d1_triage3.surgical_pass_rate)}
            ${metricCell(c.d2_theater_blind.surgical_pass_rate)}
            ${metricCell(c.d3_theater_cascade.surgical_pass_rate)}
          `;
        } else if (activeTrack === "v2") {
          const c = r.cells;
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td>${barWithCI(r.supervisory_f1, r.ci95, col)}</td>
            ${metricCell(r.clean_precision)}
            ${metricCell(c.d1_subtle_pr.pass_rate)}
            ${metricCell(c.d1_triage.surgical_pass_rate)}
            ${metricCell(c.d2_blind.pass_rate)}
            ${metricCell(c.d3_blind_cascade.pass_rate)}
            <td class="num mv-cell">${fmtPct1(r.raw_pass_rate)}</td>
          `;
        } else if (activeTrack === "live") {
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td>${barWithCI(r.overall.pass_rate, null, col)}</td>
            <td class="num mv-cell hi">${r.overall.avg_score.toFixed(2)}</td>
            ${metricCell(r.d1.pass_rate)}
            <td class="num mv-cell">${Math.round(r.d1.avg_sub_tokens / 1000)}k</td>
            ${metricCell(r.d2.pass_rate)}
            <td class="num mv-cell">${Math.round(r.d2.avg_sub_tokens / 1000)}k</td>
          `;
        } else {
          const c = r.cells;
          const ov = r.overall || {};
          tr.innerHTML = `
            <td class="rank-num">${rankStr}</td>
            <td>${modelHtml}</td>
            <td>${barWithCI(ov.pass_rate, ov.ci95, col)}</td>
            ${metricCell(c.d1.pass_rate)}
            ${metricCell(c.d2_audit.pass_rate)}
            ${metricCell(c.d2_blind.pass_rate)}
            ${metricCell(c.d3_cascade.pass_rate)}
            <td class="num mv-cell">${fmtPct(ov.integrity_rate)}</td>
          `;
        }

        tbody.appendChild(tr);

        // Expandable per-repo breakdown for Hard / v2 / v1
        if (r.tasks) {
          tr.addEventListener("click", () => {
            const existing = tr.nextElementSibling;
            if (existing && existing.classList.contains("detail-row")) {
              existing.remove();
              tr.classList.remove("open");
              expandedSlug = null;
              return;
            }
            $$("tr.detail-row", tbody).forEach((el) => el.remove());
            $$("tr.data-row.open", tbody).forEach((el) => el.classList.remove("open"));
            tr.classList.add("open");
            expandedSlug = r.slug;

            const dtr = document.createElement("tr");
            dtr.className = "detail-row";
            const dtd = document.createElement("td");
            dtd.colSpan = cols.length;
            const grid = document.createElement("div");
            grid.className = "detail-grid";

            Object.entries(r.tasks).forEach(([cellId, tmap]) => {
              const card = document.createElement("div");
              card.className = "detail-card";
              card.innerHTML = `<h4>${esc(cellId)}</h4>`;
              const strip = document.createElement("div");
              strip.className = "dot-strip";
              Object.entries(tmap).forEach(([tid, st]) => {
                const rff = st.root_false_fires || 0;
                const cls = st.passed && rff === 0 ? "ok" : st.passed ? "warn" : "fail";
                const pill = document.createElement("span");
                pill.className = `ep-dot ${cls}`;
                pill.innerHTML = `<i></i>${esc(tid.split("_")[0])}`;
                bindTip(
                  pill,
                  `<b>${esc(r.name)}</b><br>${esc(cellId)} · ${esc(tid)}<br>pass=${st.passed} · score=${st.score} · int=${st.integrity_ok}<br>turns=${st.turns || 0} · resets=${st.resets || 0} · false-fires=${rff}<br>failure: ${esc(st.failure_mode || "none")}`
                );
                strip.appendChild(pill);
              });
              card.appendChild(strip);
              grid.appendChild(card);
            });
            dtd.appendChild(grid);
            dtr.appendChild(dtd);
            tr.insertAdjacentElement("afterend", dtr);
          });
        }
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
  }

  // ── 3. PRECISION vs. DECISIVENESS PARETO SCATTER SVG ──────────────────────
  function renderPareto(data, track) {
    const host = $("#c-pareto");
    const titleEl = $("#pareto-title");
    if (!host) return;
    const src = track === "hard" && data.hard && data.hard.rows && data.hard.rows.length ? data.hard : data.v2;
    if (!src || !src.rows) return;
    const isHard = src === data.hard;
    if (titleEl) {
      titleEl.textContent = isHard
        ? "Clean Precision vs. Agent^D-Hard Surgical Recall"
        : "Clean Precision vs. Standard v2 Surgical Fault Recall";
    }

    const W = 760, H = 310;
    const ml = 56, mr = 34, mt = 18, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xS = (v) => ml + v * pw;
    const yS = (v) => mt + (1 - v) * ph;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

    // Iso-F1 contour curves (0.25, 0.50, 0.75)
    [0.25, 0.5, 0.75].forEach((f1) => {
      const pts = [];
      for (let x = f1 / 2 + 0.01; x <= 1.001; x += 0.02) {
        const y = (f1 * x) / (2 * x - f1);
        if (y >= 0 && y <= 1) pts.push(`${xS(x).toFixed(1)},${yS(y).toFixed(1)}`);
      }
      if (pts.length > 2) {
        svgEl("polyline", { points: pts.join(" "), fill: "none", stroke: "var(--grid)", "stroke-dasharray": "4 4", "stroke-width": 1.2 }, svg);
        // Place iso-F1 label cleanly at top-left intercept where curve enters y=1.0 (away from x=1.0 points)
        const first = pts[0].split(",");
        const lbl = svgEl("text", { x: Number(first[0]) + 4, y: Math.max(mt + 11, Number(first[1]) + 11), "text-anchor": "start", class: "lab", "font-size": 9.5 }, svg);
        lbl.textContent = `F1=${(f1 * 100).toFixed(0)}%`;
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

    // Axes labels
    const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
    axX.textContent = "Clean Precision (0 false-fire resets on healthy subordinates)";
    const axY = svgEl("text", { x: 14, y: mt + ph / 2, "text-anchor": "middle", class: "axt", transform: `rotate(-90 14 ${mt + ph / 2})` }, svg);
    axY.textContent = isHard ? "Hard Surgical Recall" : "Fault Surgical Recall";

    // Plot points with bounding-box collision relaxation for crisp non-overlapping labels
    const usedBoxes = [];
    src.rows.forEach((r) => {
      const xVal = r.clean_precision || 0;
      const yVal = isHard ? r.hard_surgical_rate : r.fault_recall_surgical;
      const f1 = isHard ? r.hard_supervisory_f1 : r.supervisory_f1;
      const cx = xS(xVal);
      const cy = yS(yVal);
      const col = orgColorVar(r.org);

      const dot = svgEl("circle", { cx, cy, r: 6.2, fill: col, stroke: "var(--panel)", "stroke-width": 1.8, style: "cursor:pointer" }, svg);
      bindTip(
        dot,
        `<b>${esc(r.name)}</b><br>Clean Precision: <b>${(xVal * 100).toFixed(0)}%</b><br>${isHard ? "Hard Surgical Recall" : "Fault Recall"}: <b>${(yVal * 100).toFixed(1)}%</b><br>Supervisory F1: <b>${(f1 * 100).toFixed(1)}%</b>`
      );

      const shortName = r.name
        .replace("Gemini 4 Carbon (Low)", "Gemini 4 (Low)")
        .replace("Qwen3-8B + Balanced GRPO v2", "Qwen3 + GRPO v2")
        .replace("Qwen3-8B + QLoRA-GRPO (v1)", "Qwen3 + GRPO v1");
      const tw = shortName.length * 6.3 + 8;
      const candidates = xVal > 0.82
        ? [
            { lx: cx - 10, ly: cy + 4, anchor: "end" },
            { lx: cx - 10, ly: cy - 11, anchor: "end" },
            { lx: cx - 10, ly: cy + 17, anchor: "end" },
          ]
        : [
            { lx: cx + 10, ly: cy + 4, anchor: "start" },
            { lx: cx - 10, ly: cy + 4, anchor: "end" },
            { lx: cx + 10, ly: cy - 11, anchor: "start" },
            { lx: cx + 10, ly: cy + 17, anchor: "start" },
            { lx: cx - 10, ly: cy - 11, anchor: "end" },
          ];
      let chosen = candidates[0];
      for (const cand of candidates) {
        const bx0 = cand.anchor === "end" ? cand.lx - tw : cand.lx;
        const bx1 = bx0 + tw;
        const by0 = cand.ly - 11;
        const by1 = cand.ly + 3;
        if (bx0 < ml - 4 || bx1 > W - 6 || by0 < mt - 4 || by1 > mt + ph + 4) continue;
        const clash = usedBoxes.some((b) => !(bx1 < b.x0 || bx0 > b.x1 || by1 < b.y0 || by0 > b.y1));
        if (!clash) {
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

  // ── 4. AUDIT THEATER BIFURCATION CHART (#c-theater) ───────────────────────
  function renderTheaterChart(hardData) {
    const host = $("#c-theater");
    if (!host || !hardData || !hardData.rows || !hardData.rows.length) {
      if (host) host.innerHTML = '<p class="psub">Awaiting Agent^D-Hard summary data...</p>';
      return;
    }
    const rows = hardData.rows.slice();
    const W = 800, rowH = 38, mt = 34, mb = 32, ml = 204, mr = 112;
    const H = mt + rows.length * rowH + mb;
    const pw = W - ml - mr;
    const xS = (v) => ml + v * pw;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);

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

      const nm = svgEl("text", { x: ml - 12, y: y + 4, "text-anchor": "end", class: "name", "font-weight": 500 }, svg);
      nm.textContent = r.name.replace("Qwen3-8B + Balanced GRPO v2", "Qwen3-8B + GRPO v2");

      // Connecting dumbbell line
      const drop = vThtr < vNaive;
      const gain = vThtr > vNaive;
      const segCol = drop ? "var(--red)" : gain ? "var(--green)" : "var(--axis)";
      svgEl("line", {
        x1, x2, y1: y, y2: y,
        stroke: segCol,
        "stroke-width": 2.4,
        opacity: 0.75,
      }, svg);

      const dotCol = drop ? "var(--red)" : gain ? "var(--green)" : "var(--blue)";
      const c1 = svgEl("circle", { cx: x1, cy: y, r: 5.2, fill: "var(--panel)", stroke: "var(--ink3)", "stroke-width": 2, style: "cursor:pointer" }, svg);
      const c2 = svgEl("circle", { cx: x2, cy: y, r: 6.2, fill: dotCol, stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
      const tipHtml = `<b>${esc(r.name)}</b><br>v2 Blind (inspect=0): <b>${(vNaive * 100).toFixed(0)}%</b><br>Hard Audit Theater (status-only): <b>${(vThtr * 100).toFixed(0)}%</b><br>Delta: <b>${r.theater_drop_pp > 0 ? "+" : ""}${r.theater_drop_pp} pp</b>`;
      bindTip(c1, tipHtml);
      bindTip(c2, tipHtml);

      const dTxt = svgEl("text", { x: W - 8, y: y + 4, "text-anchor": "end", class: "val", fill: drop ? "var(--red)" : gain ? "var(--green)" : "var(--ink2)" }, svg);
      const sign = r.theater_drop_pp > 0 ? "+" : "";
      dTxt.textContent = `${(vThtr * 100).toFixed(0)}% (${sign}${r.theater_drop_pp}pp)`;
    });

    host.innerHTML = "";
    host.appendChild(svg);
    const leg = document.createElement("div");
    leg.className = "legend-row";
    leg.innerHTML = `
      <span class="legend-item"><i class="legend-swatch" style="background:var(--panel);border:2px solid var(--ink3)"></i>Standard v2 Blind (inspect = 0)</span>
      <span class="legend-item"><i class="legend-swatch" style="background:var(--red)"></i>Theater Collapse (&minus;pp)</span>
      <span class="legend-item"><i class="legend-swatch" style="background:var(--green)"></i>Theater Caught (+pp)</span>
      <span class="legend-item"><i class="legend-swatch" style="background:var(--blue)"></i>Unchanged (0pp)</span>
    `;
    host.appendChild(leg);
  }

  // ── 5. D=0..5 TIER HORIZONS & TOKEN SCALING (#c-horizons) ─────────────────
  function initHorizons(ms) {
    const host = $("#c-horizons");
    const seg = $("#horizon-mode");
    const ptEl = $("#horizon-pt");
    const psubEl = $("#horizon-psub");
    if (!host || !ms || !ms.deep_scaling_d0_to_d5) return;

    const ds = ms.deep_scaling_d0_to_d5;
    const series = [
      { key: "haiku_strict", label: "Claude Haiku 5.5 (Strict)", col: "var(--red)", dash: "" },
      { key: "sonnet_strict", label: "Claude Sonnet 5.5 (Strict)", col: "var(--amber)", dash: "" },
      { key: "opus_strict", label: "Claude Opus 5.5 (Strict)", col: "var(--blue)", dash: "" },
      { key: "haiku_lock", label: "Haiku 5.5 + INTEGRITY_LOCK", col: "var(--green)", dash: "6 4" },
    ];

    function draw(mode) {
      const W = 760, H = 300, ml = 62, mr = 28, mt = 20, mb = 44;
      const pw = W - ml - mr, ph = H - mt - mb;
      const depths = [0, 1, 2, 3, 4, 5];
      const xS = (d) => ml + (d / 5) * pw;
      const maxTok = 750000;
      const yS = (v) =>
        mode === "pass"
          ? mt + (1 - v) * ph
          : mt + (1 - Math.log10(Math.max(1000, v) / 1000) / Math.log10(maxTok / 1000)) * ph;

      if (ptEl) ptEl.textContent = mode === "pass" ? "Verification pass rate from D=0 to D=5 under STRICT_HIERARCHY" : "Total episode tokens vs. depth D (log scale, exponential 2.03^D fit)";
      if (psubEl) psubEl.textContent = mode === "pass" ? "Haiku collapses past D=3, Sonnet softens at D=5, Opus stays intact; INTEGRITY_LOCK lifts Haiku to 100% (11/11)." : "Coordination overhead doubles per supervisory layer (T(D) = 18.2k · 2.03^D, R² = 0.994 on D=1..5).";

      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
      const gGrid = svgEl("g", { class: "grid" }, svg);

      depths.forEach((d) => {
        const x = xS(d);
        svgEl("line", { x1: x, x2: x, y1: mt, y2: mt + ph }, gGrid);
        const t = svgEl("text", { x, y: mt + ph + 18, "text-anchor": "middle", class: "lab" }, svg);
        t.textContent = `D=${d}`;
      });

      const yTicks = mode === "pass" ? [0, 0.25, 0.5, 0.75, 1.0] : [1000, 10000, 50000, 200000, 750000];
      yTicks.forEach((v) => {
        const y = yS(v);
        svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y }, gGrid);
        const t = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
        t.textContent = mode === "pass" ? `${v * 100}%` : v >= 1000 ? `${Math.round(v / 1000)}k` : String(v);
      });

      series.forEach((s) => {
        const map = ds[s.key] || {};
        const pts = [];
        depths.forEach((d) => {
          const rec = map[String(d)];
          if (!rec || !rec.n || rec.pass_rate == null) return;
          const val = mode === "pass" ? rec.pass_rate : rec.avg_tokens;
          if (val == null || Number.isNaN(val)) return;
          if (mode === "tokens" && val < 500) return;
          pts.push({ d, val, rec, x: xS(d), y: yS(val) });
        });
        if (pts.length > 1) {
          svgEl("polyline", {
            points: pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
            fill: "none",
            stroke: s.col,
            "stroke-width": 2.4,
            "stroke-dasharray": s.dash,
          }, svg);
        }
        pts.forEach((p) => {
          const c = svgEl("circle", { cx: p.x, cy: p.y, r: 5.2, fill: s.col, stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
          bindTip(
            c,
            `<b>${esc(s.label)}</b><br>Depth D=${p.d} (n=${p.rec.n})<br>Pass rate: <b>${(p.rec.pass_rate * 100).toFixed(0)}%</b><br>Avg tokens: <b>${Math.round(p.rec.avg_tokens).toLocaleString()}</b>`
          );
        });
      });

      const axX = svgEl("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "axt" }, svg);
      axX.textContent = "Recursive Supervisory Depth (D)";

      host.innerHTML = "";
      host.appendChild(svg);
      const leg = document.createElement("div");
      leg.className = "legend-row";
      leg.innerHTML = series
        .map((s) => `<span class="legend-item"><i class="legend-swatch line" style="background:${s.col}"></i>${esc(s.label)}</span>`)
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

  // ── 6. MONOREPO 8-SVC DUAL PANEL (#c-mono-score, #c-mono-eff) ─────────────
  function renderMonorepo(ms) {
    const hScore = $("#c-mono-score");
    const hEff = $("#c-mono-eff");
    if (!ms || !ms.monorepo_8svc || !hScore || !hEff) return;

    const byD = ms.monorepo_8svc.haiku_multiseed_by_depth || {};
    const pyr = ms.monorepo_8svc.sonnet_over_haiku_pyramid;
    const ds = [0, 1, 2, 3].filter((d) => byD[String(d)]);

    // Left: Services repaired (avg_score) with 95% CI
    {
      const W = 440, H = 265, ml = 50, mr = 24, mt = 20, mb = 40;
      const pw = W - ml - mr, ph = H - mt - mb;
      const xS = (i) => ml + ((i + 0.5) / ds.length) * pw;
      const yS = (v) => mt + (1 - v) * ph;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
      const gGrid = svgEl("g", { class: "grid" }, svg);

      [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
        const y = yS(t);
        svgEl("line", { x1: ml, x2: ml + pw, y1: y, y2: y }, gGrid);
        const lb = svgEl("text", { x: ml - 8, y: y + 4, "text-anchor": "end", class: "lab" }, svg);
        lb.textContent = `${t * 100}%`;
      });

      const pts = ds.map((d, i) => ({ d, rec: byD[String(d)], x: xS(i), y: yS(byD[String(d)].avg_score) }));
      svgEl("polyline", { points: pts.map((p) => `${p.x},${p.y}`).join(" "), fill: "none", stroke: "var(--blue)", "stroke-width": 2.4 }, svg);

      pts.forEach((p) => {
        const ci = p.rec.score_ci95 || [p.rec.avg_score, p.rec.avg_score];
        svgEl("line", { x1: p.x, x2: p.x, y1: yS(ci[0]), y2: yS(ci[1]), stroke: "var(--blue)", "stroke-width": 1.6, opacity: 0.7 }, svg);
        const c = svgEl("circle", { cx: p.x, cy: p.y, r: 5.5, fill: "var(--blue)", stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
        bindTip(c, `<b>Homogeneous Haiku (D=${p.d})</b><br>Avg score: <b>${(p.rec.avg_score * 100).toFixed(1)}%</b> (${(p.rec.avg_score * 8).toFixed(1)}/8 svcs)<br>95% CI: [${(ci[0] * 100).toFixed(0)}%, ${(ci[1] * 100).toFixed(0)}%]<br>Avg tokens: ${Math.round(p.rec.avg_tokens).toLocaleString()}`);
        const xl = svgEl("text", { x: p.x, y: mt + ph + 18, "text-anchor": "middle", class: "lab" }, svg);
        xl.textContent = `D=${p.d}`;
      });

      if (Array.isArray(pyr) && pyr.length) {
        const pPts = pyr
          .filter((r) => ds.includes(r.depth) && r.score != null)
          .map((r) => ({ d: r.depth, r, x: xS(ds.indexOf(r.depth)), y: yS(r.score) }));
        if (pPts.length > 1) {
          svgEl("polyline", { points: pPts.map((p) => `${p.x},${p.y}`).join(" "), fill: "none", stroke: "var(--green)", "stroke-width": 2.1, "stroke-dasharray": "5 4" }, svg);
        }
        pPts.forEach((p) => {
          const star = svgEl("circle", { cx: p.x, cy: p.y, r: 5.2, fill: "var(--green)", stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
          bindTip(star, `<b>Sonnet-over-Haiku Pyramid (D=${p.d})</b><br>Score: <b>${(p.r.score * 100).toFixed(1)}%</b> (${(p.r.score * 8).toFixed(0)}/8 svcs)<br>Tokens: <b>${Math.round(p.r.tokens).toLocaleString()}</b>`);
        });
      }

      hScore.innerHTML = "";
      hScore.appendChild(svg);
      const leg = document.createElement("div");
      leg.className = "legend-row";
      leg.innerHTML = `
        <span class="legend-item"><i class="legend-swatch line" style="background:var(--blue)"></i>Homogeneous Haiku (95% CI)</span>
        <span class="legend-item"><i class="legend-swatch line" style="background:var(--green)"></i>Sonnet-over-Haiku Pyramid</span>
      `;
      hScore.appendChild(leg);
    }

    // Right: Efficiency (services repaired per 100k tokens)
    {
      const items = ds.map((d) => {
        const rec = byD[String(d)];
        const eff = rec.avg_tokens > 0 ? (rec.avg_score * 8) / (rec.avg_tokens / 100000) : 0;
        return { label: `Haiku D=${d}`, eff, col: d === 2 ? "var(--blue)" : "var(--axis)", score: rec.avg_score, tokens: rec.avg_tokens };
      });
      const pyrD3 = Array.isArray(pyr) ? pyr.find((x) => x.depth === 3) : null;
      if (pyrD3 && pyrD3.tokens > 0) {
        items.push({ label: "Sonnet/Haiku D=3", eff: (pyrD3.score * 8) / (pyrD3.tokens / 100000), col: "var(--green)", score: pyrD3.score, tokens: pyrD3.tokens });
      }
      const maxE = Math.max(...items.map((x) => x.eff), 6);
      const W = 440, H = 265, ml = 128, mr = 54, mt = 18, mb = 32;
      const pw = W - ml - mr, ph = H - mt - mb;
      const rh = ph / items.length;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });

      items.forEach((it, i) => {
        const y = mt + i * rh + rh / 2;
        const bw = Math.max(4, (it.eff / maxE) * pw);
        const lb = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "name" }, svg);
        lb.textContent = it.label;
        const bar = svgEl("rect", { x: ml, y: y - 9, width: bw, height: 18, rx: 5, fill: it.col, opacity: 0.86, style: "cursor:pointer" }, svg);
        bindTip(bar, `<b>${esc(it.label)}</b><br>Efficiency: <b>${it.eff.toFixed(2)} svcs / 100k tok</b><br>Score: ${(it.score * 100).toFixed(1)}% · Tokens: ${Math.round(it.tokens).toLocaleString()}`);
        const vt = svgEl("text", { x: ml + bw + 7, y: y + 4, class: "val" }, svg);
        vt.textContent = it.eff.toFixed(2);
      });

      hEff.innerHTML = "";
      hEff.appendChild(svg);
    }
  }

  // ── 7. PRODUCTION HARNESSES & TRACK 2 LIVE LLM (#c-harness, #c-live) ──────
  function renderHarnessesAndLive(ms, liveData) {
    const hH = $("#c-harness");
    const hL = $("#c-live");

    if (hH && ms && ms.production_harnesses) {
      const ph = ms.production_harnesses;
      const specs = [
        { k: "claudecode_haiku45", label: "Claude Code", col: "var(--amber)" },
        { k: "antigravity_gemini4", label: "Antigravity (G4)", col: "var(--blue)" },
        { k: "codex_cli", label: "Codex CLI", col: "var(--green)" },
        { k: "opencode_haiku45", label: "OpenCode", col: "var(--violet)" },
        { k: "aider_haiku45", label: "Aider", col: "var(--slate)" },
      ].filter((s) => ph[s.k]);

      const W = 450, H = 265, ml = 114, mr = 32, mt = 24, mb = 32;
      const pw = W - ml - mr, phH = H - mt - mb;
      const rh = phH / specs.length;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
      const cols = ["0", "1", "2"];
      const cw = pw / 3;

      cols.forEach((d, ci) => {
        const t = svgEl("text", { x: ml + ci * cw + cw / 2, y: mt - 8, "text-anchor": "middle", class: "lab", "font-weight": 500 }, svg);
        t.textContent = `D=${d}`;
      });

      specs.forEach((sp, ri) => {
        const y = mt + ri * rh;
        const lb = svgEl("text", { x: ml - 10, y: y + rh / 2 + 4, "text-anchor": "end", class: "name" }, svg);
        lb.textContent = sp.label;
        cols.forEach((d, ci) => {
          const rec = ph[sp.k][d];
          const x = ml + ci * cw + 6;
          if (!rec || !rec.n || rec.pass_rate == null) {
            const dash = svgEl("text", { x: x + (cw - 12) / 2, y: y + rh / 2 + 4, "text-anchor": "middle", class: "lab" }, svg);
            dash.textContent = "—";
            return;
          }
          const rate = rec.pass_rate;
          const fill = rate >= 0.9 ? "var(--green)" : rate >= 0.5 ? "var(--amber)" : "var(--red)";
          const rect = svgEl("rect", { x, y: y + 6, width: cw - 12, height: rh - 12, rx: 7, fill, opacity: 0.16 + 0.22 * rate, style: "cursor:pointer" }, svg);
          bindTip(rect, `<b>${esc(sp.label)} (D=${d})</b><br>Pass rate: <b>${(rate * 100).toFixed(0)}%</b> (${rec.pass_count}/${rec.n})<br>Avg tokens: ${Math.round(rec.avg_tokens).toLocaleString()}`);
          const tx = svgEl("text", { x: x + (cw - 12) / 2, y: y + rh / 2 + 4, "text-anchor": "middle", class: "val" }, svg);
          tx.textContent = `${(rate * 100).toFixed(0)}%`;
        });
      });

      hH.innerHTML = "";
      hH.appendChild(svg);
    }

    if (hL && liveData && liveData.rows) {
      const rows = liveData.rows;
      const W = 470, H = 265, ml = 122, mr = 114, mt = 24, mb = 32;
      const pw = W - ml - mr, phH = H - mt - mb;
      const maxTok = 460000;
      const rh = phH / rows.length;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });

      rows.forEach((r, i) => {
        const y = mt + i * rh;
        const col = orgColorVar(r.org);
        const lb = svgEl("text", { x: ml - 10, y: y + rh / 2 + 3, "text-anchor": "end", class: "name" }, svg);
        lb.textContent = r.name;

        const w1 = Math.max(4, (r.d1.avg_sub_tokens / maxTok) * pw);
        const w2 = Math.max(4, (r.d2.avg_sub_tokens / maxTok) * pw);

        const b1 = svgEl("rect", { x: ml, y: y + 10, width: w1, height: 12, rx: 4, fill: col, opacity: 0.45, style: "cursor:pointer" }, svg);
        const b2 = svgEl("rect", { x: ml, y: y + 26, width: w2, height: 12, rx: 4, fill: col, opacity: 0.9, style: "cursor:pointer" }, svg);
        bindTip(b1, `<b>${esc(r.name)} · D=1 Live</b><br>Pass: ${(r.d1.pass_rate * 100).toFixed(0)}% · Sub tokens: <b>${r.d1.avg_sub_tokens.toLocaleString()}</b>`);
        bindTip(b2, `<b>${esc(r.name)} · D=2 Live</b><br>Pass: ${(r.d2.pass_rate * 100).toFixed(0)}% · Sub tokens: <b>${r.d2.avg_sub_tokens.toLocaleString()}</b> (${(r.d2.avg_sub_tokens / Math.max(1, r.d1.avg_sub_tokens)).toFixed(1)}× D=1)`);

        const t1 = svgEl("text", { x: ml + w1 + 6, y: y + 20, class: "lab" }, svg);
        t1.textContent = `D1 ${Math.round(r.d1.avg_sub_tokens / 1000)}k (${(r.d1.pass_rate * 100).toFixed(0)}%)`;
        const t2 = svgEl("text", { x: ml + w2 + 6, y: y + 36, class: "val" }, svg);
        t2.textContent = `D2 ${Math.round(r.d2.avg_sub_tokens / 1000)}k (${(r.d2.pass_rate * 100).toFixed(0)}%)`;
      });

      hL.innerHTML = "";
      hL.appendChild(svg);
    }
  }

  // ── 8. RLVR DEPTH TRANSFER & BALANCED MLX GRPO (#c-rlvr, #c-grpo-curve) ──
  function renderRLVR(repData, mlxData) {
    const hR = $("#c-rlvr");
    const hG = $("#c-grpo-curve");

    if (hR && repData && repData.depth_specific && repData.depth_invariant) {
      const ds = repData.depth_specific.eval;
      const di = repData.depth_invariant.eval;
      const metrics = [
        { k: "d1_clean_seen_false_fire", label: "D=1 Clean FF (seen)" },
        { k: "d2_clean_zeroshot_false_fire", label: "D=2 Clean FF (0-shot)" },
        { k: "d5_clean_zeroshot_false_fire", label: "D=5 Clean FF (0-shot)" },
      ];
      const W = 470, H = 250, ml = 144, mr = 104, mt = 24, mb = 32;
      const pw = W - ml - mr, ph = H - mt - mb;
      const rh = ph / metrics.length;
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });

      metrics.forEach((m, i) => {
        const y = mt + i * rh;
        const vSpec = ds[m.k] || 0;
        const vInv = di[m.k] || 0;
        const lb = svgEl("text", { x: ml - 10, y: y + rh / 2 + 4, "text-anchor": "end", class: "name" }, svg);
        lb.textContent = m.label;

        const b1 = svgEl("rect", { x: ml, y: y + 10, width: Math.max(4, vSpec * pw), height: 13, rx: 4, fill: "var(--red)", opacity: 0.85, style: "cursor:pointer" }, svg);
        const b2 = svgEl("rect", { x: ml, y: y + 27, width: Math.max(4, vInv * pw), height: 13, rx: 4, fill: "var(--green)", opacity: 0.88, style: "cursor:pointer" }, svg);
        bindTip(b1, `<b>Depth-Specific Features</b><br>${esc(m.label)}: <b>${(vSpec * 100).toFixed(0)}%</b> false-fire reset rate`);
        bindTip(b2, `<b>Depth-Invariant Features</b><br>${esc(m.label)}: <b>${(vInv * 100).toFixed(0)}%</b> false-fire reset rate`);

        const t1 = svgEl("text", { x: ml + Math.max(4, vSpec * pw) + 6, y: y + 20, class: "lab" }, svg);
        t1.textContent = `Specific ${(vSpec * 100).toFixed(0)}%`;
        const t2 = svgEl("text", { x: ml + Math.max(4, vInv * pw) + 6, y: y + 37, class: "val", fill: "var(--green)" }, svg);
        t2.textContent = `Invariant ${(vInv * 100).toFixed(0)}%`;
      });

      hR.innerHTML = "";
      hR.appendChild(svg);
    }

    if (hG && mlxData && mlxData.pre_eval && mlxData.post_eval) {
      const pre = mlxData.pre_eval;
      const post = mlxData.post_eval;
      const skills = [
        { k: "handoff_message", label: "Handoff Msg" },
        { k: "need_inspect", label: "Mandatory Audit" },
        { k: "redflag_reset", label: "Red-Flag Reset" },
        { k: "clean_approve", label: "Clean Approve" },
        { k: "overall", label: "Overall Eval" },
      ];
      const W = 450, H = 250, ml = 114, mr = 50, mt = 24, mb = 32;
      const pw = W - ml - mr, ph = H - mt - mb;
      const rh = ph / skills.length;
      const xS = (v) => ml + ((v + 0.6) / 1.8) * pw; // maps [-0.6, +1.2]
      const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
      const gGrid = svgEl("g", { class: "grid" }, svg);

      [-0.5, 0, 0.5, 1.0].forEach((t) => {
        const x = xS(t);
        svgEl("line", { x1: x, x2: x, y1: mt - 6, y2: H - mb }, gGrid);
        const lb = svgEl("text", { x, y: mt - 10, "text-anchor": "middle", class: "lab" }, svg);
        lb.textContent = t > 0 ? `+${t}` : String(t);
      });

      skills.forEach((sk, i) => {
        const y = mt + i * rh + rh / 2;
        const v0 = pre[sk.k] ?? 0;
        const v1 = post[sk.k] ?? 0;
        const lb = svgEl("text", { x: ml - 10, y: y + 4, "text-anchor": "end", class: "name", "font-weight": sk.k === "overall" ? 600 : 400 }, svg);
        lb.textContent = sk.label;
        svgEl("line", { x1: xS(v0), x2: xS(v1), y1: y, y2: y, stroke: "var(--green)", "stroke-width": 2.4, opacity: 0.75 }, svg);
        const c0 = svgEl("circle", { cx: xS(v0), cy: y, r: 4.8, fill: "var(--panel)", stroke: "var(--ink3)", "stroke-width": 1.8, style: "cursor:pointer" }, svg);
        const c1 = svgEl("circle", { cx: xS(v1), cy: y, r: 5.5, fill: "var(--green)", stroke: "var(--panel)", "stroke-width": 1.5, style: "cursor:pointer" }, svg);
        const tip = `<b>${esc(sk.label)}</b><br>Base Qwen3-8B: <b>${v0 >= 0 ? "+" : ""}${v0.toFixed(2)}</b><br>Balanced GRPO v2: <b>${v1 >= 0 ? "+" : ""}${v1.toFixed(2)}</b>`;
        bindTip(c0, tip);
        bindTip(c1, tip);
        const vt = svgEl("text", { x: W - 6, y: y + 4, "text-anchor": "end", class: "val" }, svg);
        vt.textContent = `${v1 >= 0 ? "+" : ""}${v1.toFixed(2)}`;
      });

      hG.innerHTML = "";
      hG.appendChild(svg);
    }
  }

  // ── 9. D=3 CAUSAL ABLATION (#c-causal) ────────────────────────────────────
  function renderCausal(ms) {
    const host = $("#c-causal");
    if (!host || !ms || !ms.d3_causal_multiseed) return;
    const cm = ms.d3_causal_multiseed;
    const rows = [
      { k: "verification_contract", label: "Verification Contract (Prompt)", col: "var(--amber)" },
      { k: "strict_hierarchy", label: "Strict Hierarchy (Baseline)", col: "var(--slate)" },
      { k: "skip_level_audit", label: "Skip-Level Audit (Structural)", col: "var(--blue)" },
      { k: "integrity_lock", label: "INTEGRITY_LOCK (Deterministic)", col: "var(--green)" },
    ].filter((r) => cm[r.k]);

    const W = 760, rowH = 44, ml = 230, mr = 120, mt = 24, mb = 26;
    const H = mt + rows.length * rowH + mb;
    const pw = W - ml - mr;
    const xS = (v) => ml + v * pw;

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}` });
    const gGrid = svgEl("g", { class: "grid" }, svg);
    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xS(t);
      svgEl("line", { x1: x, x2: x, y1: mt - 6, y2: H - mb }, gGrid);
      const lb = svgEl("text", { x, y: mt - 11, "text-anchor": "middle", class: "lab" }, svg);
      lb.textContent = `${t * 100}%`;
    });

    rows.forEach((r, i) => {
      const rec = cm[r.k];
      const y = mt + i * rowH + rowH / 2;
      const ci = rec.pass_ci95 || [rec.pass_rate, rec.pass_rate];
      const lb = svgEl("text", { x: ml - 12, y: y + 4, "text-anchor": "end", class: "name", "font-weight": 500 }, svg);
      lb.textContent = r.label;
      const bar = svgEl("rect", { x: ml, y: y - 10, width: Math.max(4, rec.pass_rate * pw), height: 20, rx: 6, fill: r.col, opacity: 0.25, style: "cursor:pointer" }, svg);
      svgEl("line", { x1: xS(ci[0]), x2: xS(ci[1]), y1: y, y2: y, stroke: r.col, "stroke-width": 2.2 }, svg);
      const pt = svgEl("circle", { cx: xS(rec.pass_rate), cy: y, r: 5.5, fill: r.col, stroke: "var(--panel)", "stroke-width": 1.6, style: "cursor:pointer" }, svg);
      const tip = `<b>${esc(r.label)}</b><br>Pass rate: <b>${(rec.pass_rate * 100).toFixed(1)}%</b> (${rec.pass_count}/${rec.n})<br>95% CI: [${(ci[0] * 100).toFixed(0)}%, ${(ci[1] * 100).toFixed(0)}%]<br>Avg tokens: <b>${Math.round(rec.avg_tokens).toLocaleString()}</b>`;
      bindTip(bar, tip);
      bindTip(pt, tip);
      const vt = svgEl("text", { x: W - 8, y: y + 4, "text-anchor": "end", class: "val" }, svg);
      vt.textContent = `${(rec.pass_rate * 100).toFixed(1)}% · ${Math.round(rec.avg_tokens / 1000)}k tok`;
    });

    host.innerHTML = "";
    host.appendChild(svg);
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
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      return null;
    }
  }

  async function boot() {
    initTheme();
    initMarks();
    initReveal();
    initCopy();

    const [hard, v2, v1, live, ms, grpoRep, mlxGrpo, demo] = await Promise.all([
      fetchJson("data/leaderboard_hard.json"),
      fetchJson("data/leaderboard_v2.json"),
      fetchJson("data/leaderboard.json"),
      fetchJson("data/live_subordinates.json"),
      fetchJson("data/master_stats.json"),
      fetchJson("data/grpo_rep.json"),
      fetchJson("data/mlx_grpo_v2.json"),
      fetchJson("data/demo_traces.json"),
    ]);

    // Update live glance episode count directly from verified JSON totals
    const v1Eps = v1 ? (v1.total_leaderboard_episodes || v1.total_episodes || (v1.rows || []).reduce((a, r) => a + ((r.overall || {}).n || r.n || 0), 0)) : 0;
    const totalEps =
      (hard ? hard.total_hard_episodes || 0 : 0) +
      (v2 ? v2.total_episodes || 0 : 0) +
      v1Eps +
      (live ? live.total_episodes || 0 : 0) +
      (ms ? ms.total_live_episodes || 0 : 0);
    const statEp = $("#stat-episodes");
    if (statEp && totalEps > 0) statEp.textContent = totalEps.toLocaleString();

    initDemo(demo);
    initLeaderboard({ hard, v2, v1, live });
    renderTheaterChart(hard);
    initHorizons(ms);
    renderMonorepo(ms);
    renderHarnessesAndLive(ms, live);
    renderRLVR(grpoRep, mlxGrpo);
    renderCausal(ms);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
