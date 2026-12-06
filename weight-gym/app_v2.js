/* Weight-Gym — Clean, minimal interactive research page (v50) */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = v => `${(Number(v || 0) * 100).toFixed(1)}%`;
  const pct0 = v => `${Math.round(Number(v || 0) * 100)}%`;

  function isDark() {
    const t = document.documentElement.dataset.theme;
    if (t === "dark") return true;
    if (t === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  // ── Mount minimal weight-matrix logo ───────────────────────────────────────
  function initLogos() {
    if (typeof window.mountWeightGymLogo === "function") {
      window.mountWeightGymLogo($("#nav-logo"), { size: 26, animate: false });
      window.mountWeightGymLogo($("#hero-logo"), { size: 88, animate: true });
    }
  }
  initLogos();

  // Theme toggle
  $("#theme").addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("wg_theme", next); } catch (e) {}
  });

  // Video modal
  const modal = $("#vmodal"), video = $("#video");
  $("#watch").addEventListener("click", () => {
    modal.showModal();
    video.currentTime = 0;
    video.play().catch(() => {});
  });
  const closeModal = () => { video.pause(); modal.close(); };
  $("#vclose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  // Copy buttons
  $$(".copy").forEach(b => b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("#" + b.dataset.copy).textContent);
      b.textContent = "Copied";
      setTimeout(() => { b.textContent = "Copy"; }, 1400);
    } catch (e) {}
  }));

  // ── 0. Minimal 2-Track Hero Animation (28 layers, zero text clutter) ───────
  function mountHeroVisual() {
    const host = $("#hero-stage");
    if (!host) return;
    const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const W = 772, H = 158;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = "100%";
    canvas.style.height = "auto";
    host.innerHTML = "";
    host.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const N = 28;
    const CYCLE = 6000;
    const ease = t => { t = Math.max(0, Math.min(1, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    function frame(now) {
      const dark = isDark();
      const ph = REDUCED ? 0.72 : ((now % CYCLE) / CYCLE);
      let scan = -1, fix = 1.0;
      if (ph < 0.22) { fix = 0.0; }
      else if (ph < 0.58) {
        const u = (ph - 0.22) / 0.36;
        scan = ease(u);
        fix = ease(Math.max(0, (u - 0.52) / 0.44));
      } else if (ph < 0.88) { fix = 1.0; }
      else { fix = 1.0 - ease((ph - 0.88) / 0.12); }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      const cInk = dark ? "#f3f1eb" : "#141413";
      const cMuted = dark ? "#807d75" : "#8c8981";
      const cBar = dark ? "#3a3934" : "#d5d1c8";
      const cRed = dark ? "#f07560" : "#e05a3a";
      const cBlue = dark ? "#60a5fa" : "#1a73e8";
      const cGreen = dark ? "#34d399" : "#14a882";
      const cLine = dark ? "#2c2b28" : "#eae7df";

      const x0 = 152, barW = 11, gap = 6, totalW = N * (barW + gap) - gap;
      const rightX = x0 + totalW + 26;

      // Subtle divider between tracks
      ctx.strokeStyle = cLine;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 79); ctx.lineTo(W, 79); ctx.stroke();

      // Track 1: 4× training (blind)
      ctx.font = "500 13px 'Google Sans Flex', Inter, sans-serif";
      ctx.fillStyle = cMuted;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("4× training", 6, 32);
      ctx.font = "400 11.5px 'Google Sans Flex', Inter, sans-serif";
      ctx.fillText("Weights ignored", 6, 51);

      const base1 = 60;
      for (let i = 0; i < N; i++) {
        const bad = i >= 22;
        const h = bad ? 44 : 11 + (i % 3) * 2.5;
        ctx.fillStyle = bad ? cRed : cBar;
        rr(x0 + i * (barW + gap), base1 - h, barW, h, 3);
        ctx.fill();
      }
      ctx.fillStyle = dark ? "rgba(240,117,96,0.14)" : "rgba(224,90,58,0.11)";
      rr(rightX, 24, 108, 30, 15); ctx.fill();
      ctx.fillStyle = cRed;
      ctx.font = "600 12.5px 'Google Sans Flex', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Stuck", rightX + 54, 39.5);

      // Track 2: Weight-Gym (1×)
      ctx.textAlign = "left";
      ctx.font = "600 13px 'Google Sans Flex', Inter, sans-serif";
      ctx.fillStyle = cInk;
      ctx.fillText("Weight-Gym 1×", 6, 114);
      ctx.font = "400 11.5px 'Google Sans Flex', Inter, sans-serif";
      ctx.fillStyle = cBlue;
      ctx.fillText("Weights repaired", 6, 133);

      const base2 = 142;
      for (let i = 0; i < N; i++) {
        const bad = i >= 22;
        const h = bad ? (44 * (1 - fix) + 13 * fix) : (11 + (i % 3) * 2.5);
        const passed = scan >= 0 && (i / (N - 1)) <= scan;
        if (bad) {
          ctx.fillStyle = fix > 0.45 ? cBlue : cRed;
        } else {
          ctx.fillStyle = (passed || fix > 0.5) ? (dark ? "#4b6b96" : "#a8c7f7") : cBar;
        }
        rr(x0 + i * (barW + gap), base2 - h, barW, h, 3);
        ctx.fill();
      }
      if (scan >= 0 && scan <= 1) {
        const sx = x0 + scan * totalW;
        ctx.strokeStyle = cBlue;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, 92); ctx.lineTo(sx, 146); ctx.stroke();
      }
      const unlocked = fix > 0.55;
      ctx.fillStyle = unlocked
        ? (dark ? "rgba(52,211,153,0.15)" : "rgba(20,168,130,0.12)")
        : (dark ? "rgba(96,165,250,0.14)" : "rgba(26,115,232,0.10)");
      rr(rightX, 106, 108, 30, 15); ctx.fill();
      ctx.fillStyle = unlocked ? cGreen : cBlue;
      ctx.font = "600 12.5px 'Google Sans Flex', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(unlocked ? "Unlocked" : "Repairing…", rightX + 54, 121.5);

      ctx.restore();
      if (!REDUCED) requestAnimationFrame(frame);
    }

    if (!REDUCED) requestAnimationFrame(frame);
    else {
      frame(CYCLE * 0.72);
      new MutationObserver(() => frame(CYCLE * 0.72)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
  }
  mountHeroVisual();

  // ── Clean Human Model Labels (zero ugly parentheses) ───────────────────────
  const META = {
    opus_weights_1x:      { name: "Claude Opus 5.5", org: "Anthropic", acc: "Weights", kind: "in" },
    opus_raw_pytorch_1x:  { name: "Claude Opus 5.5", org: "Anthropic", acc: "Raw PyTorch", kind: "in" },
    opus_blackbox_1x:     { name: "Claude Opus 5.5", org: "Anthropic", acc: "Outputs only", kind: "bb" },
    sonnet_weights_1x:    { name: "Claude Sonnet 5.5", org: "Anthropic", acc: "Weights", kind: "in" },
    haiku_weights_1x:     { name: "Claude Haiku 5.5", org: "Anthropic", acc: "Weights", kind: "in" },
    gemma4_weights_1x:    { name: "Gemma 4 12B", org: "Google", acc: "Weights", kind: "cyan" },
    gemma3_weights_1x:    { name: "Gemma 3 12B", org: "Google", acc: "Weights", kind: "cyan" },
    qwen3_weights_1x:     { name: "Qwen 3 8B", org: "Alibaba", acc: "Weights", kind: "cyan" },
    healthy_distill_1x:   { name: "Healthy reference", org: "Reference", acc: "1×", kind: "ref" },
    lora_12l_1x:          { name: "LoRA baseline", org: "Control", acc: "No repair", kind: "ctrl" },
    strong_recipe_1x:     { name: "LoRA baseline", org: "Control", acc: "No repair", kind: "ctrl" },
    standard_4x:          { name: "4× training", org: "Baseline", acc: "No repair", kind: "dim" },
    standard_1x:          { name: "1× training", org: "Baseline", acc: "No repair", kind: "dim" },
    damaged_base_0x:      { name: "Untrained model", org: "Baseline", acc: "0×", kind: "dim" },
    drift_base_0x:        { name: "Untrained model", org: "Baseline", acc: "0×", kind: "dim" },
  };

  function barLabel(key) {
    const m = META[key] || { name: key, acc: "" };
    if (key === "opus_raw_pytorch_1x") return "Opus 5.5 · PyTorch";
    if (key === "opus_blackbox_1x") return "Opus 5.5 · Outputs";
    if (key === "opus_weights_1x") return "Claude Opus 5.5";
    return m.name;
  }

  function barColor(kind) {
    if (kind === "in") return "var(--in)";
    if (kind === "cyan") return "var(--cyan)";
    if (kind === "ref") return "var(--ref)";
    if (kind === "bb") return "var(--bb)";
    if (kind === "ctrl") return "var(--ctrl)";
    return "var(--muted-bar)";
  }

  let DATA = null;
  let evalTab = "math500";
  let demoBench = "math500";
  let demoStep = 0;
  let demoTimer = null;

  // ── 1. Evaluation (MATH-500, MMLU-Pro, HumanEval+, Real drift + Pareto) ───
  function renderEvaluation() {
    const f15 = DATA?.frontier_1p5b || {};
    const rows = (evalTab === "real_drift" ? f15.real_drift : f15.collapse) || [];
    const metric = evalTab === "real_drift" ? "mean_3" : evalTab;
    const ciKey = `${metric}_ci`;

    const shown = rows
      .filter(r => r.method !== "healthy_base_0x" && r.method !== "standard_1x")
      .sort((a, b) => (b.eval[metric] || 0) - (a.eval[metric] || 0));

    const W = 500, H = 310, ml = 152, mr = 54, mt = 14, mb = 26;
    const pw = W - ml - mr, ph = H - mt - mb;
    const maxV = Math.max(0.60, ...shown.map(r => (r.eval[ciKey]?.[1] ?? r.eval[metric] ?? 0))) * 1.08;
    const x = v => ml + (v / maxV) * pw;
    const rh = ph / Math.max(1, shown.length);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evaluation accuracy with 95% confidence intervals">`;
    [0, 0.2, 0.4, 0.6, 0.8].filter(g => g <= maxV + 0.02).forEach(g => {
      const xx = x(g);
      svg += `<line x1="${xx}" y1="${mt}" x2="${xx}" y2="${H - mb}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${xx}" y="${H - 7}" text-anchor="middle" class="muted">${Math.round(g * 100)}%</text>`;
    });

    shown.forEach((r, i) => {
      const y = mt + i * rh;
      const cy = y + rh / 2;
      const bh = Math.min(13, rh * 0.56);
      const val = r.eval[metric] || 0;
      const ci = r.eval[ciKey] || [val, val];
      const meta = META[r.method] || { kind: "dim" };
      const hi = r.method === "opus_weights_1x" || r.method === "opus_raw_pytorch_1x";

      svg += `<text x="${ml - 10}" y="${cy + 4}" text-anchor="end" class="${hi ? "strong" : ""}" style="font-size:11.5px">${esc(barLabel(r.method))}</text>
              <rect x="${ml}" y="${cy - bh / 2}" width="${Math.max(2, x(val) - ml)}" height="${bh}" rx="3.5" fill="${barColor(meta.kind)}"/>
              <line x1="${x(ci[0])}" y1="${cy}" x2="${x(ci[1])}" y2="${cy}" stroke="var(--ink)" stroke-width="1.2" opacity=".72"/>
              <line x1="${x(ci[0])}" y1="${cy - 3.5}" x2="${x(ci[0])}" y2="${cy + 3.5}" stroke="var(--ink)" stroke-width="1.2" opacity=".72"/>
              <line x1="${x(ci[1])}" y1="${cy - 3.5}" x2="${x(ci[1])}" y2="${cy + 3.5}" stroke="var(--ink)" stroke-width="1.2" opacity=".72"/>
              <text x="${x(ci[1]) + 7}" y="${cy + 4}" class="${hi ? "strong" : "muted"}" style="font-size:11px">${pct(val)}</text>`;
    });
    svg += `</svg>`;
    $("#c-eval").innerHTML = svg;

    // Right chart: Pareto frontier (clean, no parentheses!)
    const collapse = f15.collapse || [];
    const byM = Object.fromEntries(collapse.map(r => [r.method, r]));
    const W2 = 470, H2 = 310, p2 = { l: 44, r: 22, t: 22, b: 36 };
    const pw2 = W2 - p2.l - p2.r, ph2 = H2 - p2.t - p2.b;
    const maxF = 4.35;
    const maxY = Math.max(0.65, ...collapse.map(r => r.eval.mean_3 || 0)) * 1.15;
    const sx = v => p2.l + (v / maxF) * pw2;
    const sy = v => p2.t + ph2 - (v / maxY) * ph2;

    let psvg = `<svg viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Pareto frontier of accuracy versus total compute">`;
    [0, 0.2, 0.4, 0.6, 0.8].filter(g => g <= maxY).forEach(g => {
      psvg += `<line x1="${p2.l}" y1="${sy(g)}" x2="${W2 - p2.r}" y2="${sy(g)}" class="${g === 0 ? "axis" : "grid"}"/>
               <text x="${p2.l - 8}" y="${sy(g) + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });
    [0, 1, 2, 3, 4].forEach(g => {
      psvg += `<line x1="${sx(g)}" y1="${p2.t}" x2="${sx(g)}" y2="${H2 - p2.b}" class="grid"/>
               <text x="${sx(g)}" y="${H2 - p2.b + 15}" text-anchor="middle" class="muted">${g}×</text>`;
    });
    psvg += `<text x="${p2.l + pw2 / 2}" y="${H2 - 4}" text-anchor="middle" class="muted">Total end-to-end compute</text>`;

    // Reference vertical line at 4×
    psvg += `<line x1="${sx(4)}" y1="${p2.t}" x2="${sx(4)}" y2="${H2 - p2.b}" stroke="var(--axis)" stroke-dasharray="4 4" stroke-width="1.2"/>`;

    // Baseline curve: 0× -> 1× -> 4×
    const curve = ["damaged_base_0x", "standard_1x", "standard_4x"].map(k => byM[k]).filter(Boolean);
    if (curve.length > 1) {
      psvg += `<polyline fill="none" stroke="var(--muted-bar)" stroke-dasharray="4 4" stroke-width="1.5" points="${curve.map(r => `${sx(r.total_flops_x)},${sy(r.eval.mean_3)}`).join(" ")}"/>`;
    }

    const pts = [
      { k: "opus_weights_1x", lbl: "Opus 5.5", dx: 0, dy: -13, anchor: "middle", r: 7, bold: true },
      { k: "opus_raw_pytorch_1x", lbl: "Opus · PyTorch", dx: -6, dy: 16, anchor: "end", r: 6, bold: true },
      { k: "sonnet_weights_1x", lbl: "Sonnet 5.5", dx: 4, dy: -12, anchor: "middle", r: 5 },
      { k: "opus_blackbox_1x", lbl: "Outputs only", dx: 0, dy: -12, anchor: "middle", r: 5 },
      { k: "standard_4x", lbl: "4× training", dx: -8, dy: -11, anchor: "end", r: 5.5 },
      { k: "lora_12l_1x", lbl: "LoRA", dx: -8, dy: -8, anchor: "end", r: 4.5 },
      { k: "gemma4_weights_1x", lbl: "Gemma 4", dx: 0, dy: -11, anchor: "middle", r: 4.5 },
    ];
    pts.forEach(p => {
      const row = byM[p.k];
      if (!row) return;
      const meta = META[p.k] || { kind: "dim" };
      const cx = sx(row.total_flops_x), cy = sy(row.eval.mean_3);
      psvg += `<circle cx="${cx}" cy="${cy}" r="${p.r}" fill="${barColor(meta.kind)}" stroke="var(--panel)" stroke-width="1.8"/>
               <text x="${cx + p.dx}" y="${cy + p.dy}" text-anchor="${p.anchor}" class="${p.bold ? "strong" : "muted"}" style="font-size:11px">${esc(p.lbl)}</text>`;
    });
    psvg += `</svg>`;
    $("#c-pareto").innerHTML = psvg;
  }

  // ── 2. Six-Round Continual Learning & Five-Generation Transfer (3 seeds) ──
  function renderTransfer() {
    const lh = DATA?.long_horizon || {};
    const cont = lh.continual_6round || {};
    const rep = cont.repaired_continual || [];
    const std = cont.standard_continual || [];

    // Left: 6-Round Continual Learning with crisp ±1 SD vertical error bars
    const W = 490, H = 265, pad = { l: 42, r: 22, t: 26, b: 42 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const maxY = Math.max(0.55, ...rep.map(r => r.metrics.mean_all6.hi)) * 1.15;
    const x = i => pad.l + (i / Math.max(1, rep.length - 1)) * pw;
    const y = v => pad.t + ph - (v / maxY) * ph;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Six-round continual learning across three seeds">`;
    // Legend
    svg += `<circle cx="${pad.l + 6}" cy="10" r="4" fill="var(--in)"/><text x="${pad.l + 16}" y="14" class="muted">One-time repair</text>
            <circle cx="${pad.l + 132}" cy="10" r="4" fill="var(--bb)"/><text x="${pad.l + 142}" y="14" class="muted">No repair</text>`;
    [0, 0.2, 0.4, 0.6].filter(g => g <= maxY + 0.02).forEach(g => {
      svg += `<line x1="${pad.l}" y1="${y(g)}" x2="${W - pad.r}" y2="${y(g)}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${pad.l - 8}" y="${y(g) + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });

    const shortRounds = ["R0", "R1", "R2", "R3", "R4", "R5", "R6"];
    const shortTags = ["Start", "GSM8K", "Tool", "ARC", "Code", "MMLU", "MATH"];
    rep.forEach((r, i) => {
      svg += `<text x="${x(i)}" y="${H - 22}" text-anchor="middle" class="strong" style="font-size:11px">${shortRounds[i] || `R${i}`}</text>`;
      svg += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="muted" style="font-size:9.5px">${shortTags[i] || ""}</text>`;
    });

    const drawSeries = (arr, col, dashed, lblAbove) => {
      if (!arr.length) return;
      // Subtle CI ribbon
      const upper = arr.map((r, i) => `${x(i)},${y(r.metrics.mean_all6.hi)}`).join(" ");
      const lower = [...arr].reverse().map((r, j) => `${x(arr.length - 1 - j)},${y(r.metrics.mean_all6.lo)}`).join(" ");
      svg += `<polygon points="${upper} ${lower}" fill="${col}" opacity="0.12"/>`;
      svg += `<polyline fill="none" stroke="${col}" stroke-width="${dashed ? 2 : 2.5}" ${dashed ? 'stroke-dasharray="5 4"' : ""} points="${arr.map((r, i) => `${x(i)},${y(r.metrics.mean_all6.mean)}`).join(" ")}"/>`;
      arr.forEach((r, i) => {
        const m = r.metrics.mean_all6;
        const cx = x(i), cy = y(m.mean), ylo = y(m.lo), yhi = y(m.hi);
        svg += `<line x1="${cx}" y1="${ylo}" x2="${cx}" y2="${yhi}" stroke="${col}" stroke-width="1.5"/>
                <line x1="${cx - 4}" y1="${ylo}" x2="${cx + 4}" y2="${ylo}" stroke="${col}" stroke-width="1.5"/>
                <line x1="${cx - 4}" y1="${yhi}" x2="${cx + 4}" y2="${yhi}" stroke="${col}" stroke-width="1.5"/>
                <circle cx="${cx}" cy="${cy}" r="4.2" fill="${col}" stroke="var(--panel)" stroke-width="1.5"/>`;
        if (lblAbove && (i === 2 || i === 4 || i === arr.length - 1)) {
          svg += `<text x="${cx}" y="${yhi - 7}" text-anchor="middle" class="strong" style="fill:${col};font-size:10.5px">${pct0(m.mean)}</text>`;
        }
      });
    };
    drawSeries(std, "var(--bb)", true, false);
    drawSeries(rep, "var(--in)", false, true);
    svg += `</svg>`;
    $("#c-cont").innerHTML = svg;

    // Right: 5-Generation Self-Distillation (Gen 1..5, 3 seeds, crisp error bars!)
    const gen = lh.generational_5gen || {};
    const gf = gen.repaired_filtered || [];
    const gu = gen.repaired_unfiltered || [];
    const gn = gen.unrepaired || [];

    const maxG = Math.max(0.85, ...gf.map(r => r.metrics.tool.hi)) * 1.12;
    const gx = i => pad.l + (i / Math.max(1, gf.length - 1)) * pw;
    const gy = v => pad.t + ph - (v / maxG) * ph;

    let gsvg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Five-generation self-distillation across three seeds">`;
    gsvg += `<circle cx="${pad.l + 6}" cy="10" r="4" fill="var(--in)"/><text x="${pad.l + 16}" y="14" class="muted">Repaired + filtered</text>
             <circle cx="${pad.l + 150}" cy="10" r="4" fill="var(--ctrl)"/><text x="${pad.l + 160}" y="14" class="muted">Unfiltered</text>
             <circle cx="${pad.l + 242}" cy="10" r="4" fill="var(--bb)"/><text x="${pad.l + 252}" y="14" class="muted">No repair</text>`;
    [0, 0.25, 0.5, 0.75, 1.0].filter(g => g <= maxG + 0.02).forEach(g => {
      gsvg += `<line x1="${pad.l}" y1="${gy(g)}" x2="${W - pad.r}" y2="${gy(g)}" class="${g === 0 ? "axis" : "grid"}"/>
               <text x="${pad.l - 8}" y="${gy(g) + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });
    gf.forEach((r, i) => {
      gsvg += `<text x="${gx(i)}" y="${H - 22}" text-anchor="middle" class="strong" style="font-size:11px">Gen ${r.gen}</text>
               <text x="${gx(i)}" y="${H - 8}" text-anchor="middle" class="muted" style="font-size:9.5px">${i === 0 ? "Teacher" : "$0 API"}</text>`;
    });

    const drawGen = (arr, col, dashed, lblTop) => {
      if (!arr.length) return;
      gsvg += `<polyline fill="none" stroke="${col}" stroke-width="${dashed ? 1.8 : 2.5}" ${dashed ? 'stroke-dasharray="5 4"' : ""} points="${arr.map((r, i) => `${gx(i)},${gy(r.metrics.mean_tg.mean)}`).join(" ")}"/>`;
      arr.forEach((r, i) => {
        const m = r.metrics.mean_tg;
        const cx = gx(i), cy = gy(m.mean), ylo = gy(m.lo), yhi = gy(m.hi);
        gsvg += `<line x1="${cx}" y1="${ylo}" x2="${cx}" y2="${yhi}" stroke="${col}" stroke-width="1.5"/>
                 <line x1="${cx - 4}" y1="${ylo}" x2="${cx + 4}" y2="${ylo}" stroke="${col}" stroke-width="1.5"/>
                 <line x1="${cx - 4}" y1="${yhi}" x2="${cx + 4}" y2="${yhi}" stroke="${col}" stroke-width="1.5"/>
                 <circle cx="${cx}" cy="${cy}" r="4.2" fill="${col}" stroke="var(--panel)" stroke-width="1.5"/>`;
        if (lblTop && (i === 0 || i === 2 || i === arr.length - 1)) {
          gsvg += `<text x="${cx}" y="${yhi - 7}" text-anchor="middle" class="strong" style="fill:${col};font-size:10.5px">${pct0(m.mean)}</text>`;
        }
      });
    };
    drawGen(gn, "var(--bb)", true, false);
    drawGen(gu, "var(--ctrl)", true, false);
    drawGen(gf, "var(--in)", false, true);
    gsvg += `</svg>`;
    $("#c-gen").innerHTML = gsvg;
  }

  // ── 3. Simplified 3-Step Visual Demo ──────────────────────────────────────
  function renderDemo() {
    const collapse = Object.fromEntries((DATA?.frontier_1p5b?.collapse || []).map(r => [r.method, r]));
    const repaired = demoStep >= 1;

    // Status pill & 28-layer weight spectrum SVG
    const pill = $("#demo-pill");
    pill.textContent = repaired ? "28 layers balanced" : "Layers 22–27 spiked (20×)";
    pill.className = `pill-status ${repaired ? "ok" : "bad"}`;

    const W = 440, H = 132, padL = 12, padB = 22, N = 28;
    const bw = 10, gap = 5;
    let lsvg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="28-layer weight norm profile">`;
    for (let i = 0; i < N; i++) {
      const bad = i >= 22;
      const h = bad ? (repaired ? 24 : 92) : (22 + (i % 3) * 4);
      const x = padL + i * (bw + gap);
      const col = bad ? (repaired ? "var(--in)" : "var(--bb)") : "var(--muted-bar)";
      lsvg += `<rect x="${x}" y="${H - padB - h}" width="${bw}" height="${h}" rx="3" fill="${col}"/>`;
      if (i === 0 || i === 13 || i === 22 || i === 27) {
        lsvg += `<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" class="muted" style="font-size:9.5px">L${i}</text>`;
      }
    }
    lsvg += `</svg>`;
    $("#demo-layers").innerHTML = lsvg;

    const snippets = [
      `# Step 1: Inspect per-layer Q/K attention norms
stats = env.layer_weight_stats()
# Layers 0–21: RMS ≈ 0.022  |  Layers 22–27: RMS ≈ 0.440 (20× spike)`,
      `# Step 2: Rescale the 6 collapsed attention layers in PyTorch
for l in range(22, 28):
    for p in ("q_proj", "k_proj"):
        W = env.read_tensor(f"model.layers.{l}.self_attn.{p}.weight")
        env.write_tensor(f"model.layers.{l}.self_attn.{p}.weight", W * (0.022 / rms(W)))`,
      `# Step 3: Run 1× training (36 steps) — no further edits needed
# Repaired weights restore clean gradient flow across all 28 layers.`,
    ];
    $("#demo-code").textContent = snippets[demoStep];

    // Pick one crystal-clear real problem where Opus White-box succeeded and 4x training failed
    const sampleKey = demoBench === "math500" ? "math_samples" : (demoBench === "humaneval_plus" ? "he_samples" : "mmlu_samples");
    const opS = collapse.opus_weights_1x?.eval?.[sampleKey] || [];
    const s4S = collapse.standard_4x?.eval?.[sampleKey] || [];
    let bestIdx = 0;
    for (let i = 0; i < Math.min(opS.length, s4S.length); i++) {
      if (opS[i].correct && !s4S[i].correct) { bestIdx = i; break; }
    }
    const good = opS[bestIdx];
    const bad = s4S[bestIdx];
    if (good && bad) {
      $("#demo-q").textContent = good.question || "";
      if (demoStep === 0) {
        $("#demo-outputs").innerHTML = `
          <div class="diff-box bad">
            <header><span>4× training (no repair)</span><span class="pill-no">Wrong</span></header>
            <code>${esc((bad.generated || "(collapsed output)").slice(0, 260))}</code>
          </div>`;
      } else {
        $("#demo-outputs").innerHTML = `
          <div class="diff-box bad">
            <header><span>4× training</span><span class="pill-no">${bad.correct ? "Correct" : "Wrong"}</span></header>
            <code>${esc((bad.generated || "(collapsed output)").slice(0, 200))}</code>
          </div>
          <div class="diff-box good">
            <header><span>Weight-Gym 1×</span><span class="pill-ok">${good.correct ? "Correct" : "Wrong"}</span></header>
            <code>${esc((good.generated || "").slice(0, 280))}</code>
          </div>`;
      }
    }
  }

  // ── 4. Findings (Clean Jargon-Free Table + 2 Insight Charts) ──────────────
  function renderFindings() {
    const rows = [...(DATA?.frontier_1p5b?.collapse || [])]
      .filter(r => r.method !== "healthy_base_0x" && r.method !== "healthy_distill_1x")
      .sort((a, b) => (b.eval.mean_3 || 0) - (a.eval.mean_3 || 0));

    let html = `<table class="lb-list"><thead><tr>
      <th>Model</th><th>Organization</th><th>Access</th>
      <th class="r">MATH-500</th><th class="r">MMLU-Pro</th><th class="r">HumanEval+</th>
      <th class="r">Average</th><th class="r">Compute</th>
    </tr></thead><tbody>`;
    rows.forEach((r, idx) => {
      const m = META[r.method] || { name: r.method, org: "—", acc: "—", kind: "dim" };
      const cls = m.kind === "in" || m.kind === "cyan" ? "wb" : (m.kind === "bb" ? "bb" : "");
      html += `<tr class="${idx < 2 ? "top-row" : ""}">
        <td class="lb-name">${esc(m.name)}</td>
        <td class="lb-org">${esc(m.org)}</td>
        <td><span class="badge ${cls}">${esc(m.acc)}</span></td>
        <td class="r">${pct(r.eval.math500)}</td>
        <td class="r">${pct(r.eval.mmlu_pro)}</td>
        <td class="r">${pct(r.eval.humaneval_plus)}</td>
        <td class="r lb-score">${pct(r.eval.mean_3)}</td>
        <td class="r">${r.total_flops_x.toFixed(2)}×</td>
      </tr>`;
    });
    html += `</tbody></table>`;
    $("#findings-table-wrap").innerHTML = html;

    // Insight 1: When weight inspection matters
    const bySc = Object.fromEntries((DATA?.natural_v2?.scenarios || []).map(s => [s.id, s.runs]));
    const meanOf = (scs, k) => scs.reduce((a, id) => a + (bySc[id]?.[k]?.eval?.target || 0), 0) / scs.length;
    const pathSc = ["llm_qk_collapse_multiskill", "llm_rmsnorm_saturation_multiskill"];
    const driftSc = ["natural_multiskill_imbalance", "natural_qa_overfit_drift", "natural_format_interference", "natural_extreme_longtail"];
    const groups = [
      { label: "Damaged weights", wb: meanOf(pathSc, "agent:claude-opus-5-5:internal+1x"), ctrl: meanOf(pathSc, "balanced_strong_1x"), bb: meanOf(pathSc, "agent:claude-opus-5-5:blackbox+1x") },
      { label: "Clean-weight drift", wb: meanOf(driftSc, "agent:claude-opus-5-5:internal+1x"), ctrl: meanOf(driftSc, "balanced_strong_1x"), bb: meanOf(driftSc, "agent:claude-opus-5-5:blackbox+1x") },
    ];
    const W = 450, H = 220, pad = { l: 38, r: 16, t: 28, b: 30 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const y = v => pad.t + ph - v * ph;
    let dsvg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Damaged weights versus clean-weight drift">`;
    dsvg += `<rect x="${pad.l}" y="6" width="9" height="9" rx="2" fill="var(--in)"/><text x="${pad.l + 14}" y="14" class="muted">Opus · Weights</text>
             <rect x="${pad.l + 118}" y="6" width="9" height="9" rx="2" fill="var(--ctrl)"/><text x="${pad.l + 132}" y="14" class="muted">Balanced LoRA</text>
             <rect x="${pad.l + 236}" y="6" width="9" height="9" rx="2" fill="var(--bb)"/><text x="${pad.l + 250}" y="14" class="muted">Outputs only</text>`;
    [0, 0.25, 0.5, 0.75, 1.0].forEach(g => {
      dsvg += `<line x1="${pad.l}" y1="${y(g)}" x2="${W - pad.r}" y2="${y(g)}" class="${g === 0 ? "axis" : "grid"}"/>
               <text x="${pad.l - 7}" y="${y(g) + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });
    groups.forEach((g, i) => {
      const cx = pad.l + pw * (i + 0.5) / 2;
      const bw = 34;
      [[g.wb, -bw - 4, "var(--in)"], [g.ctrl, 0, "var(--ctrl)"], [g.bb, bw + 4, "var(--bb)"]].forEach(([v, dx, col]) => {
        const bx = cx + dx - bw / 2, bh = Math.max(2, v * ph);
        dsvg += `<rect x="${bx}" y="${pad.t + ph - bh}" width="${bw}" height="${bh}" rx="4" fill="${col}"/>
                 <text x="${bx + bw / 2}" y="${pad.t + ph - bh - 5}" text-anchor="middle" class="strong" style="font-size:10.5px">${pct0(v)}</text>`;
      });
      dsvg += `<text x="${cx}" y="${H - 8}" text-anchor="middle" class="strong" style="font-size:11.5px">${esc(g.label)}</text>`;
    });
    dsvg += `</svg>`;
    $("#c-decomp").innerHTML = dsvg;

    // Insight 2: Why fixed threshold scripts fail
    const s1 = Object.fromEntries((DATA?.stage1_transfer?.summary || []).map(r => [r.method, r]));
    const s1b = Object.fromEntries((DATA?.stage1b_open?.summary || []).map(r => [r.method, r]));
    const s2 = Object.fromEntries((DATA?.stage2_qwen05b?.summary || []).map(r => [r.method, r]));
    const stages = [
      { label: "Toy fault", rule: s1.internal_diag?.utility || 0, ai: s1["agent:claude-sonnet-5-5:internal"]?.utility || 0 },
      { label: "Compound fault", rule: s1b.internal_diag?.utility || 0, ai: s1b["agent:claude-sonnet-5-5:internal_open"]?.utility || 0 },
      { label: "Pretrained LLM", rule: s2.internal_diag?.utility || 0, ai: s2["agent:claude-sonnet-5-5:internal"]?.utility || 0 },
    ];
    let rsvg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fixed script versus frontier AI">`;
    rsvg += `<rect x="${pad.l}" y="6" width="9" height="9" rx="2" fill="var(--ctrl)"/><text x="${pad.l + 14}" y="14" class="muted">Fixed script</text>
             <rect x="${pad.l + 112}" y="6" width="9" height="9" rx="2" fill="var(--in)"/><text x="${pad.l + 126}" y="14" class="muted">Frontier AI</text>`;
    [0, 0.25, 0.5, 0.75, 1.0].forEach(g => {
      rsvg += `<line x1="${pad.l}" y1="${y(g)}" x2="${W - pad.r}" y2="${y(g)}" class="${g === 0 ? "axis" : "grid"}"/>
               <text x="${pad.l - 7}" y="${y(g) + 4}" text-anchor="end" class="muted">${g.toFixed(1)}</text>`;
    });
    stages.forEach((st, i) => {
      const cx = pad.l + pw * (i + 0.5) / 3;
      const bw = 30;
      [[st.rule, -bw / 2 - 3, "var(--ctrl)"], [st.ai, bw / 2 + 3, "var(--in)"]].forEach(([v, dx, col]) => {
        const bx = cx + dx - bw / 2, bh = Math.max(2, v * ph);
        rsvg += `<rect x="${bx}" y="${pad.t + ph - bh}" width="${bw}" height="${bh}" rx="4" fill="${col}"/>
                 <text x="${bx + bw / 2}" y="${pad.t + ph - bh - 5}" text-anchor="middle" class="strong" style="font-size:10.5px">${v.toFixed(2)}</text>`;
      });
      rsvg += `<text x="${cx}" y="${H - 8}" text-anchor="middle" class="strong" style="font-size:11.5px">${esc(st.label)}</text>`;
    });
    rsvg += `</svg>`;
    $("#c-rules").innerHTML = rsvg;
  }

  // ── Controls & Init ────────────────────────────────────────────────────────
  $$("#eval-tabs button").forEach(b => b.addEventListener("click", () => {
    evalTab = b.dataset.ev;
    $$("#eval-tabs button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    renderEvaluation();
  }));

  $$("#demo-bench button").forEach(b => b.addEventListener("click", () => {
    demoBench = b.dataset.b;
    $$("#demo-bench button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    renderDemo();
  }));

  function setDemoStep(st) {
    demoStep = st;
    $$("#demo-steps button[data-step]").forEach(x => x.setAttribute("aria-pressed", String(Number(x.dataset.step) === st)));
    renderDemo();
  }
  $$("#demo-steps button[data-step]").forEach(b => b.addEventListener("click", () => {
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; $("#demo-play").setAttribute("aria-pressed", "false"); $("#demo-play").textContent = "▶ Play"; }
    setDemoStep(Number(b.dataset.step));
  }));
  $("#demo-play").addEventListener("click", () => {
    const btn = $("#demo-play");
    if (demoTimer) {
      clearInterval(demoTimer); demoTimer = null;
      btn.setAttribute("aria-pressed", "false"); btn.textContent = "▶ Play";
    } else {
      btn.setAttribute("aria-pressed", "true"); btn.textContent = "⏸ Playing";
      setDemoStep((demoStep + 1) % 3);
      demoTimer = setInterval(() => setDemoStep((demoStep + 1) % 3), 2400);
    }
  });

  fetch("data/v2.json?v=50")
    .then(r => r.json())
    .then(d => {
      DATA = d;
      renderEvaluation();
      renderTransfer();
      renderDemo();
      renderFindings();
    })
    .catch(err => console.error("Failed to load v2.json:", err));
})();
