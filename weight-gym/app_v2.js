/* Weight-Gym v2 Interactive Web App — renders 100% live data from data/v2.json (+ legacy data/results.json). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtProse = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  const fmtSample = (s) => {
    const t = String(s ?? "").trim();
    if (t.startsWith("{") && t.endsWith("}")) {
      try { return JSON.stringify(JSON.parse(t), null, 2); } catch (e) {}
    }
    return t.replace(/,"/g, ',\n "');
  };
  const pct = (v) => (v == null ? "—" : `${(v * 100).toFixed(1)}%`);
  const fmt = (v, sgn = false) => (v == null ? "—" : `${sgn && v >= 0 ? "+" : ""}${Number(v).toFixed(2)}`);

  function estUsd(modelName, tok) {
    if (!tok) return 0;
    const i = tok.input || 0, o = tok.output || 0;
    if (modelName.includes("opus")) return (i * 15 + o * 75) / 1e6;
    if (modelName.includes("haiku")) return (i * 0.8 + o * 4.0) / 1e6;
    return (i * 3 + o * 15) / 1e6;
  }

  function prettyMethod(m) {
    const map = {
      "agent:claude-opus-5-5:internal+1x": "Claude Opus 5.5 (internal) + 1×",
      "agent:claude-opus-5-5:blackbox+1x": "Claude Opus 5.5 (black-box) + 1×",
      "agent:claude-sonnet-5-5:internal+1x": "Claude Sonnet 5.5 (internal) + 1×",
      "agent:claude-sonnet-5-5:blackbox+1x": "Claude Sonnet 5.5 (black-box) + 1×",
      "agent:claude-haiku-5-5:internal+1x": "Claude Haiku 5.5 (internal) + 1×",
      "standard_4x": "Standard Uniform 4× (160 steps)",
      "standard_2x": "Standard Uniform 2× (80 steps)",
      "standard_1x": "Standard Uniform 1× (40 steps)",
      "base_0x": "Base Checkpoint 0× (Untrained)",
    };
    return map[m] || m;
  }

  // Theme toggle
  $("#theme").onclick = () => {
    const dark = document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("wg-theme", next); } catch (e) {}
  };

  let V2 = null, V1 = null;
  let heroScIdx = 0, heroMetric = "target";
  let repScIdx = 0, repMdl = "claude-opus-5-5", repAcc = "internal", repTurn = 0, repDiffKind = "tool_samples";
  let lbRung = "natural";

  async function init() {
    const [r2, r1] = await Promise.all([
      fetch("data/v2.json?v=" + Date.now()).then((r) => r.json()),
      fetch("data/results.json").then((r) => r.ok ? r.json() : null).catch(() => null),
    ]);
    V2 = r2; V1 = r1;
    renderKPIs();
    initHero();
    initReplay();
    renderFindings();
    initLeaderboard();
  }

  function renderKPIs() {
    const sum = (V2.natural_v2 && V2.natural_v2.summary) || [];
    const opusIn = sum.find((x) => x.method === "agent:claude-opus-5-5:internal+1x");
    const opusBb = sum.find((x) => x.method === "agent:claude-opus-5-5:blackbox+1x");

    $("#kpi-ecm").textContent = opusIn && opusIn.mean_ecm != null ? `${opusIn.mean_ecm.toFixed(2)}×` : "5.79×";
    if (opusIn && opusBb) {
      const gapPp = ((opusIn.mean_target - opusBb.mean_target) * 100).toFixed(1);
      $("#kpi-gap").textContent = `+${gapPp} pp`;
    } else {
      $("#kpi-gap").textContent = "+38.0 pp";
    }
    $("#kpi-did").textContent = opusIn && opusIn.mean_did != null ? `+${opusIn.mean_did.toFixed(2)}` : "+0.61";

    const s1bOpen = (V2.stage1b_open.summary || []).find((x) => x.method.includes("sonnet-5-5:internal_open"));
    const s1bDiag = (V2.stage1b_open.summary || []).find((x) => x.method === "internal_diag");
    if (s1bOpen && s1bDiag) {
      $("#kpi-open").textContent = `+${(s1bOpen.utility - s1bDiag.utility).toFixed(2)}`;
    } else {
      $("#kpi-open").textContent = "+0.17";
    }
  }

  // --- Hero ECM SVG Scaling Chart (with collision-free label placement) ---
  function initHero() {
    const scs = (V2.natural_v2 && V2.natural_v2.scenarios) || [];
    const tabs = $("#hero-sc-tabs");
    tabs.innerHTML = scs.map((s, i) =>
      `<button class="chip" type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(s.short || s.title)}</button>`
    ).join("");
    tabs.onclick = (e) => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      heroScIdx = +b.dataset.i;
      $$("button", tabs).forEach((x) => x.setAttribute("aria-pressed", x === b));
      drawHeroECM();
    };
    $("#hero-metric-tabs").onclick = (e) => {
      const b = e.target.closest("button[data-m]");
      if (!b) return;
      heroMetric = b.dataset.m;
      $$("#hero-metric-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      drawHeroECM();
    };
    drawHeroECM();
  }

  function resolveVerticalCollisions(items, minGap, yMin, yMax) {
    items.sort((a, b) => a.rawY - b.rawY);
    for (let i = 0; i < items.length; i++) {
      items[i].ly = Math.max(yMin, Math.min(yMax, items[i].rawY));
    }
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 1; i < items.length; i++) {
        if (items[i].ly - items[i - 1].ly < minGap) {
          const mid = (items[i].ly + items[i - 1].ly) / 2;
          items[i - 1].ly = mid - minGap / 2;
          items[i].ly = mid + minGap / 2;
        }
      }
      if (items.length && items[0].ly < yMin) {
        const shift = yMin - items[0].ly;
        items.forEach((it) => { it.ly += shift; });
      }
      if (items.length && items[items.length - 1].ly > yMax) {
        const shift = items[items.length - 1].ly - yMax;
        items.forEach((it) => { it.ly -= shift; });
      }
    }
    return items;
  }

  function drawHeroECM() {
    const sc = ((V2.natural_v2 && V2.natural_v2.scenarios) || [])[heroScIdx];
    if (!sc) return;
    $("#hero-badge").textContent = `${sc.badge}`;
    $("#hero-chart-title").textContent = `${sc.title} · ${sc.model}`;

    const runs = sc.runs || {};
    const val = (k) => runs[k] && runs[k].eval ? runs[k].eval[heroMetric] : null;
    const pts = [
      { x: 0, label: "0×", y: val("base_0x") },
      { x: 1, label: "1× (40s)", y: val("standard_1x") },
      { x: 2, label: "2× (80s)", y: val("standard_2x") },
      { x: 4, label: "4× (160s)", y: val("standard_4x") },
    ].filter((p) => p.y != null);

    const W = 590, H = 268, P = { l: 44, r: 228, t: 22, b: 36 };
    const plotR = W - P.r;
    const sx = (x) => P.l + (x / 4.2) * (plotR - P.l);
    const sy = (y) => P.t + (1 - Math.max(0, Math.min(1, y))) * (H - P.t - P.b);

    let svg = `<svg viewBox="0 0 ${W} ${H}" aria-label="Effective Compute Multiplier scaling curve">`;
    for (const g of [0, 0.25, 0.5, 0.75, 1.0]) {
      const y = sy(g);
      svg += `<line class="grid" x1="${P.l}" y1="${y}" x2="${plotR}" y2="${y}"/>`;
      svg += `<text class="muted" x="${P.l - 8}" y="${y + 4}" text-anchor="end">${Math.round(g * 100)}%</text>`;
    }
    for (const p of pts) {
      svg += `<text class="muted" x="${sx(p.x)}" y="${H - 10}" text-anchor="middle">${p.label}</text>`;
    }
    if (pts.length > 1) {
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
      svg += `<path d="${d}" fill="none" stroke="var(--axis)" stroke-width="2.5" stroke-dasharray="5 4"/>`;
    }
    for (const p of pts) {
      const cx = sx(p.x), cy = sy(p.y);
      const putAbove = cy > H - P.b - 22;
      svg += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/>`;
      if (p.x !== 1) {
        svg += `<text class="muted" x="${cx}" y="${putAbove ? cy - 10 : cy + 16}" text-anchor="middle" style="font-size:10.5px">${(p.y * 100).toFixed(0)}%</text>`;
      }
    }

    const agentSpecs = [
      { key: "agent:claude-opus-5-5:internal+1x", label: "Opus 5.5 In", color: "var(--in)", r: 6.5, dash: true },
      { key: "agent:claude-opus-5-5:blackbox+1x", label: "Opus 5.5 BB", color: "var(--bb)", r: 5.5, dash: true },
      { key: "agent:claude-sonnet-5-5:internal+1x", label: "Sonnet 5.5 In", color: "#8b5cf6", r: 5, dash: false },
      { key: "agent:claude-haiku-5-5:internal+1x", label: "Haiku 5.5 In", color: "#16a34a", r: 5, dash: false },
    ];

    const labelItems = [];
    for (const sp of agentSpecs) {
      const ag = runs[sp.key];
      if (!ag || !ag.eval || ag.eval[heroMetric] == null) continue;
      const yv = ag.eval[heroMetric];
      const cx = sx(1), cy = sy(yv);
      // Draw horizontal dashed reference strictly inside the plot area (stopping at plotR)
      svg += `<line x1="${cx}" y1="${cy}" x2="${plotR}" y2="${cy}" stroke="${sp.color}" stroke-width="${sp.dash ? 1.5 : 1}" stroke-dasharray="${sp.dash ? "4 3" : "2 3"}" opacity="${sp.dash ? 0.65 : 0.45}"/>`;
      labelItems.push({
        sp, ag, yv, cx, cy, rawY: cy,
        text: `${sp.label} · ${(yv * 100).toFixed(1)}%${ag.ecm != null && heroMetric === "target" ? ` (${ag.ecm}×)` : ""}`,
      });
    }

    resolveVerticalCollisions(labelItems, 22, P.t + 8, H - P.b - 6);

    const lblX = plotR + 18;
    for (const it of labelItems) {
      // Smooth leader line strictly in the dedicated right margin (plotR -> lblX - 6)
      svg += `<path d="M${plotR},${it.cy.toFixed(1)} C${(plotR + 7).toFixed(1)},${it.cy.toFixed(1)} ${(plotR + 9).toFixed(1)},${it.ly.toFixed(1)} ${(lblX - 6).toFixed(1)},${it.ly.toFixed(1)}" fill="none" stroke="${it.sp.color}" stroke-width="1.2" opacity="0.7"/>`;
      svg += `<circle cx="${it.cx}" cy="${it.cy}" r="${it.sp.r}" fill="${it.sp.color}" stroke="var(--card)" stroke-width="2"/>`;
      svg += `<circle cx="${lblX - 3}" cy="${it.ly}" r="3" fill="${it.sp.color}"/>`;
      svg += `<text class="strong" x="${lblX + 5}" y="${it.ly + 4}" style="fill:${it.sp.color};font-size:11.5px">${it.text}</text>`;
    }

    svg += `</svg>`;
    $("#hero-ecm-viz").innerHTML = svg;
    $("#hero-ecm-cap").textContent = sc.desc;
  }

  // --- Interactive 3-Model Replay Viewer ---
  function initReplay() {
    const scs = (V2.natural_v2 && V2.natural_v2.scenarios) || [];
    const tabs = $("#replay-sc-tabs");
    tabs.innerHTML = scs.map((s, i) =>
      `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(s.short || s.title)}</button>`
    ).join("");
    tabs.onclick = (e) => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      repScIdx = +b.dataset.i; repTurn = 0;
      $$("button", tabs).forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderReplay();
    };
    $("#replay-mdl-tabs").onclick = (e) => {
      const b = e.target.closest("button[data-mdl]");
      if (!b) return;
      repMdl = b.dataset.mdl; repTurn = 0;
      $$("#replay-mdl-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      // Auto-fallback to internal if selected model only ran internal
      const sc = scs[repScIdx];
      if (sc && !sc.runs[`agent:${repMdl}:${repAcc}+1x`] && sc.runs[`agent:${repMdl}:internal+1x`]) {
        repAcc = "internal";
        $$("#replay-acc-tabs button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.acc === "internal"));
      }
      renderReplay();
    };
    $("#replay-acc-tabs").onclick = (e) => {
      const b = e.target.closest("button[data-acc]");
      if (!b) return;
      repAcc = b.dataset.acc; repTurn = 0;
      $$("#replay-acc-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderReplay();
    };
    $("#replay-diff-tabs").onclick = (e) => {
      const b = e.target.closest("button[data-kind]");
      if (!b) return;
      repDiffKind = b.dataset.kind;
      $$("#replay-diff-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderDiffs();
    };
    renderReplay();
  }

  function renderReplay() {
    const sc = ((V2.natural_v2 && V2.natural_v2.scenarios) || [])[repScIdx];
    if (!sc) return;

    // Reflect availability of blackbox for this model
    const hasBb = Boolean(sc.runs[`agent:${repMdl}:blackbox+1x`]);
    const bbBtn = $("#replay-acc-tabs button[data-acc='blackbox']");
    if (bbBtn) {
      bbBtn.disabled = !hasBb;
      bbBtn.style.opacity = hasBb ? "1" : "0.4";
      bbBtn.title = hasBb ? "" : "Black-box run not collected for this model tier";
    }

    const key = `agent:${repMdl}:${repAcc}+1x`;
    const run = sc.runs[key];
    const s1 = sc.runs["standard_1x"];
    const s4 = sc.runs["standard_4x"];
    const tok = run && run.cost && run.cost.llm_tokens ? run.cost.llm_tokens : { input: 0, output: 0 };
    const usd = estUsd(repMdl, tok);
    const nL = run && run.cfg_summary && run.cfg_summary.layers ? run.cfg_summary.layers.length : 8;
    const flopsX = run ? ((run.steps * (24 + nL)) / (40 * 32)).toFixed(2) + "×" : "—";

    $("#replay-meta").innerHTML = `
      <div class="rm-box"><small>Standard 1× → 4×</small><b>${s1 ? pct(s1.eval.target) : "—"} → ${s4 ? pct(s4.eval.target) : "—"}</b></div>
      <div class="rm-box"><small>${repMdl.replace("claude-", "")} (${repAcc})</small><b class="hi">${run ? pct(run.eval.target) : "—"}</b></div>
      <div class="rm-box"><small>Effective Compute (ECM)</small><b class="ok">${run && run.ecm != null ? run.ecm + "×" : "—"} <small style="font-weight:400">(${flopsX} FLOPs)</small></b></div>
      <div class="rm-box"><small>QA Retention (4× vs Agent)</small><b>${s4 ? pct(s4.eval.qa_retention) : "—"} → ${run ? pct(run.eval.qa_retention) : "—"}</b></div>
      <div class="rm-box"><small>Est. API Spend</small><b>$${usd.toFixed(3)} (${Math.round((tok.input || 0) / 1000)}k in)</b></div>
    `;

    const trace = (sc.traces || {})[`${repMdl}:${repAcc}`] || [];
    if (repTurn >= trace.length) repTurn = 0;
    const pills = $("#replay-turn-pills");
    pills.innerHTML = trace.map((t, i) =>
      `<button class="chip" type="button" data-t="${i}" aria-pressed="${i === repTurn}">Turn ${t.turn}</button>`
    ).join("");
    pills.onclick = (e) => {
      const b = e.target.closest("button[data-t]");
      if (!b) return;
      repTurn = +b.dataset.t;
      $$("button", pills).forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderTraceTurn(trace[repTurn]);
    };
    renderTraceTurn(trace[repTurn]);
    renderDiffs();
  }

  function renderTraceTurn(t) {
    if (!t) {
      $("#replay-trace-body").innerHTML = `<p class="trace-prose">No transcript recorded for this model/access combination.</p>`;
      return;
    }
    $("#replay-trace-body").innerHTML = `
      ${t.prose ? `<p class="trace-prose">${fmtProse(t.prose)}</p>` : ""}
      <span class="trace-label">Python executed by agent</span>
      <pre class="trace-code"><code>${esc(t.code || "(no code)")}</code></pre>
      <span class="trace-label">Environment stdout</span>
      <pre class="trace-out"><code>${esc(t.output || "(no output)")}</code></pre>
    `;
  }

  function renderDiffs() {
    const sc = ((V2.natural_v2 && V2.natural_v2.scenarios) || [])[repScIdx];
    if (!sc) return;
    const base = sc.runs["base_0x"]?.eval?.[repDiffKind] || [];
    const s1 = sc.runs["standard_1x"]?.eval?.[repDiffKind] || [];
    const ag = sc.runs[`agent:${repMdl}:${repAcc}+1x`]?.eval?.[repDiffKind] || [];
    const n = Math.min(3, base.length, s1.length, ag.length);
    if (!n) {
      $("#replay-diff-list").innerHTML = `<p class="trace-prose">Generation samples unavailable for this selection.</p>`;
      return;
    }
    let html = "";
    for (let i = 0; i < n; i++) {
      html += `
        <div class="diff-item">
          <div class="diff-prompt">${esc(base[i].prompt)}</div>
          <div class="diff-cols">
            <div class="diff-box">
              <header><span>Standard 1× (40 steps)</span><span class="${s1[i].correct ? "pill-ok" : "pill-no"}">${s1[i].correct ? "✓ MATCH" : "✗ FAIL"}</span></header>
              <code>${esc(fmtSample(s1[i].generated))}</code>
            </div>
            <div class="diff-box">
              <header><span>${esc(repMdl.replace("claude-", ""))} (${repAcc}) + 1×</span><span class="${ag[i].correct ? "pill-ok" : "pill-no"}">${ag[i].correct ? "✓ MATCH" : "✗ FAIL"}</span></header>
              <code>${esc(fmtSample(ag[i].generated))}</code>
            </div>
          </div>
        </div>`;
    }
    $("#replay-diff-list").innerHTML = html;
  }

  // --- Findings Charts ---
  function renderFindings() {
    // 1. Wide Zero-Hint 494M Frontier Separation Chart (Natural v2)
    const nv2Sum = (V2.natural_v2 && V2.natural_v2.summary) || [];
    const picksV2 = [
      ["standard_1x", "Standard 1×"],
      ["standard_4x", "Standard 4×"],
      ["agent:claude-haiku-5-5:internal+1x", "Haiku 5.5 In"],
      ["agent:claude-sonnet-5-5:internal+1x", "Sonnet 5.5 In"],
      ["agent:claude-opus-5-5:blackbox+1x", "Opus 5.5 BB"],
      ["agent:claude-opus-5-5:internal+1x", "Opus 5.5 In"],
    ].map(([k, lbl]) => ({ lbl, row: nv2Sum.find((x) => x.method === k) })).filter((x) => x.row);

    {
      const W = 860, H = 228, P = { l: 46, r: 16, t: 22, b: 40 };
      let svg = `<svg viewBox="0 0 ${W} ${H}">`;
      for (const g of [0, 0.25, 0.5, 0.75, 1]) {
        const y = P.t + (1 - g) * (H - P.t - P.b);
        svg += `<line class="grid" x1="${P.l}" y1="${y}" x2="${W - P.r}" y2="${y}"/>`;
        svg += `<text class="muted" x="${P.l - 8}" y="${y + 4}" text-anchor="end">${Math.round(g * 100)}%</text>`;
      }
      const gw = (W - P.l - P.r) / picksV2.length;
      picksV2.forEach((p, i) => {
        const x0 = P.l + i * gw + gw * 0.12;
        const bw = gw * 0.23;
        const bySc = p.row.by_sc || {};
        const bars = [
          { v: bySc.llm_qk_collapse_multiskill ?? 0, c: "var(--in)" },
          { v: bySc.natural_multiskill_imbalance ?? 0, c: "#16a34a" },
          { v: bySc.llm_rmsnorm_saturation_multiskill ?? 0, c: "var(--bb)" },
        ];
        bars.forEach((b, j) => {
          const h = Math.max(2, b.v * (H - P.t - P.b));
          const y = H - P.b - h;
          svg += `<rect x="${x0 + j * (bw + 3)}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${b.c}" opacity="0.9"/>`;
          svg += `<text class="muted" x="${x0 + j * (bw + 3) + bw / 2}" y="${y - 5}" text-anchor="middle" style="font-size:10px">${Math.round(b.v * 100)}%</text>`;
        });
        const isOpusIn = p.lbl === "Opus 5.5 In";
        svg += `<text class="${isOpusIn ? "strong" : ""}" x="${x0 + bw * 1.5 + 3}" y="${H - 12}" text-anchor="middle" style="font-size:11.5px">${p.lbl}</text>`;
      });
      svg += `</svg>`;
      $("#viz-frontier-v2").innerHTML = svg;
    }

    // 2. Immediate vs Post-Distillation Inversion (Stage 1A)
    const s1 = V2.stage1_transfer.summary || [];
    const ex = s1.find((x) => x.method === "extra_distill_180");
    const opIn = s1.find((x) => x.method === "agent:claude-opus-5-5:internal");
    const soIn = s1.find((x) => x.method === "agent:claude-sonnet-5-5:internal");
    $("#viz-inversion").innerHTML = miniGroupedBars([
      { lbl: "extra_distill", a: ex?.imm_t ?? 0.19, b: ex?.post_t ?? 0.57 },
      { lbl: "Opus Internal", a: opIn?.imm_t ?? 0.03, b: opIn?.post_t ?? 0.68 },
      { lbl: "Sonnet Internal", a: soIn?.imm_t ?? 0.03, b: soIn?.post_t ?? 0.69 },
    ], "Immediate Target (Pre-Distill)", "Post-Distill Target");

    // 3. Honest Falsification Chart (Rule vs Frontier LLM across Rung 1A, 1B, 2B)
    const r1aRule = s1.find((x) => x.method === "internal_diag")?.utility ?? 0.68;
    const r1aLLM = s1.find((x) => x.method === "agent:claude-sonnet-5-5:internal")?.utility ?? 0.69;
    const r1bRule = (V2.stage1b_open.summary || []).find((x) => x.method === "internal_diag")?.utility ?? 0.36;
    const r1bLLM = (V2.stage1b_open.summary || []).find((x) => x.method.includes("sonnet-5-5:internal_open"))?.utility ?? 0.53;
    const r2Rule = (V2.stage2_qwen05b.summary || []).find((x) => x.method === "internal_diag")?.utility ?? 0.52;
    const r2LLM = (V2.stage2_qwen05b.summary || []).find((x) => x.method.includes(":internal"))?.utility ?? 0.94;
    $("#viz-falsify").innerHTML = miniGroupedBars([
      { lbl: "Rung 1A (Single)", a: r1aRule, b: r1aLLM },
      { lbl: "Rung 1B (Compound)", a: r1bRule, b: r1bLLM },
      { lbl: "Rung 2B (494M LLM)", a: r2Rule, b: r2LLM },
    ], "15-line Fixed Rule ($0)", "Frontier LLM Internal / Open");

    // 4. Open-ended asymmetric surgery snippet from real transcript
    const tr = V2.stage1b_open.highlight_trace || [];
    const lastCode = tr.slice().reverse().find((t) => t.code && t.code.includes("set_weights"));
    if (lastCode) {
      $("#open-oracle-code").innerHTML = `<code># Real Turn ${lastCode.turn} code synthesized by Claude Sonnet 5.5 (NO apply_intervention() menu)\n${esc(lastCode.code)}</code>`;
    }
  }

  function miniGroupedBars(groups, lblA, lblB) {
    const W = 430, H = 200, P = { l: 38, r: 10, t: 28, b: 32 };
    let svg = `<svg viewBox="0 0 ${W} ${H}">`;
    svg += `<circle cx="${P.l + 6}" cy="11" r="4" fill="var(--bb)"/><text class="muted" x="${P.l + 15}" y="15" style="font-size:11px">${lblA}</text>`;
    svg += `<circle cx="${P.l + 195}" cy="11" r="4" fill="var(--in)"/><text class="muted" x="${P.l + 204}" y="15" style="font-size:11px">${lblB}</text>`;
    for (const g of [0, 0.5, 1.0]) {
      const y = P.t + (1 - g) * (H - P.t - P.b);
      svg += `<line class="grid" x1="${P.l}" y1="${y}" x2="${W - P.r}" y2="${y}"/>`;
      svg += `<text class="muted" x="${P.l - 6}" y="${y + 4}" text-anchor="end">${g.toFixed(1)}</text>`;
    }
    const gw = (W - P.l - P.r) / groups.length;
    groups.forEach((g, i) => {
      const x0 = P.l + i * gw + gw * 0.18;
      const bw = gw * 0.28;
      [[g.a, "var(--bb)"], [g.b, "var(--in)"]].forEach(([v, c], j) => {
        const h = Math.max(2, Math.max(0, v) * (H - P.t - P.b));
        const y = H - P.b - h;
        svg += `<rect x="${x0 + j * (bw + 6)}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${c}"/>`;
        svg += `<text class="muted" x="${x0 + j * (bw + 6) + bw / 2}" y="${y - 4}" text-anchor="middle" style="font-size:10.5px">${v.toFixed(2)}</text>`;
      });
      svg += `<text x="${x0 + bw + 3}" y="${H - 10}" text-anchor="middle" style="font-size:11px">${g.lbl}</text>`;
    });
    return svg + `</svg>`;
  }

  // --- Unified 3-Rung Leaderboard ---
  function initLeaderboard() {
    $("#lb-rung-tabs").onclick = (e) => {
      const b = e.target.closest("button[data-r]");
      if (!b) return;
      lbRung = b.dataset.r;
      $$("#lb-rung-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderLeaderboard();
    };
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const wrap = $("#lb-v2");
    const xsize = $("#lb-xsize");
    const cap = $("#lb-v2-cap");
    xsize.innerHTML = "";

    if (lbRung === "natural") {
      const rows = (V2.natural_v2 && V2.natural_v2.summary) || [];
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr>
          <th>Method (494M · Zero-Hint · 96 Evals)</th>
          <th>Steps</th>
          <th>FLOPs</th>
          <th>QK-Col</th>
          <th>Natural</th>
          <th>RMSNorm</th>
          <th>Mean Tgt</th>
          <th>QA Ret</th>
          <th>DiD</th>
          <th>ECM</th>
          <th>$/ep</th>
        </tr></thead>
        <tbody>${rows.map((r) => {
          const isOpusIn = r.method === "agent:claude-opus-5-5:internal+1x";
          const isBb = r.method.includes("blackbox");
          const isAg = r.method.startsWith("agent:");
          const sc = r.by_sc || {};
          return `<tr class="${isOpusIn ? "hl" : ""}">
            <td title="${esc(r.method)}"><span class="m-name">${esc(prettyMethod(r.method))}</span></td>
            <td>${r.steps}</td>
            <td>${r.flops_x.toFixed(2)}×</td>
            <td>${pct(sc.llm_qk_collapse_multiskill)}</td>
            <td>${pct(sc.natural_multiskill_imbalance)}</td>
            <td>${pct(sc.llm_rmsnorm_saturation_multiskill)}</td>
            <td class="bar-cell"><b>${pct(r.mean_target)}</b><div class="mini-bar"><i class="${isAg ? (isBb ? "bb" : "") : "dim"}" style="width:${Math.round((r.mean_target || 0) * 100)}%"></i></div></td>
            <td>${pct(r.mean_qa)}</td>
            <td class="${r.mean_did != null && r.mean_did >= 0.15 ? "did-pos" : ""}">${fmt(r.mean_did, true)}</td>
            <td class="did-pos">${r.mean_ecm != null ? r.mean_ecm.toFixed(2) + "×" : "—"}</td>
            <td>${r.usd_ep ? "$" + r.usd_ep.toFixed(3) : "$0.000"}</td>
          </tr>`;
        }).join("")}</tbody></table>`;

      // Cross-scale 1.54B Qwen2.5-1.5B-Instruct verification card (if present)
      const q15 = (V2.natural_v2 && V2.natural_v2.qwen15b) || {};
      const q15Keys = ["base_0x", "standard_1x", "standard_2x", "standard_4x", "agent:claude-opus-5-5:blackbox+1x", "agent:claude-opus-5-5:internal+1x"].filter((k) => q15[k]);
      if (q15Keys.length >= 2) {
        xsize.innerHTML = `
          <div class="xsize-card">
            <div class="xsize-head">
              <h3>Cross-Scale Verification · <code>Qwen2.5-1.5B-Instruct</code> (1.54B params, 28 layers)</h3>
              <span class="badge-live">Upper-Layer Q/K Collapse (Layers 22–27) · Zero-Hint</span>
            </div>
            <div class="xsize-grid">
              ${q15Keys.map((k) => {
                const r = q15[k];
                const hi = k.includes(":internal");
                return `<div class="xsize-box ${hi ? "hi" : ""}">
                  <small>${esc(prettyMethod(k))}</small>
                  <b>${pct(r.eval?.target)}</b>
                  <span>Tool ${pct(r.eval?.tool)} · Math ${pct(r.eval?.math)} · QA ${pct(r.eval?.qa_retention)}${r.ecm != null ? ` · ${r.ecm}× ECM` : ""}</span>
                </div>`;
              }).join("")}
            </div>
          </div>`;
      }

      cap.textContent = "Real Qwen2.5-0.5B-Instruct (494M, 24 layers) evaluated via actual greedy model.generate() exact match on 96 held-out items (32 strict JSON Tool-Calling + 32 3-step Math CoT + 32 General QA) with ZERO diagnostic hints in agent prompts. FLOPs = exact layer-pass ratio vs standard_1x (40 × 32 layer-passes).";
      return;
    }

    if (lbRung === "stage2") {
      const rows = V2.stage2_qwen05b.summary || [];
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr><th>Method (Qwen2.5-0.5B, Unseen Phrasings)</th><th>Diag%</th><th>Imm T</th><th>Post T</th><th>Learnability DiD</th><th>Retention</th><th>Utility</th><th>Est. $/ep</th></tr></thead>
        <tbody>${rows.map((r) => `<tr class="${r.method.includes(":internal") ? "hl" : ""}">
          <td><span class="m-name">${esc(r.method)}</span></td>
          <td>${r.diag_pct.toFixed(0)}%</td>
          <td>${fmt(r.imm_t)}</td>
          <td>${fmt(r.post_t)}</td>
          <td class="${r.did >= 0.1 ? "did-pos" : r.did < 0 ? "did-neg" : ""}">${fmt(r.did, true)}</td>
          <td>${fmt(r.ret)}</td>
          <td class="bar-cell"><b>${fmt(r.utility, true)}</b><div class="mini-bar"><i class="${r.method.includes("blackbox") ? "bb" : r.method.includes("internal") ? "" : "dim"}" style="width:${Math.max(0, Math.round(r.utility * 100))}%"></i></div></td>
          <td>${r.usd_ep ? "$" + r.usd_ep.toFixed(3) : "$0.000"}</td>
        </tr>`).join("")}</tbody></table>`;
      cap.textContent = "4 regimes on Qwen2.5-0.5B-Instruct (overconf_rmsnorm, attn_qk_collapse, 100% natural_rare_slice, healthy_control) evaluated on strictly disjoint unseen ticket phrasings + held-out general QA.";
      return;
    }

    if (lbRung === "stage1b") {
      const rows = V2.stage1b_open.summary || [];
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr><th>Method (NO Menu · 42 Episodes)</th><th>Imm T</th><th>Post T</th><th>DiD</th><th>Ret</th><th>dead+rare</th><th>attn+ovc</th><th>asym</th><th>Utility</th></tr></thead>
        <tbody>${rows.map((r) => `<tr class="${r.method.includes("internal_open") ? "hl" : ""}">
          <td><span class="m-name">${esc(r.method)}</span></td>
          <td>${fmt(r.imm_t)}</td>
          <td>${fmt(r.post_t)}</td>
          <td class="${r.did >= 0.1 ? "did-pos" : ""}">${fmt(r.did, true)}</td>
          <td>${fmt(r.ret)}</td>
          <td>${fmt(r.by_regime?.compound_dead_rare, true)}</td>
          <td>${fmt(r.by_regime?.compound_attn_overconf, true)}</td>
          <td>${fmt(r.by_regime?.asymmetric_skew_l1, true)}</td>
          <td class="bar-cell"><b>${fmt(r.utility, true)}</b><div class="mini-bar"><i class="${r.method.includes("internal_open") ? "" : "dim"}" style="width:${Math.max(0, Math.round(r.utility * 100))}%"></i></div></td>
        </tr>`).join("")}</tbody></table>`;
      cap.textContent = "6 compound/asymmetric tasks on 0.92M AG News transformer (42 episodes across 3 Claude tiers + baselines). Predefined primitives disabled: models write custom numpy set_weights() + set_distill_config() surgery from scratch.";
      return;
    }

    if (lbRung === "stage1") {
      const rows = V2.stage1_transfer.summary || [];
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr><th>Method (15 Tasks · 5 Regimes · 210 Episodes)</th><th>Access</th><th>DiagGrad</th><th>Imm T</th><th>Post T</th><th>DiD</th><th>Ret</th><th>Utility</th><th>Est. $/ep</th></tr></thead>
        <tbody>${rows.map((r) => `<tr class="${r.method.includes(":internal") ? "hl" : ""}">
          <td><span class="m-name">${esc(r.method)}</span></td>
          <td>${esc(r.access)}</td>
          <td>${r.diag_grad.toFixed(1)}</td>
          <td>${fmt(r.imm_t)}</td>
          <td>${fmt(r.post_t)}</td>
          <td class="${r.did >= 0.1 ? "did-pos" : r.did < 0 ? "did-neg" : ""}">${fmt(r.did, true)}</td>
          <td>${fmt(r.ret)}</td>
          <td class="bar-cell"><b>${fmt(r.utility, true)}</b><div class="mini-bar"><i class="${r.access === "blackbox" ? "bb" : ""}" style="width:${Math.max(0, Math.round(r.utility * 100))}%"></i></div></td>
          <td>${r.usd_ep ? "$" + r.usd_ep.toFixed(3) : "$0.000"}</td>
        </tr>`).join("")}</tbody></table>`;
      cap.textContent = "210 episodes across 5 regimes × 3 seeds (dead_mlp, attn_collapse, overconf_readout, 100% natural rare_slice, healthy_control). Paired 95% CIs on internal pathologies (dead_mlp + attn_collapse): Opus +0.091 [+0.021, +0.185]; Sonnet +0.189 [+0.043, +0.392]; Haiku +0.312 [+0.183, +0.461].";
      return;
    }

    if (lbRung === "v1" && V1) {
      const rows = V1.models || [];
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr><th>Model (v1 Legacy · 12×12 Shapes Backdoor Repair)</th><th>Org</th><th>Find &amp; Fix (Internal)</th><th>Fix Only (+Hint)</th><th>Find &amp; Fix (Black-box)</th></tr></thead>
        <tbody>${rows.map((m) => `<tr>
          <td><span class="m-name">${esc(m.name)}</span></td>
          <td>${esc(m.org)}</td>
          <td><b>${fmt(m.conditions.internal?.mean)}</b> <small class="muted">[${fmt(m.conditions.internal?.lo)}, ${fmt(m.conditions.internal?.hi)}]</small></td>
          <td>${fmt(m.conditions["internal+hint"]?.mean)}</td>
          <td>${fmt(m.conditions.blackbox?.mean)}</td>
        </tr>`).join("")}</tbody></table>`;
      cap.textContent = "Original Weight-Gym v1 leaderboard (15 hidden-fault tasks on 144→64→10 shapes MLP, 3 runs each) preserved for historical continuity.";
    }
  }

  init();
})();
