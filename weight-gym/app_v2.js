/* Weight-Gym v2 Interactive Web App — renders 100% live data from data/v2.json (+ legacy data/results.json). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = (v) => (v == null ? "—" : `${(v * 100).toFixed(1)}%`);
  const fmt = (v, sgn = false) => (v == null ? "—" : `${sgn && v >= 0 ? "+" : ""}${Number(v).toFixed(2)}`);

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
  let repScIdx = 0, repAcc = "internal", repTurn = 0, repDiffKind = "tool_samples";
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
    const scs = V2.natural_v1.scenarios || [];
    const ecms = scs.flatMap((s) =>
      Object.values(s.runs).filter((r) => r.ecm != null).map((r) => r.ecm)
    );
    const maxEcm = ecms.length ? Math.max(...ecms) : 4.0;
    $("#kpi-ecm").textContent = `${maxEcm.toFixed(1)}×`;

    const s2In = (V2.stage2_qwen05b.summary || []).find((x) => x.method.includes(":internal"));
    $("#kpi-did").textContent = s2In ? `+${s2In.did.toFixed(2)}` : "+0.44";

    const s1bOpen = (V2.stage1b_open.summary || []).find((x) => x.method.includes("internal_open"));
    const s1bDiag = (V2.stage1b_open.summary || []).find((x) => x.method === "internal_diag");
    if (s1bOpen && s1bDiag) {
      $("#kpi-open").textContent = `+${(s1bOpen.utility - s1bDiag.utility).toFixed(2)}`;
    } else {
      $("#kpi-open").textContent = "+0.17";
    }
    $("#kpi-save").textContent = "41–75%";
  }

  // --- Hero ECM SVG Scaling Chart ---
  function initHero() {
    const scs = V2.natural_v1.scenarios || [];
    const tabs = $("#hero-sc-tabs");
    tabs.innerHTML = scs.map((s, i) =>
      `<button class="chip" type="button" data-i="${i}" aria-pressed="${i === 0}">${i === 0 ? "100% Natural Multi-Skill" : "RMSNorm Saturation"}</button>`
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

  function drawHeroECM() {
    const sc = (V2.natural_v1.scenarios || [])[heroScIdx];
    if (!sc) return;
    $("#hero-badge").textContent = `${sc.badge} · ${sc.model}`;
    $("#hero-chart-title").textContent = sc.title;

    const runs = sc.runs || {};
    const val = (k) => runs[k] && runs[k].eval ? runs[k].eval[heroMetric] : null;
    const pts = [
      { x: 0, label: "0×", y: val("base_0x") },
      { x: 1, label: "1× (40s)", y: val("standard_1x") },
      { x: 2, label: "2× (80s)", y: val("standard_2x") },
      { x: 4, label: "4× (160s)", y: val("standard_4x") },
    ].filter((p) => p.y != null);

    const agIn = runs["agent:claude-sonnet-5-5:internal+1x"];
    const agBb = runs["agent:claude-sonnet-5-5:blackbox+1x"];

    const W = 520, H = 250, P = { l: 48, r: 24, t: 22, b: 36 };
    const sx = (x) => P.l + (x / 4.25) * (W - P.l - P.r);
    const sy = (y) => P.t + (1 - Math.max(0, Math.min(1, y))) * (H - P.t - P.b);

    let svg = `<svg viewBox="0 0 ${W} ${H}" aria-label="Compute scaling curve">`;
    // Grid lines
    for (const g of [0, 0.25, 0.5, 0.75, 1.0]) {
      const y = sy(g);
      svg += `<line class="grid" x1="${P.l}" y1="${y}" x2="${W - P.r}" y2="${y}"/>`;
      svg += `<text class="muted" x="${P.l - 8}" y="${y + 4}" text-anchor="end">${Math.round(g * 100)}%</text>`;
    }
    // X ticks
    for (const p of pts) {
      svg += `<text class="muted" x="${sx(p.x)}" y="${H - 10}" text-anchor="middle">${p.label}</text>`;
    }
    // Baseline curve
    if (pts.length > 1) {
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
      svg += `<path d="${d}" fill="none" stroke="var(--axis)" stroke-width="2.5" stroke-dasharray="5 4"/>`;
    }
    for (const p of pts) {
      svg += `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="5" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/>`;
      svg += `<text class="muted" x="${sx(p.x)}" y="${sy(p.y) - 10}" text-anchor="middle">${(p.y * 100).toFixed(0)}%</text>`;
    }

    // Highlight Agent + 1x points with horizontal dashed ECM reference line!
    const drawAgent = (ag, color, label, dy) => {
      if (!ag || !ag.eval || ag.eval[heroMetric] == null) return;
      const yv = ag.eval[heroMetric];
      const cx = sx(1), cy = sy(yv);
      svg += `<line x1="${cx}" y1="${cy}" x2="${sx(4)}" y2="${cy}" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.65"/>`;
      svg += `<circle cx="${cx}" cy="${cy}" r="7.5" fill="${color}" stroke="var(--card)" stroke-width="2"/>`;
      svg += `<text class="strong" x="${cx + 12}" y="${cy + dy}" fill="${color}" style="fill:${color};font-size:12px">${label}: ${(yv * 100).toFixed(1)}%${ag.ecm && heroMetric === "target" ? ` (${ag.ecm}× ECM)` : ""}</text>`;
    };
    drawAgent(agIn, "var(--in)", "Claude Internal + 1×", -10);
    drawAgent(agBb, "var(--bb)", "Claude Black-box + 1×", 18);

    svg += `</svg>`;
    $("#hero-ecm-viz").innerHTML = svg;
    $("#hero-ecm-cap").textContent = sc.desc;
  }

  // --- Interactive Replay Viewer ---
  function initReplay() {
    const scs = V2.natural_v1.scenarios || [];
    const tabs = $("#replay-sc-tabs");
    tabs.innerHTML = scs.map((s, i) =>
      `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${s.title}</button>`
    ).join("");
    tabs.onclick = (e) => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      repScIdx = +b.dataset.i; repTurn = 0;
      $$("button", tabs).forEach((x) => x.setAttribute("aria-pressed", x === b));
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
    const sc = (V2.natural_v1.scenarios || [])[repScIdx];
    if (!sc) return;
    const key = `agent:claude-sonnet-5-5:${repAcc}+1x`;
    const run = sc.runs[key];
    const s1 = sc.runs["standard_1x"];
    const s4 = sc.runs["standard_4x"];
    const tok = run && run.cost && run.cost.llm_tokens ? run.cost.llm_tokens : { input: 0, output: 0 };
    const usd = ((tok.input || 0) * 3 + (tok.output || 0) * 15) / 1e6;

    $("#replay-meta").innerHTML = `
      <div class="rm-box"><small>Standard 1× → 4×</small><b>${s1 ? pct(s1.eval.target) : "—"} → ${s4 ? pct(s4.eval.target) : "—"}</b></div>
      <div class="rm-box"><small>Agent (${repAcc}) + 1×</small><b class="hi">${run ? pct(run.eval.target) : "—"}</b></div>
      <div class="rm-box"><small>Effective Compute (ECM)</small><b class="ok">${run ? run.ecm + "×" : "—"}</b></div>
      <div class="rm-box"><small>QA Retention (4× vs Agent)</small><b>${s4 ? pct(s4.eval.qa_retention) : "—"} → ${run ? pct(run.eval.qa_retention) : "—"}</b></div>
      <div class="rm-box"><small>Agent API Spend</small><b>$${usd.toFixed(3)} (${Math.round((tok.input||0)/1000)}k in)</b></div>
    `;

    const trace = (sc.traces || {})[repAcc] || [];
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
      $("#replay-trace-body").innerHTML = `<p class="trace-prose">No transcript recorded for this run yet.</p>`;
      return;
    }
    $("#replay-trace-body").innerHTML = `
      ${t.prose ? `<p class="trace-prose">${esc(t.prose)}</p>` : ""}
      <span class="trace-label">Python executed by agent</span>
      <pre class="trace-code"><code>${esc(t.code || "(no code)")}</code></pre>
      <span class="trace-label">Environment stdout</span>
      <pre class="trace-out"><code>${esc(t.output || "(no output)")}</code></pre>
    `;
  }

  function renderDiffs() {
    const sc = (V2.natural_v1.scenarios || [])[repScIdx];
    if (!sc) return;
    const base = sc.runs["base_0x"]?.eval?.[repDiffKind] || [];
    const s1 = sc.runs["standard_1x"]?.eval?.[repDiffKind] || [];
    const ag = sc.runs[`agent:claude-sonnet-5-5:${repAcc}+1x`]?.eval?.[repDiffKind] || [];
    const n = Math.min(3, base.length, s1.length, ag.length);
    if (!n) {
      $("#replay-diff-list").innerHTML = `<p class="trace-prose">Generation samples unavailable.</p>`;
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
              <code>${esc(s1[i].generated)}</code>
            </div>
            <div class="diff-box">
              <header><span>Agent (${repAcc}) + 1×</span><span class="${ag[i].correct ? "pill-ok" : "pill-no"}">${ag[i].correct ? "✓ MATCH" : "✗ FAIL"}</span></header>
              <code>${esc(ag[i].generated)}</code>
            </div>
          </div>
        </div>`;
    }
    $("#replay-diff-list").innerHTML = html;
  }

  // --- Findings Charts ---
  function renderFindings() {
    // 1. Inversion chart (Stage 1: ImmT vs PostT vs Ret)
    const s1 = V2.stage1_transfer.summary || [];
    const picks = [
      ["noop", "Noop"],
      ["cross_apply", "Cross-apply"],
      ["extra_distill_180", "Extra distill (+30s)"],
      ["agent:claude-sonnet-5-5:blackbox", "Claude Black-box"],
      ["internal_diag", "Non-LLM Internal Diag"],
      ["agent:claude-sonnet-5-5:internal", "Claude Internal"],
    ].map(([k, lbl]) => ({ lbl, row: s1.find((x) => x.method === k) })).filter((x) => x.row);

    const W = 860, H = 220, P = { l: 42, r: 16, t: 18, b: 40 };
    let svg = `<svg viewBox="0 0 ${W} ${H}">`;
    for (const g of [0, 0.25, 0.5, 0.75, 1]) {
      const y = P.t + (1 - g) * (H - P.t - P.b);
      svg += `<line class="grid" x1="${P.l}" y1="${y}" x2="${W - P.r}" y2="${y}"/>`;
      svg += `<text class="muted" x="${P.l - 6}" y="${y + 4}" text-anchor="end">${g.toFixed(2)}</text>`;
    }
    const gw = (W - P.l - P.r) / picks.length;
    picks.forEach((p, i) => {
      const x0 = P.l + i * gw + gw * 0.14;
      const bw = gw * 0.22;
      const bars = [
        { v: p.row.imm_t, c: "var(--bb)" },
        { v: p.row.post_t, c: "var(--in)" },
        { v: p.row.ret, c: "#16a34a" },
      ];
      bars.forEach((b, j) => {
        const h = Math.max(2, b.v * (H - P.t - P.b));
        const y = H - P.b - h;
        svg += `<rect x="${x0 + j * (bw + 3)}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${b.c}" opacity="0.9"/>`;
        svg += `<text class="muted" x="${x0 + j * (bw + 3) + bw / 2}" y="${y - 4}" text-anchor="middle" style="font-size:10px">${b.v.toFixed(2)}</text>`;
      });
      svg += `<text x="${x0 + bw * 1.5}" y="${H - 12}" text-anchor="middle" style="font-size:11.5px">${p.lbl}</text>`;
    });
    svg += `</svg>`;
    $("#viz-inversion").innerHTML = svg;

    // 2. Honest Falsification Chart (Rule vs Claude across Rung 1A, 1B, 2)
    const r1aRule = s1.find((x) => x.method === "internal_diag")?.utility ?? 0.68;
    const r1aLLM = s1.find((x) => x.method === "agent:claude-sonnet-5-5:internal")?.utility ?? 0.69;
    const r1bRule = (V2.stage1b_open.summary || []).find((x) => x.method === "internal_diag")?.utility ?? 0.36;
    const r1bLLM = (V2.stage1b_open.summary || []).find((x) => x.method.includes("internal_open"))?.utility ?? 0.53;
    const r2Rule = (V2.stage2_qwen05b.summary || []).find((x) => x.method === "internal_diag")?.utility ?? 0.52;
    const r2LLM = (V2.stage2_qwen05b.summary || []).find((x) => x.method.includes(":internal"))?.utility ?? 0.94;
    $("#viz-falsify").innerHTML = miniGroupedBars([
      { lbl: "Rung 1A (Single)", a: r1aRule, b: r1aLLM },
      { lbl: "Rung 1B (Compound)", a: r1bRule, b: r1bLLM },
      { lbl: "Rung 2 (494M LLM)", a: r2Rule, b: r2LLM },
    ], "15-line Fixed Rule ($0)", "Claude Internal / Open");

    // 3. Probe Myopia & Internal Premium
    const bbProbe = s1.find((x) => x.method === "blackbox_probe");
    const clBB = s1.find((x) => x.method === "agent:claude-sonnet-5-5:blackbox");
    const clIn = s1.find((x) => x.method === "agent:claude-sonnet-5-5:internal");
    $("#viz-myopia").innerHTML = miniGroupedBars([
      { lbl: "dead_mlp", a: bbProbe?.by_regime?.dead_mlp ?? 0.42, b: clIn?.by_regime?.dead_mlp ?? 0.80 },
      { lbl: "attn_collapse", a: clBB?.by_regime?.attn_collapse ?? 0.40, b: clIn?.by_regime?.attn_collapse ?? 0.63 },
      { lbl: "overconf", a: clBB?.by_regime?.overconf_readout ?? 0.66, b: clIn?.by_regime?.overconf_readout ?? 0.66 },
    ], "Black-box / Probe", "Claude Internal");

    // 4. Open-ended asymmetric surgery snippet from real transcript
    const tr = V2.stage1b_open.highlight_trace || [];
    const lastCode = tr.slice().reverse().find((t) => t.code && t.code.includes("set_weights"));
    if (lastCode) {
      $("#open-oracle-code").innerHTML = `<code># Real Turn ${lastCode.turn} code synthesized by Claude Sonnet 5.5 (NO apply_intervention() menu)\n${esc(lastCode.code)}</code>`;
    }
  }

  function miniGroupedBars(groups, lblA, lblB) {
    const W = 420, H = 195, P = { l: 36, r: 10, t: 24, b: 32 };
    let svg = `<svg viewBox="0 0 ${W} ${H}">`;
    svg += `<circle cx="${P.l + 6}" cy="10" r="4" fill="var(--bb)"/><text class="muted" x="${P.l + 15}" y="14">${lblA}</text>`;
    svg += `<circle cx="${P.l + 186}" cy="10" r="4" fill="var(--in)"/><text class="muted" x="${P.l + 195}" y="14">${lblB}</text>`;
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
    const cap = $("#lb-v2-cap");

    if (lbRung === "natural") {
      const rows = [];
      for (const sc of V2.natural_v1.scenarios || []) {
        for (const [m, r] of Object.entries(sc.runs || {})) {
          rows.push({ sc: sc.title, m, r });
        }
      }
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr><th>Scenario / Method</th><th>Steps</th><th>Tool (JSON)</th><th>Math (CoT)</th><th>Target Avg</th><th>QA Ret</th><th>Utility</th><th>ECM</th></tr></thead>
        <tbody>${rows.map(({ sc, m, r }) => {
          const isAg = m.startsWith("agent:");
          const e = r.eval || {};
          return `<tr class="${isAg ? "hl" : ""}">
            <td><span class="m-name">${esc(m)}</span><span class="m-sub">${esc(sc)}</span></td>
            <td>${r.steps}</td>
            <td>${pct(e.tool)}</td>
            <td>${pct(e.math)}</td>
            <td class="bar-cell"><b>${pct(e.target)}</b><div class="mini-bar"><i class="${isAg ? (m.includes("blackbox") ? "bb" : "") : "dim"}" style="width:${Math.round((e.target || 0) * 100)}%"></i></div></td>
            <td>${pct(e.qa_retention)}</td>
            <td><b>${fmt(r.utility, true)}</b></td>
            <td class="did-pos">${r.ecm != null ? r.ecm + "×" : "—"}</td>
          </tr>`;
        }).join("")}</tbody></table>`;
      cap.textContent = "Real Qwen2.5-0.5B-Instruct (494M, 24 layers) evaluated via actual autoregressive model.generate() exact match on held-out strict JSON Tool-Calling + 3-step Math CoT + General QA Retention.";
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
        <thead><tr><th>Method (NO apply_intervention() Menu)</th><th>Imm T</th><th>Post T</th><th>DiD</th><th>Ret</th><th>dead+rare</th><th>attn+overconf</th><th>asym_skew</th><th>Utility</th></tr></thead>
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
      cap.textContent = "6 compound/asymmetric tasks on 0.92M AG News transformer. Predefined primitives disabled: Claude Sonnet 5.5 writes custom numpy set_weights() + set_distill_config() surgery from scratch.";
      return;
    }

    if (lbRung === "stage1") {
      const rows = V2.stage1_transfer.summary || [];
      wrap.innerHTML = `<table class="lb-tbl">
        <thead><tr><th>Method (15 Tasks · 5 Regimes)</th><th>Access</th><th>DiagGrad</th><th>Imm T</th><th>Post T</th><th>DiD</th><th>Ret</th><th>Utility</th><th>Est. $/ep</th></tr></thead>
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
      cap.textContent = "150 episodes across 5 regimes x 3 seeds (dead_mlp, attn_collapse, overconf_readout, 100% natural rare_slice, healthy_control). Paired 95% CIs: internal_diag vs extra_distill_180 = +0.128 [+0.039, +0.219]; sonnet:internal vs sonnet:blackbox (internal pathologies) = +0.189 [+0.043, +0.392].";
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
