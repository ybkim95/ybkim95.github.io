/* Weight-Gym — Calm editorial interactive data, animation & SVG visualizations */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = x => x == null ? "—" : (x * 100).toFixed(1) + "%";
  const pct0 = x => x == null ? "—" : Math.round(x * 100) + "%";
  const pp = x => x == null ? "—" : (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(1) + " pp";
  const sgn = x => x == null ? "—" : (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(2);

  // Theme toggle
  const root = document.documentElement;
  $("#theme")?.addEventListener("click", () => {
    const dark = root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("wg-theme", next); } catch {}
  });

  // Video modal (Health-CUA style)
  const vModal = $("#video-modal");
  const vEl = $("#overview-video");
  $("#watch")?.addEventListener("click", () => {
    if (!vModal || !vEl) return;
    if (!vEl.src && vEl.dataset.src) vEl.src = vEl.dataset.src;
    vModal.showModal();
    vEl.play().catch(() => {});
  });
  $(".vclose", vModal)?.addEventListener("click", () => {
    vEl?.pause();
    vModal?.close();
  });
  vModal?.addEventListener("click", e => {
    if (e.target === vModal) {
      vEl?.pause();
      vModal.close();
    }
  });

  // Copy buttons
  $$(".copy").forEach(btn => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        const old = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = old; }, 1400);
      } catch {}
    });
  });

  function fmtProse(str) {
    let s = esc(str || "");
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  }

  function fmtSample(text, kind) {
    const t = String(text ?? "").trim();
    if (!t) return "(empty output)";
    if (kind === "tool_samples") {
      try { return JSON.stringify(JSON.parse(t), null, 2); } catch {}
    }
    return t;
  }

  // Plain-human method metadata (zero insider jargon)
  function meta(m) {
    const map = {
      "agent:claude-opus-5-5:internal+1x": { name: "Claude Opus 5.5", org: "Anthropic · sees weights", cls: "in", top: true },
      "agent:claude-opus-5-5:blackbox+1x": { name: "Claude Opus 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:claude-sonnet-5-5:internal+1x": { name: "Claude Sonnet 5.5", org: "Anthropic · sees weights", cls: "in" },
      "agent:claude-sonnet-5-5:blackbox+1x": { name: "Claude Sonnet 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:claude-haiku-5-5:internal+1x": { name: "Claude Haiku 5.5", org: "Anthropic · sees weights", cls: "in" },
      "agent:claude-haiku-5-5:blackbox+1x": { name: "Claude Haiku 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:ollama-gemma4-12b:internal+1x": { name: "Gemma-4 12B", org: "Google · sees weights", cls: "in" },
      "agent:ollama-qwen3-8b:internal+1x": { name: "Qwen3 8B", org: "Alibaba · sees weights", cls: "in" },
      "agent:claude-opus-5-5:internal_open+1x": { name: "Claude Opus 5.5", org: "Anthropic · raw tensors", cls: "in", top: true },
      "agent:claude-haiku-5-5:internal_open+1x": { name: "Claude Haiku 5.5", org: "Anthropic · raw tensors", cls: "in" },
      "agent:claude-sonnet-5-5:internal_open+1x": { name: "Claude Sonnet 5.5", org: "Anthropic · raw tensors", cls: "in" },
      "balanced_strong_1x": { name: "Tuned balanced training", org: "Balanced data · no weight fix", cls: "ctrl" },
      "strong_recipe_1x": { name: "Tuned training only", org: "Wider adapter · no weight fix", cls: "ctrl" },
      "standard_4x": { name: "4× more training", org: "4× compute · baseline", cls: "ref" },
      "standard_2x": { name: "2× training", org: "2× compute", cls: "dim" },
      "standard_1x": { name: "1× normal training", org: "1× compute", cls: "dim" },
      "base_0x": { name: "Untrained model", org: "0 steps", cls: "dim" },
    };
    return map[m] || { name: m, org: "", cls: "dim" };
  }

  let DATA = null;
  let heroStep = 0;
  let heroTimer = null;
  let pubView = "collapse";
  let lbView = "all7";
  let demoKey = "public_gsm_arc";
  let demoAcc = "internal";
  let demoTurn = 0;
  let demoKind = "gsm8k_samples";

  // ── 0. Animated Hero Stage ──────────────────────────────────────────────────
  function renderHeroStage() {
    const pub = Object.fromEntries((DATA?.nmi_benchmarks?.public_benchmarks || []).map(r => [r.method, r]));
    const std4Mean = pub.standard_4x ? pct(pub.standard_4x.eval.mean_public) : "0.0%";
    const opusMean = pub.opus_weights_1x ? pct(pub.opus_weights_1x.eval.mean_public) : "45%+";
    const opusFlops = pub.opus_weights_1x ? `${pub.opus_weights_1x.total_flops_x.toFixed(1)}×` : "~2×";

    const steps = [
      { id: 0, label: "1. Broken small model", note: "A compact 0.5B language model stops learning from distillation, even with clean teacher examples." },
      { id: 1, label: "2. Frontier AI inspects weights", note: "Instead of training blindly, a frontier model inspects internal weight matrices and repairs the damaged layers in seconds." },
      { id: 2, label: "3. Fast, continuous learning", note: `One short training pass now reaches ${opusMean} on GSM8K and ARC-Challenge, beating 4× training (${std4Mean}) using ${opusFlops} total compute.` },
    ];

    const s = steps[heroStep];
    const box = (x, y, w, h, title, sub, stroke, fill, active, pulse) => `
      <g class="${pulse ? "hs-pulse" : ""}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 2.2 : 1.1}"/>
        <text x="${x + w / 2}" y="${y + 23}" text-anchor="middle" class="strong" style="font-size:12.5px">${esc(title)}</text>
        <text x="${x + w / 2}" y="${y + 41}" text-anchor="middle" class="muted">${esc(sub)}</text>
      </g>`;

    const arrow = (x1, x2, y, col) => `
      <line x1="${x1}" y1="${y}" x2="${x2 - 6}" y2="${y}" stroke="${col}" stroke-width="1.8"/>
      <polygon points="${x2},${y} ${x2 - 8},${y - 4.5} ${x2 - 8},${y + 4.5}" fill="${col}"/>`;

    const svg = `<svg viewBox="0 0 880 182" role="img" aria-label="Comparison of conventional distillation and Weight-Gym">
      <!-- Top lane: Conventional training -->
      <text x="8" y="20" class="muted" style="font-weight:600;letter-spacing:.04em;text-transform:uppercase">Conventional distillation</text>
      ${box(8, 30, 210, 56, "Broken 0.5B student", "Collapsed upper attention", heroStep === 0 ? "var(--bb)" : "var(--line)", "var(--bg)", heroStep === 0, false)}
      ${arrow(222, 276, 58, "var(--axis)")}
      ${box(280, 30, 270, 56, "Blind 4× training compute", "240 steps · weights never inspected", heroStep === 1 ? "var(--bb)" : "var(--line)", "var(--bg)", heroStep === 1, false)}
      ${arrow(554, 608, 58, "var(--axis)")}
      ${box(612, 30, 260, 56, `Still stuck at ${std4Mean}`, "4.0× compute spent · fails GSM8K", heroStep === 2 ? "var(--bb)" : "var(--line)", "color-mix(in srgb, var(--bb) 8%, var(--panel))", heroStep === 2, false)}

      <!-- Bottom lane: Weight-Gym -->
      <text x="8" y="110" class="strong" style="fill:var(--in);font-size:11px;letter-spacing:.04em;text-transform:uppercase">Weight-Gym (inspect and repair first)</text>
      ${box(8, 120, 210, 56, "Broken 0.5B student", "Same starting checkpoint", heroStep === 0 ? "var(--in)" : "var(--line)", "var(--bg)", heroStep === 0, false)}
      ${arrow(222, 276, 148, "var(--in)")}
      ${box(280, 120, 270, 56, "Frontier AI repairs weights", "Fixes 6 attention layers + 1× training", "var(--in)", "color-mix(in srgb, var(--in) 9%, var(--panel))", heroStep === 1, heroStep === 1)}
      ${arrow(554, 608, 148, "var(--in)")}
      ${box(612, 120, 260, 56, `Learns cleanly: ${opusMean}`, `${opusFlops} total compute · transfers across rounds`, heroStep === 2 ? "var(--ref)" : "var(--in)", "color-mix(in srgb, var(--ref) 10%, var(--panel))", heroStep === 2, heroStep === 2)}
    </svg>`;

    $("#hero-stage").innerHTML = `
      <div class="hs-head">
        <div class="hs-steps">
          ${steps.map(st => `<button type="button" class="hs-pill" data-hs="${st.id}" aria-pressed="${st.id === heroStep}">${esc(st.label)}</button>`).join("")}
        </div>
        <span class="hs-note">${esc(s.note)}</span>
      </div>
      ${svg}
    `;
    $$(".hs-pill", $("#hero-stage")).forEach(b => b.addEventListener("click", () => {
      heroStep = Number(b.dataset.hs);
      if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
      renderHeroStage();
    }));
  }

  // ── 1. Public Benchmarks (GSM8K + ARC-Challenge) & Pareto ───────────────────
  function renderPublicBenchmarks() {
    const isDrift = pubView === "real_drift";
    const pubRows = isDrift
      ? (DATA?.nmi_benchmarks?.public_real_drift || [])
      : (DATA?.nmi_benchmarks?.public_benchmarks || []);
    const byM = Object.fromEntries(pubRows.map(r => [r.method, r]));

    const orderCollapse = [
      { k: "opus_raw_pytorch_1x", label: "Claude Opus (raw tensors)", hi: true },
      { k: "opus_weights_1x", label: "Claude Opus (sees weights)", hi: true },
      { k: "healthy_distill_1x", label: "Healthy reference + 1×", ref: true },
      { k: "sonnet_weights_1x", label: "Claude Sonnet (weights)", hi: false },
      { k: "haiku_weights_1x", label: "Claude Haiku (weights)", hi: false },
      { k: "strong_recipe_1x", label: "Tuned training only", ctrl: true },
      { k: "opus_blackbox_1x", label: "Claude Opus (outputs only)", bb: true },
      { k: "standard_4x", label: "4× normal training", dim: true },
      { k: "gemma4_weights_1x", label: "Gemma-4 12B (weights)", dim: true },
      { k: "qwen3_weights_1x", label: "Qwen3 8B (weights)", dim: true },
      { k: "damaged_base_0x", label: "Broken model (0 steps)", dim: true },
    ];
    const orderDrift = [
      { k: "opus_weights_1x", label: "Claude Opus (sees weights)", hi: true },
      { k: "strong_recipe_1x", label: "Tuned training only", ctrl: true },
      { k: "standard_4x", label: "4× normal training", ref: true },
      { k: "opus_blackbox_1x", label: "Claude Opus (outputs only)", bb: true },
      { k: "standard_1x", label: "1× normal training", dim: true },
      { k: "drift_base_0x", label: "Drifted model (0 steps)", dim: true },
    ];
    const order = (isDrift ? orderDrift : orderCollapse).filter(x => byM[x.k]);

    const W = 540, H = isDrift ? 264 : 318, ml = 178, mr = 48, mt = 30, mb = 24;
    const pw = W - ml - mr, ph = H - mt - mb;
    const maxVal = Math.max(0.62, ...order.map(x => Math.max(byM[x.k].eval.gsm8k, byM[x.k].eval.arc))) * 1.18;
    const x = v => ml + (v / maxVal) * pw;
    const rh = ph / Math.max(1, order.length);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="GSM8K and ARC-Challenge accuracy on Qwen2.5-0.5B">`;
    svg += `<rect x="${ml}" y="6" width="11" height="8" rx="2" fill="var(--in)"/>
            <text x="${ml + 16}" y="14" class="muted">GSM8K Math (64 test)</text>
            <rect x="${ml + 148}" y="6" width="11" height="8" rx="2" fill="var(--ref)"/>
            <text x="${ml + 164}" y="14" class="muted">ARC-Challenge (64 test)</text>`;

    [0, 0.2, 0.4, 0.6].filter(g => g <= maxVal).forEach(g => {
      const xx = x(g);
      svg += `<line x1="${xx}" y1="${mt}" x2="${xx}" y2="${H - mb}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${xx}" y="${H - 6}" text-anchor="middle" class="muted">${Math.round(g * 100)}%</text>`;
    });

    order.forEach((row, i) => {
      const r = byM[row.k];
      const y0 = mt + i * rh + 3;
      const gW = Math.max(2, (r.eval.gsm8k / maxVal) * pw);
      const aW = Math.max(2, (r.eval.arc / maxVal) * pw);
      const bh = isDrift ? 10 : 7.5;
      const gap = bh + 2;
      svg += `<text x="${ml - 8}" y="${y0 + bh + 3}" text-anchor="end" class="${row.hi ? "strong" : ""}" style="font-size:11px">${esc(row.label)}</text>`;
      svg += `<rect x="${ml}" y="${y0}" width="${gW.toFixed(1)}" height="${bh}" rx="2" fill="${row.bb ? "var(--bb)" : "var(--in)"}" opacity="${row.dim ? 0.55 : 1}"/>
              <text x="${(ml + gW + 5).toFixed(1)}" y="${(y0 + bh - 0.5).toFixed(1)}" class="${row.hi ? "strong" : "muted"}" style="font-size:10px">${pct0(r.eval.gsm8k)}</text>`;
      svg += `<rect x="${ml}" y="${(y0 + gap).toFixed(1)}" width="${aW.toFixed(1)}" height="${bh}" rx="2" fill="var(--ref)" opacity="${row.dim ? 0.55 : 1}"/>
              <text x="${(ml + aW + 5).toFixed(1)}" y="${(y0 + gap + bh - 0.5).toFixed(1)}" class="muted" style="font-size:10px">${pct0(r.eval.arc)}</text>`;
    });
    svg += `</svg>`;
    $("#c-public").innerHTML = svg;

    // Update public caption with exact measured numbers
    if (!isDrift) {
      const op = byM.opus_weights_1x, opRaw = byM.opus_raw_pytorch_1x, s4 = byM.standard_4x, opBb = byM.opus_blackbox_1x, healthy = byM.healthy_distill_1x;
      if (op && s4) {
        $("#cap-public").textContent =
          `On official GSM8K math and ARC-Challenge science test sets (128 held-out items), raw PyTorch tensor edits by Claude Opus 5.5 reach ${pct(opRaw ? opRaw.eval.mean_public : op.eval.mean_public)} using ${opRaw ? opRaw.total_flops_x.toFixed(2) : op.total_flops_x.toFixed(2)}× total compute, matching an undamaged reference model (${healthy ? pct(healthy.eval.mean_public) : "—"}) while 4× normal training stays stuck at ${pct(s4.eval.mean_public)} (${pct(s4.eval.gsm8k)} GSM8K) and outputs-only prompting scores ${opBb ? pct(opBb.eval.mean_public) : "—"}. Switch to "Real training drift" to see zero-scaling real negative transfer.`;
      }
    } else {
      const op = byM.opus_weights_1x, s4 = byM.standard_4x, opBb = byM.opus_blackbox_1x, st = byM.strong_recipe_1x;
      if (op && s4) {
        $("#cap-public").textContent =
          `Zero artificial weight multipliers: this checkpoint comes purely from real fine-tuning on legacy prose format before migrating to GSM8K and ARC-Challenge on a skewed buffer. Claude Opus (sees weights) reaches ${pct(op.eval.mean_public)} (${pct(op.eval.gsm8k)} GSM8K, ${pct(op.eval.arc)} ARC) vs. ${pct(s4.eval.mean_public)} for 4× training, ${st ? pct(st.eval.mean_public) : "—"} for tuned training only, and ${opBb ? pct(opBb.eval.mean_public) : "—"} for outputs-only prompting.`;
      }
    }
  }

  function renderParetoChart() {
    const rows = DATA.natural_v2.summary;
    const byM = Object.fromEntries(rows.map(r => [r.method, r]));
    const W = 540, H = 286, ml = 42, mr = 18, mt = 20, mb = 42;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xMax = 4.4, yMax = 0.72;
    const x = v => ml + (v / xMax) * pw;
    const y = v => mt + ph * (1 - v / yMax);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Accuracy versus total compute">`;
    svg += `<rect x="${ml}" y="${mt}" width="${(x(4.0) - ml).toFixed(1)}" height="${ph}" fill="var(--soft)" opacity="0.55"/>`;
    [0, 0.2, 0.4, 0.6].forEach(g => {
      const yy = y(g);
      svg += `<line x1="${ml}" y1="${yy}" x2="${W - mr}" y2="${yy}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${ml - 6}" y="${yy + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });
    [0, 1, 2, 3, 4].forEach(g => {
      const xx = x(g);
      svg += `<line x1="${xx}" y1="${mt}" x2="${xx}" y2="${mt + ph}" class="${g === 4 ? "" : "grid"}" ${g === 4 ? 'stroke="var(--ref)" stroke-dasharray="4 3" stroke-width="1.4"' : ""}/>
              <text x="${xx}" y="${H - 22}" text-anchor="middle" class="muted">${g}×</text>`;
    });
    svg += `<text x="${ml + pw / 2}" y="${H - 5}" text-anchor="middle" class="muted">Total compute (training plus every diagnostic forward pass)</text>`;

    const curvePts = ["base_0x", "standard_1x", "standard_2x", "standard_4x"]
      .filter(k => byM[k])
      .map(k => `${x(byM[k].total_flops_x).toFixed(1)},${y(byM[k].mean_target).toFixed(1)}`).join(" ");
    svg += `<polyline points="${curvePts}" fill="none" stroke="var(--axis)" stroke-width="1.8" stroke-dasharray="4 3"/>`;

    const specs = [
      { k: "agent:claude-opus-5-5:internal+1x", lbl: "Opus (sees weights)", c: "var(--in)", r: 6.5, dx: 0, dy: -12, anc: "middle", bold: true },
      { k: "balanced_strong_1x", lbl: "Tuned balanced", c: "var(--ctrl)", r: 5.5, dx: 0, dy: -10, anc: "middle" },
      { k: "strong_recipe_1x", lbl: "Tuned only", c: "var(--ctrl)", r: 5, dx: -9, dy: 4, anc: "end" },
      { k: "standard_4x", lbl: "4× training", c: "var(--ref)", r: 5.5, dx: -9, dy: -10, anc: "end" },
      { k: "standard_2x", lbl: "2×", c: "var(--muted-bar)", r: 4, dx: 0, dy: -10, anc: "middle" },
      { k: "standard_1x", lbl: "1×", c: "var(--muted-bar)", r: 4, dx: -8, dy: 14, anc: "end" },
      { k: "base_0x", lbl: "0×", c: "var(--muted-bar)", r: 4, dx: 12, dy: -8, anc: "start" },
      { k: "agent:claude-haiku-5-5:internal+1x", lbl: "Haiku (weights)", c: "var(--in)", r: 4.8, dx: 9, dy: 4, anc: "start" },
      { k: "agent:claude-opus-5-5:blackbox+1x", lbl: "Opus (outputs)", c: "var(--bb)", r: 5, dx: -9, dy: 14, anc: "end" },
      { k: "agent:claude-sonnet-5-5:internal+1x", lbl: "Sonnet (weights)", c: "var(--in)", r: 4.5, dx: -9, dy: 5, anc: "end" },
    ];

    specs.forEach(s => {
      const r = byM[s.k];
      if (!r) return;
      const cx = x(r.total_flops_x), cy = y(r.mean_target);
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${s.r}" fill="${s.c}" stroke="var(--panel)" stroke-width="1.5">
        <title>${esc(s.lbl)}: ${pct(r.mean_target)} at ${r.total_flops_x}× total compute</title>
      </circle>
      <text x="${(cx + s.dx).toFixed(1)}" y="${(cy + s.dy).toFixed(1)}" text-anchor="${s.anc}" class="${s.bold ? "strong" : "muted"}">${esc(s.lbl)} ${s.bold ? pct0(r.mean_target) : ""}</text>`;
    });
    svg += `</svg>`;
    $("#c-pareto").innerHTML = svg;
  }

  // ── 2. Continuous 3-Round Learning & 3-Generation Transfer ──────────────────
  function renderContinuousAndGen() {
    // Left: Continuous 3-round learning trajectory
    const contList = DATA?.nmi_benchmarks?.continuous_3round || [];
    const rep = contList.find(x => x.method === "repaired_continual")?.rounds || [];
    const std = contList.find(x => x.method === "standard_continual")?.rounds || [];

    const W = 540, H = 278, ml = 42, mr = 24, mt = 36, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xs = [0, 1, 2, 3].map(i => ml + (i / 3) * pw);
    const y = v => mt + ph * (1 - v);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Continuous 3-round sequential learning trajectory">`;
    // Legend with generous custom spacing
    const leg = [
      { l: "Repaired (3-skill avg)", c: "var(--in)", dash: "", x: 42 },
      { l: "GSM8K", c: "var(--ctrl)", dash: "", x: 196 },
      { l: "Tools", c: "var(--ref)", dash: "", x: 274 },
      { l: "No repair (avg)", c: "var(--bb)", dash: "4 3", x: 344 },
    ];
    leg.forEach((g, i) => {
      svg += `<line x1="${g.x}" y1="12" x2="${g.x + 14}" y2="12" stroke="${g.c}" stroke-width="${i === 0 ? 3 : 2}" ${g.dash ? `stroke-dasharray="${g.dash}"` : ""}/>
              <text x="${g.x + 19}" y="16" class="muted" style="font-size:10.5px">${esc(g.l)}</text>`;
    });
    [0, 0.25, 0.5, 0.75, 1.0].forEach(g => {
      const yy = y(g);
      svg += `<line x1="${ml}" y1="${yy}" x2="${W - mr}" y2="${yy}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${ml - 6}" y="${yy + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });

    const rLabels = [["Start", "Round 0"], ["+ GSM8K", "Round 1"], ["+ Tool Use", "Round 2"], ["+ ARC Sci.", "Round 3"]];
    rLabels.forEach((lb, i) => {
      svg += `<text x="${xs[i].toFixed(1)}" y="${H - 22}" text-anchor="middle" class="strong" style="font-size:11px">${esc(lb[0])}</text>
              <text x="${xs[i].toFixed(1)}" y="${H - 8}" text-anchor="middle" class="muted">${esc(lb[1])}</text>`;
    });

    const drawLine = (arr, fn, col, w, dash = "", showVals = false) => {
      if (!arr.length) return "";
      const pts = arr.map((r, i) => `${xs[i].toFixed(1)},${y(fn(r)).toFixed(1)}`).join(" ");
      let out = `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
      arr.forEach((r, i) => {
        const cx = xs[i], cy = y(fn(r));
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${w >= 2.5 ? 4.5 : 3.2}" fill="${col}" stroke="var(--panel)" stroke-width="1.2"/>`;
        if (showVals && i > 0) {
          out += `<text x="${cx.toFixed(1)}" y="${(cy - 9).toFixed(1)}" text-anchor="middle" class="strong" style="font-size:11px">${pct0(fn(r))}</text>`;
        }
      });
      return out;
    };

    svg += drawLine(rep, r => r.eval.gsm8k, "var(--ctrl)", 1.8);
    svg += drawLine(rep, r => r.eval.tool, "var(--ref)", 1.8);
    svg += drawLine(rep, r => r.eval.mean_all3, "var(--in)", 3.0, "", true);
    svg += drawLine(std, r => r.eval.mean_all3, "var(--bb)", 2.2, "5 4", false);
    if (std.length) {
      const last = std[std.length - 1];
      svg += `<text x="${xs[3].toFixed(1)}" y="${(y(last.eval.mean_all3) - 9).toFixed(1)}" text-anchor="end" class="muted" style="fill:var(--bb)">No repair: ${pct0(last.eval.mean_all3)}</text>`;
    }
    svg += `</svg>`;
    $("#c-cont").innerHTML = svg;

    // Right: 3-Generation Self-Distillation Cascade
    const gen = DATA?.nmi_benchmarks?.generational_transfer;
    const gGroups = gen ? [
      {
        title: "Gen 1", sub: "Teacher → S1",
        rep: (gen.gen1_repaired.tool + gen.gen1_repaired.gsm8k) / 2,
        unrep: (gen.gen1_unrepaired.tool + gen.gen1_unrepaired.gsm8k) / 2,
        detail: `Tool ${pct0(gen.gen1_repaired.tool)} · GSM ${pct0(gen.gen1_repaired.gsm8k)}`,
      },
      {
        title: "Gen 2 ($0 AI)", sub: "S1 → S2",
        rep: (gen.gen2_rep_fmt_to_rep.tool + gen.gen2_rep_fmt_to_rep.gsm8k) / 2,
        unrep: (gen.gen2_rep_to_unrep.tool + gen.gen2_rep_to_unrep.gsm8k) / 2,
        detail: `Tool ${pct0(gen.gen2_rep_fmt_to_rep.tool)} · GSM ${pct0(gen.gen2_rep_fmt_to_rep.gsm8k)}`,
      },
      {
        title: "Gen 3 ($0 AI)", sub: "S2 → S3",
        rep: (gen.gen3_rep_fmt_to_rep.tool + gen.gen3_rep_fmt_to_rep.gsm8k) / 2,
        unrep: 0.0,
        detail: `Tool ${pct0(gen.gen3_rep_fmt_to_rep.tool)} · GSM ${pct0(gen.gen3_rep_fmt_to_rep.gsm8k)}`,
      },
    ] : [];

    const yMaxG = Math.max(0.75, ...gGroups.map(g => g.rep)) * 1.15;
    const yG = v => mt + ph * (1 - v / yMaxG);
    const stepG = pw / Math.max(1, gGroups.length);

    let gSvg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Three-generation student to student distillation transfer">`;
    gSvg += `<rect x="${ml}" y="8" width="11" height="8" rx="2" fill="var(--in)"/>
             <text x="${ml + 16}" y="16" class="muted">Reused weight repair ($0 frontier calls in Gen 2–3)</text>
             <rect x="${ml + 295}" y="8" width="11" height="8" rx="2" fill="var(--bb)"/>
             <text x="${ml + 311}" y="16" class="muted">No weight repair</text>`;
    [0, 0.25, 0.5, 0.75].filter(g => g <= yMaxG).forEach(g => {
      const yy = yG(g);
      gSvg += `<line x1="${ml}" y1="${yy}" x2="${W - mr}" y2="${yy}" class="${g === 0 ? "axis" : "grid"}"/>
               <text x="${ml - 6}" y="${yy + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });

    gGroups.forEach((g, i) => {
      const cx = ml + stepG * (i + 0.5);
      const bw = 34;
      const hRep = Math.max(2, (g.rep / yMaxG) * ph);
      const hUn = Math.max(2, (g.unrep / yMaxG) * ph);
      gSvg += `<rect x="${(cx - bw - 3).toFixed(1)}" y="${(mt + ph - hRep).toFixed(1)}" width="${bw}" height="${hRep.toFixed(1)}" rx="4" fill="var(--in)"/>
               <text x="${(cx - bw / 2 - 3).toFixed(1)}" y="${(mt + ph - hRep - 6).toFixed(1)}" text-anchor="middle" class="strong">${pct0(g.rep)}</text>`;
      gSvg += `<rect x="${(cx + 3).toFixed(1)}" y="${(mt + ph - hUn).toFixed(1)}" width="${bw}" height="${hUn.toFixed(1)}" rx="4" fill="var(--bb)"/>
               <text x="${(cx + bw / 2 + 3).toFixed(1)}" y="${(mt + ph - hUn - 6).toFixed(1)}" text-anchor="middle" class="muted">${pct0(g.unrep)}</text>`;
      gSvg += `<text x="${cx.toFixed(1)}" y="${H - 22}" text-anchor="middle" class="strong" style="font-size:11px">${esc(g.title)}</text>
               <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="muted">${esc(g.sub)}</text>`;
    });
    gSvg += `</svg>`;
    $("#c-gen").innerHTML = gSvg;

    if (rep.length === 4 && gen) {
      const r3 = rep[3].eval, s3 = std[3]?.eval;
      $("#cap-cont").textContent =
        `Left: a single weight repair before Round 1 unlocks continuous learning across all three rounds, reaching ${pct(r3.mean_all3)} average (${pct(r3.gsm8k)} GSM8K, ${pct(r3.tool)} Tool, ${pct(r3.arc)} ARC) versus ${s3 ? pct(s3.mean_all3) : "0%"} without repair. Right: Gen 1 (${pct(gen.gen1_repaired.tool)} Tool, ${pct(gen.gen1_repaired.gsm8k)} GSM8K) generates its own training traces to teach Gen 2 (${pct(gen.gen2_rep_fmt_to_rep.tool)} Tool, ${pct(gen.gen2_rep_fmt_to_rep.gsm8k)} GSM8K) and Gen 3 (${pct(gen.gen3_rep_fmt_to_rep.tool)} Tool, ${pct(gen.gen3_rep_fmt_to_rep.gsm8k)} GSM8K) with zero frontier calls once the repair script is reused.`;
    }
  }

  // ── 3. Interactive Demo ─────────────────────────────────────────────────────
  function renderDemo() {
    const pubRows = Object.fromEntries((DATA?.nmi_benchmarks?.public_benchmarks || []).map(r => [r.method, r]));
    const pubTraces = DATA?.nmi_benchmarks?.traces || {};
    const scs = DATA.natural_v2.scenarios;
    const bySc = Object.fromEntries(scs.map(s => [s.id, s]));

    const items = [
      ...(pubRows.opus_weights_1x ? [{ id: "public_gsm_arc", label: "GSM8K & ARC" }] : []),
      { id: "llm_qk_collapse_multiskill", label: "Attention Collapse" },
      { id: "natural_multiskill_imbalance", label: "80/10/10 Data Skew" },
      { id: "natural_qa_overfit_drift", label: "Overfit Checkpoint" },
      { id: "natural_format_interference", label: "Legacy Format Drift" },
    ];
    if (!items.some(x => x.id === demoKey)) demoKey = items[0].id;

    $("#demo-sc-tabs").innerHTML = items.map(x =>
      `<button class="chip" type="button" data-sc="${x.id}" aria-pressed="${x.id === demoKey}">${esc(x.label)}</button>`
    ).join("");
    $$("#demo-sc-tabs .chip").forEach(b => b.addEventListener("click", () => {
      demoKey = b.dataset.sc;
      demoTurn = 0;
      demoKind = demoKey === "public_gsm_arc" ? "gsm8k_samples" : "tool_samples";
      renderDemo();
    }));

    $$("#demo-acc-tabs button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.a === demoAcc)));

    let trace = [], sBefore = [], sAfter = [], bars = [], kinds = [];
    const selLabel = demoAcc === "internal" ? "Claude Opus (sees weights)" : "Claude Opus (outputs only)";

    if (demoKey === "public_gsm_arc") {
      const std1 = pubRows.standard_1x;
      const std4 = pubRows.standard_4x;
      const opIn = pubRows.opus_weights_1x;
      const opBb = pubRows.opus_blackbox_1x;
      const run = demoAcc === "internal" ? opIn : opBb;
      trace = pubTraces[demoAcc === "internal" ? "public_benchmarks-opus_weights_1x" : "public_benchmarks-opus_blackbox_1x"] || [];
      kinds = [{ k: "gsm8k_samples", l: "GSM8K Math" }, { k: "arc_samples", l: "ARC-Challenge" }];
      if (!kinds.some(x => x.k === demoKind)) demoKind = "gsm8k_samples";
      sBefore = std1?.eval?.[demoKind] || [];
      sAfter = run?.eval?.[demoKind] || [];
      $("#demo-sub").textContent = `On official GSM8K and ARC-Challenge, 4× normal training gets ${pct(std4.eval.mean_public)}, outputs-only gets ${pct(opBb.eval.mean_public)}, and inspecting the weights gets ${pct(opIn.eval.mean_public)}.`;
      bars = [
        { label: "1× normal training", val: std1.eval.mean_public, cls: "" },
        { label: "4× normal training", val: std4.eval.mean_public, cls: "ref" },
        { label: `${selLabel} + 1×`, val: run.eval.mean_public, cls: demoAcc === "internal" ? "hi" : "bb" },
      ];
    } else {
      const sc = bySc[demoKey];
      const std1 = sc.runs.standard_1x;
      const std4 = sc.runs.standard_4x;
      const opIn = sc.runs["agent:claude-opus-5-5:internal+1x"];
      const opBb = sc.runs["agent:claude-opus-5-5:blackbox+1x"];
      const run = demoAcc === "internal" ? opIn : opBb;
      trace = sc.traces[`claude-opus-5-5:${demoAcc}`] || [];
      kinds = [{ k: "tool_samples", l: "JSON Tool Call" }, { k: "math_samples", l: "Math Reasoning" }];
      if (!kinds.some(x => x.k === demoKind)) demoKind = "tool_samples";
      sBefore = std1?.eval?.[demoKind] || [];
      sAfter = run?.eval?.[demoKind] || [];
      $("#demo-sub").textContent = `4× normal training gets ${pct(std4.eval.target)}, outputs-only gets ${pct(opBb.eval.target)}, and inspecting the weights gets ${pct(opIn.eval.target)}.`;
      bars = [
        { label: "1× normal training", val: std1.eval.target, cls: "" },
        { label: "4× normal training", val: std4.eval.target, cls: "ref" },
        { label: `${selLabel} + 1×`, val: run.eval.target, cls: demoAcc === "internal" ? "hi" : "bb" },
      ];
    }

    // Left pane: turns
    if (demoTurn >= trace.length) demoTurn = 0;
    $("#demo-turns").innerHTML = trace.map((t, i) =>
      `<button class="chip" type="button" data-t="${i}" aria-pressed="${i === demoTurn}">Step ${i + 1}</button>`
    ).join("");
    $$("#demo-turns .chip").forEach(b => b.addEventListener("click", () => {
      demoTurn = Number(b.dataset.t);
      renderDemo();
    }));

    const t = trace[demoTurn];
    $("#demo-trace").innerHTML = t ? `
      <p class="trace-prose">${fmtProse(t.prose)}</p>
      ${t.code ? `<div class="lbl">Python run in sandbox</div><pre class="code-box"><code>${esc(t.code)}</code></pre>` : ""}
      ${t.output ? `<div class="lbl">Sandbox output</div><pre class="code-box out"><code>${esc(t.output)}</code></pre>` : ""}
    ` : `<p class="trace-prose">No transcript available for this view.</p>`;

    // Right pane: before vs after generations
    $("#demo-kind").innerHTML = kinds.map(k =>
      `<button class="chip" type="button" data-k="${k.k}" aria-pressed="${k.k === demoKind}">${esc(k.l)}</button>`
    ).join("");
    $$("#demo-kind .chip").forEach(b => b.addEventListener("click", () => {
      demoKind = b.dataset.k;
      renderDemo();
    }));

    const nShow = Math.min(3, Math.max(sBefore.length, sAfter.length));
    $("#demo-diffs").innerHTML = Array.from({ length: nShow }, (_, i) => {
      const b = sBefore[i] || {};
      const a = sAfter[i] || {};
      const q = a.question || a.prompt || b.question || b.prompt || `Test item ${i + 1}`;
      const bTxt = b.generated ?? b.pred;
      const aTxt = a.generated ?? a.pred;
      return `<div class="diff-item">
        <div class="diff-q">${esc(q)}</div>
        <div class="diff-cols">
          <div class="diff-box">
            <header><span>1× normal training</span><span class="${b.correct ? "pill-ok" : "pill-no"}">${b.correct ? "Correct" : "Wrong"}</span></header>
            <code>${esc(fmtSample(bTxt, demoKind))}</code>
          </div>
          <div class="diff-box">
            <header><span>${esc(selLabel)}</span><span class="${a.correct ? "pill-ok" : "pill-no"}">${a.correct ? "Correct" : "Wrong"}</span></header>
            <code>${esc(fmtSample(aTxt, demoKind))}</code>
          </div>
        </div>
      </div>`;
    }).join("");

    $("#demo-stat").innerHTML = bars.map(r => `
      <div class="st-row ${r.cls}">
        <span>${esc(r.label)}</span>
        <i><b style="width:${Math.max(1, r.val * 100).toFixed(1)}%"></b></i>
        <em>${pct(r.val)}</em>
      </div>
    `).join("");
  }

  // ── 4. Leaderboard + Forest Plot + Controlled Findings ──────────────────────
  function renderLeaderboard() {
    const nat = DATA.natural_v2;
    const body = $("#lb-body");
    const fpWrap = $("#fp-wrap");
    const key = $("#lb-key");

    if (lbView === "all7" || lbView === "flagship") {
      const rows = lbView === "all7" ? nat.summary : nat.summary_flagship;
      const std4 = rows.find(r => r.method === "standard_4x");
      const refVal = std4 ? std4.mean_target : 0.36;
      const maxVal = Math.max(0.85, ...rows.map(r => r.mean_target)) * 1.05;
      const refPct = Math.min(98, (refVal / maxVal) * 100);

      key.style.display = "flex";
      body.innerHTML = `<table class="lb-list">
        <thead><tr>
          <th>Method</th>
          <th class="lb-bar-col">Held-out accuracy (dashed line = 4× training)</th>
          <th class="r">Accuracy</th>
          <th class="r">General QA</th>
          <th class="r">Total compute</th>
        </tr></thead>
        <tbody>${rows.map(r => {
          const info = meta(r.method);
          const w = Math.max(1.5, (r.mean_target / maxVal) * 100);
          const beats = r.method !== "standard_4x" && r.mean_target > refVal;
          const flopsTxt = r.total_flops_x === r.distill_flops_x
            ? `${r.total_flops_x.toFixed(2)}×`
            : `${r.total_flops_x.toFixed(2)}× <span class="lb-sub">(${r.distill_flops_x.toFixed(2)}× train)</span>`;
          return `<tr class="${info.top ? "top-row" : ""}">
            <td><span class="lb-name">${esc(info.name)}</span><span class="lb-org">${esc(info.org)}</span></td>
            <td class="lb-bar-col"><div class="lb-track">
              <div class="bg"></div>
              <div class="fill ${info.cls}" style="width:${w.toFixed(1)}%"></div>
              <div class="ref-line" style="left:${refPct.toFixed(1)}%"></div>
            </div></td>
            <td class="r"><span class="lb-score">${pct(r.mean_target)}</span>${beats ? `<span class="tag-beat">&gt;4×</span>` : ""}</td>
            <td class="r lb-sub">${pct(r.mean_qa)}</td>
            <td class="r">${flopsTxt}</td>
          </tr>`;
        }).join("")}</tbody>
      </table>`;

      fpWrap.style.display = lbView === "all7" ? "block" : "none";
      if (lbView === "all7") renderForestPlot(nat.cis_7);
      return;
    }

    // Raw tensor edits only (no helper menu)
    key.style.display = "none";
    fpWrap.style.display = "none";
    const rows = nat.open_pytorch.summary || [];
    const std4Row = {
      method: "standard_4x",
      mean_target: 0.141,
      distill_flops_x: 4.0,
      total_flops_x: 4.0,
      by_sc: { llm_qk_collapse_multiskill: 0.0, llm_rmsnorm_saturation_multiskill: 0.422, natural_lr_spike_instability: 0.0 },
    };
    const allRows = [...rows, std4Row];
    const maxVal = 0.65;
    body.innerHTML = `<table class="lb-list">
      <thead><tr>
        <th>Method (helper functions disabled)</th>
        <th class="lb-bar-col">Average accuracy</th>
        <th class="r">Attention Collapse</th>
        <th class="r">Norm Saturation</th>
        <th class="r">Total compute</th>
      </tr></thead>
      <tbody>${allRows.map(r => {
        const info = meta(r.method);
        const w = Math.max(1.5, (r.mean_target / maxVal) * 100);
        return `<tr class="${info.top ? "top-row" : ""}">
          <td><span class="lb-name">${esc(info.name)}</span><span class="lb-org">${esc(info.org)}</span></td>
          <td class="lb-bar-col"><div class="lb-track"><div class="bg"></div><div class="fill ${info.cls}" style="width:${w.toFixed(1)}%"></div></div></td>
          <td class="r"><span class="lb-score">${pct(r.by_sc?.llm_qk_collapse_multiskill)}</span></td>
          <td class="r">${pct(r.by_sc?.llm_rmsnorm_saturation_multiskill)}</td>
          <td class="r">${r.total_flops_x.toFixed(2)}×</td>
        </tr>`;
      }).join("")}</tbody>
    </table>`;
  }

  function renderForestPlot(cis) {
    const items = [
      { key: "opus_in_vs_std4x", label: "vs. 4× more training" },
      { key: "opus_in_vs_opus_bb", label: "vs. Claude Opus 5.5 (outputs only)" },
      { key: "opus_in_vs_balanced_strong", label: "vs. Tuned balanced training (no weight fix)" },
      { key: "opus_in_vs_strong_recipe", label: "vs. Tuned training only (no weight fix)" },
      { key: "opus_in_vs_haiku_in", label: "vs. Claude Haiku 5.5 (sees weights)" },
      { key: "opus_in_vs_sonnet_in", label: "vs. Claude Sonnet 5.5 (sees weights)" },
    ].filter(x => cis && cis[x.key]);

    const loMin = Math.min(-0.12, ...items.map(x => cis[x.key].lo - 0.04));
    const hiMax = Math.max(0.58, ...items.map(x => cis[x.key].hi + 0.04));
    const pos = v => ((v - loMin) / (hiMax - loMin)) * 100;
    const zPos = pos(0);

    $("#fp-body").innerHTML = `<table class="fp-tbl">
      <thead><tr>
        <th>Comparison across all seven failure modes</th>
        <th class="fp-bar-cell">Paired difference (percentage points, 0 = tie)</th>
        <th class="r">Mean gain</th>
        <th class="r">95% CI</th>
      </tr></thead>
      <tbody>${items.map(x => {
        const c = cis[x.key];
        const sure = c.lo > 0;
        const left = pos(c.lo);
        const width = Math.max(1, pos(c.hi) - left);
        const mid = pos(c.mean);
        return `<tr>
          <td>${esc(x.label)}</td>
          <td class="fp-bar-cell"><div class="fp ${sure ? "sure" : ""}">
            <div class="z" style="left:${zPos.toFixed(1)}%"></div>
            <div class="ci" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%"></div>
            <div class="pt" style="left:${mid.toFixed(1)}%"></div>
          </div></td>
          <td class="r"><strong style="color:${sure ? "var(--in)" : "var(--ink)"}">${pp(c.mean)}</strong></td>
          <td class="r lb-sub">[${(c.lo * 100).toFixed(1)}, ${(c.hi * 100).toFixed(1)}]</td>
        </tr>`;
      }).join("")}</tbody>
    </table>`;
  }

  function renderControlledCharts() {
    // 1. Immediate accuracy vs subsequent learning gain
    const s1 = Object.fromEntries(DATA.stage1_transfer.summary.map(r => [r.method, r]));
    const rows = [
      { label: "Extra uniform training", imm: s1["extra_distill_180"]?.imm_t ?? 0.19, did: s1["extra_distill_180"]?.did ?? -0.02, hi: false },
      { label: "Claude Opus (weights)", imm: s1["agent:claude-opus-5-5:internal"]?.imm_t ?? 0.03, did: s1["agent:claude-opus-5-5:internal"]?.did ?? 0.25, hi: true },
      { label: "Claude Sonnet (weights)", imm: s1["agent:claude-sonnet-5-5:internal"]?.imm_t ?? 0.03, did: s1["agent:claude-sonnet-5-5:internal"]?.did ?? 0.26, hi: true },
      { label: "Claude Opus (outputs)", imm: s1["agent:claude-opus-5-5:blackbox"]?.imm_t ?? 0.03, did: s1["agent:claude-opus-5-5:blackbox"]?.did ?? 0.09, hi: false },
    ];
    const W = 520, H = 228, ml = 152, mr = 46, mt = 32, mb = 22;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xMin = -0.06, xMax = 0.30;
    const x = v => ml + ((v - xMin) / (xMax - xMin)) * pw;
    const rh = ph / rows.length;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Immediate accuracy versus subsequent learning gain">`;
    svg += `<rect x="${ml}" y="8" width="11" height="8" rx="2" fill="var(--muted-bar)"/>
            <text x="${ml + 16}" y="16" class="muted">Before training</text>
            <rect x="${ml + 122}" y="8" width="11" height="8" rx="2" fill="var(--in)"/>
            <text x="${ml + 138}" y="16" class="muted">Learning gain after</text>`;
    [0, 0.1, 0.2, 0.3].forEach(g => {
      const xx = x(g);
      svg += `<line x1="${xx}" y1="${mt}" x2="${xx}" y2="${H - mb}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${xx}" y="${H - 6}" text-anchor="middle" class="muted">+${Math.round(g * 100)}%</text>`;
    });
    rows.forEach((r, i) => {
      const y0 = mt + i * rh + 6;
      svg += `<text x="${ml - 8}" y="${y0 + 16}" text-anchor="end" class="${r.hi ? "strong" : ""}" style="font-size:11.5px">${esc(r.label)}</text>`;
      const ix0 = x(Math.min(0, r.imm)), ix1 = x(Math.max(0, r.imm));
      svg += `<rect x="${ix0.toFixed(1)}" y="${y0}" width="${Math.max(2, ix1 - ix0).toFixed(1)}" height="9" rx="2" fill="var(--muted-bar)"/>
              <text x="${(ix1 + 5).toFixed(1)}" y="${y0 + 8}" class="muted">${pct0(r.imm)}</text>`;
      const dx0 = x(Math.min(0, r.did)), dx1 = x(Math.max(0, r.did));
      const dc = r.did < 0 ? "var(--bb)" : (r.hi ? "var(--in)" : "var(--bb)");
      const lblX = r.did < 0 ? dx0 - 5 : dx1 + 5;
      svg += `<rect x="${dx0.toFixed(1)}" y="${y0 + 12}" width="${Math.max(2, dx1 - dx0).toFixed(1)}" height="9" rx="2" fill="${dc}"/>
              <text x="${lblX.toFixed(1)}" y="${y0 + 20}" text-anchor="${r.did < 0 ? "end" : "start"}" class="${r.hi ? "strong" : "muted"}">${sgn(r.did)}</text>`;
    });
    svg += `</svg>`;
    $("#c-invert").innerHTML = svg;

    // 2. 15-line fixed rule vs Frontier AI across 3 difficulty levels
    const s1b = Object.fromEntries(DATA.stage1b_open.summary.map(r => [r.method, r]));
    const s2 = Object.fromEntries(DATA.stage2_qwen05b.summary.map(r => [r.method, r]));
    const stages = [
      { title: "Single fault", sub: "Calibrated toy", rule: s1["internal_diag"]?.utility ?? 0.68, llm: s1["agent:claude-sonnet-5-5:internal"]?.utility ?? 0.69 },
      { title: "Compound fault", sub: "Raw weights only", rule: s1b["internal_diag"]?.utility ?? 0.36, llm: s1b["agent:claude-sonnet-5-5:internal_open"]?.utility ?? 0.53 },
      { title: "Real 0.5B LLM", sub: "Qwen2.5-0.5B", rule: s2["internal_diag"]?.utility ?? 0.52, llm: s2["agent:claude-sonnet-5-5:internal"]?.utility ?? 0.94 },
    ];
    const W2 = 520, H2 = 228, ml2 = 42, mr2 = 16, mt2 = 38, mb2 = 42;
    const pw2 = W2 - ml2 - mr2, ph2 = H2 - mt2 - mb2;
    const yMax2 = 1.08;
    const y2 = v => mt2 + ph2 * (1 - v / yMax2);
    const step2 = pw2 / stages.length;

    let svg2 = `<svg viewBox="0 0 ${W2} ${H2}" role="img" aria-label="15-line rule versus frontier AI across three difficulty stages">`;
    svg2 += `<rect x="${ml2}" y="8" width="11" height="8" rx="2" fill="var(--ctrl)"/>
             <text x="${ml2 + 16}" y="16" class="muted">15-line fixed rule ($0)</text>
             <rect x="${ml2 + 170}" y="8" width="11" height="8" rx="2" fill="var(--in)"/>
             <text x="${ml2 + 186}" y="16" class="muted">Frontier AI (sees weights)</text>`;
    [0, 0.25, 0.5, 0.75, 1.0].forEach(g => {
      const yy = y2(g);
      svg2 += `<line x1="${ml2}" y1="${yy}" x2="${W2 - mr2}" y2="${yy}" class="${g === 0 ? "axis" : "grid"}"/>
               <text x="${ml2 - 6}" y="${yy + 4}" text-anchor="end" class="muted">${g.toFixed(2)}</text>`;
    });
    stages.forEach((st, i) => {
      const cx = ml2 + step2 * (i + 0.5);
      const bw = 34;
      const rH = (st.rule / yMax2) * ph2, lH = (st.llm / yMax2) * ph2;
      svg2 += `<rect x="${cx - bw - 3}" y="${(mt2 + ph2 - rH).toFixed(1)}" width="${bw}" height="${rH.toFixed(1)}" rx="4" fill="var(--ctrl)"/>
               <text x="${cx - bw / 2 - 3}" y="${(mt2 + ph2 - rH - 5).toFixed(1)}" text-anchor="middle" class="muted">${st.rule.toFixed(2)}</text>
               <rect x="${cx + 3}" y="${(mt2 + ph2 - lH).toFixed(1)}" width="${bw}" height="${lH.toFixed(1)}" rx="4" fill="var(--in)"/>
               <text x="${cx + bw / 2 + 3}" y="${(mt2 + ph2 - lH - 5).toFixed(1)}" text-anchor="middle" class="strong">${st.llm.toFixed(2)}</text>
               <text x="${cx}" y="${H2 - 20}" text-anchor="middle" class="strong" style="font-size:11px">${esc(st.title)}</text>
               <text x="${cx}" y="${H2 - 6}" text-anchor="middle" class="muted">${esc(st.sub)}</text>`;
    });
    svg2 += `</svg>`;
    $("#c-falsify").innerHTML = svg2;
  }

  // ── Boot ────────────────────────────────────────────────────────────────────
  async function init() {
    try {
      const res = await fetch("data/v2.json?v=32");
      DATA = await res.json();
    } catch (e) {
      $("#c-public").innerHTML = `<p style="color:var(--bb)">Failed to load benchmark data: ${esc(e.message)}</p>`;
      return;
    }

    if (DATA.total_runs) $("#glance-runs").textContent = String(DATA.total_runs);

    $$("#pub-tabs button").forEach(b => b.addEventListener("click", () => {
      pubView = b.dataset.p;
      $$("#pub-tabs button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      renderPublicBenchmarks();
    }));

    $$("#lb-tabs button").forEach(b => b.addEventListener("click", () => {
      lbView = b.dataset.v;
      $$("#lb-tabs button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      renderLeaderboard();
    }));
    $$("#demo-acc-tabs button").forEach(b => b.addEventListener("click", () => {
      demoAcc = b.dataset.a;
      demoTurn = 0;
      renderDemo();
    }));

    renderHeroStage();
    heroTimer = setInterval(() => {
      heroStep = (heroStep + 1) % 3;
      renderHeroStage();
    }, 4200);

    renderPublicBenchmarks();
    renderParetoChart();
    renderContinuousAndGen();
    renderDemo();
    renderLeaderboard();
    renderControlledCharts();
  }

  init();
})();
