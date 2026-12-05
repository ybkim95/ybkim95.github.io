/* Weight-Gym — Calm editorial interactive data & SVG visualizations */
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

  // Inline markdown formatter for agent prose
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

  // Human-readable method metadata
  function meta(m) {
    const map = {
      "agent:claude-opus-5-5:internal+1x": { name: "Claude Opus 5.5", org: "Anthropic · weights", cls: "in", top: true },
      "agent:claude-opus-5-5:blackbox+1x": { name: "Claude Opus 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:claude-sonnet-5-5:internal+1x": { name: "Claude Sonnet 5.5", org: "Anthropic · weights", cls: "in" },
      "agent:claude-sonnet-5-5:blackbox+1x": { name: "Claude Sonnet 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:claude-haiku-5-5:internal+1x": { name: "Claude Haiku 5.5", org: "Anthropic · weights", cls: "in" },
      "agent:claude-haiku-5-5:blackbox+1x": { name: "Claude Haiku 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:ollama-gemma4-12b:internal+1x": { name: "Gemma-4 12B", org: "Google · weights", cls: "in" },
      "agent:ollama-qwen3-8b:internal+1x": { name: "Qwen3 8B", org: "Alibaba · weights", cls: "in" },
      "agent:claude-opus-5-5:internal_open+1x": { name: "Claude Opus 5.5", org: "Anthropic · raw PyTorch", cls: "in", top: true },
      "agent:claude-haiku-5-5:internal_open+1x": { name: "Claude Haiku 5.5", org: "Anthropic · raw PyTorch", cls: "in" },
      "agent:claude-sonnet-5-5:internal_open+1x": { name: "Claude Sonnet 5.5", org: "Anthropic · raw PyTorch", cls: "in" },
      "balanced_strong_1x": { name: "Balanced strong recipe", org: "Oracle balance · no edits", cls: "ctrl" },
      "strong_recipe_1x": { name: "Strong fixed recipe", org: "Fixed 12L LoRA · no edits", cls: "ctrl" },
      "standard_4x": { name: "Standard 4× training", org: "160 steps · baseline", cls: "ref" },
      "standard_2x": { name: "Standard 2× training", org: "80 steps", cls: "dim" },
      "standard_1x": { name: "Standard 1× training", org: "40 steps", cls: "dim" },
      "base_0x": { name: "Untrained stalled model", org: "0 steps", cls: "dim" },
      "internal_diag": { name: "15-line rule (weights)", org: "Heuristic · $0", cls: "ctrl" },
      "agent:claude-opus-5-5:internal": { name: "Claude Opus 5.5", org: "Anthropic · weights", cls: "in", top: true },
      "agent:claude-sonnet-5-5:internal": { name: "Claude Sonnet 5.5", org: "Anthropic · weights", cls: "in" },
      "agent:claude-haiku-5-5:internal": { name: "Claude Haiku 5.5", org: "Anthropic · weights", cls: "in" },
      "agent:claude-opus-5-5:blackbox": { name: "Claude Opus 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:claude-sonnet-5-5:blackbox": { name: "Claude Sonnet 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "agent:claude-haiku-5-5:blackbox": { name: "Claude Haiku 5.5", org: "Anthropic · outputs only", cls: "bb" },
      "extra_distill_180": { name: "Extra uniform training", org: "+180 steps before distill", cls: "ref" },
      "cross_apply": { name: "Mismatched edit", org: "Wrong fix control", cls: "dim" },
      "noop": { name: "No intervention", org: "Standard distill only", cls: "dim" },
      "oracle (custom compound surgery)": { name: "Oracle compound fix", org: "Upper bound", cls: "ref" },
      "agent:claude-sonnet-5-5:internal_open": { name: "Claude Sonnet 5.5", org: "Anthropic · no menu", cls: "in", top: true },
      "agent:claude-opus-5-5:internal_open": { name: "Claude Opus 5.5", org: "Anthropic · no menu", cls: "in" },
      "agent:claude-haiku-5-5:internal_open": { name: "Claude Haiku 5.5", org: "Anthropic · no menu", cls: "in" },
      "agent:ollama-gemma4-12b:internal_open": { name: "Gemma-4 12B", org: "Google · no menu", cls: "in" },
      "agent:ollama-qwen3-8b:internal_open": { name: "Qwen3 8B", org: "Alibaba · no menu", cls: "in" },
      "weights_only_diag": { name: "Weights-only rule", org: "Heuristic · $0", cls: "ctrl" },
      "blackbox_probe": { name: "Outputs-only rule", org: "Heuristic · $0", cls: "bb" },
      "oracle": { name: "Oracle intervention", org: "Upper bound", cls: "ref" },
      "random_edit": { name: "Random weight edit", org: "Negative control", cls: "dim" },
      "heuristic_fixed_rules": { name: "15-line rule", org: "Fixed thresholds · $0", cls: "ctrl" },
    };
    return map[m] || { name: m, org: "", cls: "dim" };
  }

  let DATA = null;
  let lbView = "all7";
  let demoSc = "llm_qk_collapse_multiskill";
  let demoMdl = "claude-opus-5-5";
  let demoAcc = "internal";
  let demoTurn = 0;
  let demoKind = "tool_samples";

  // ── 1. Leaderboard ──────────────────────────────────────────────────────────
  function renderLeaderboard() {
    const nat = DATA.natural_v2;
    const body = $("#lb-body");
    const fpWrap = $("#fp-wrap");
    const cap = $("#lb-cap");
    const key = $("#lb-key");

    if (lbView === "all7" || lbView === "flagship") {
      const rows = lbView === "all7" ? nat.summary : nat.summary_flagship;
      const std4 = rows.find(r => r.method === "standard_4x");
      const refVal = std4 ? std4.mean_target : 0.35;
      const maxVal = Math.max(0.85, ...rows.map(r => r.mean_target)) * 1.05;
      const refPct = Math.min(98, (refVal / maxVal) * 100);

      key.style.display = "flex";
      body.innerHTML = `<table class="lb-list">
        <thead><tr>
          <th>Method</th>
          <th class="lb-bar-col">Held-out Exact Match (dashed line = 4× training)</th>
          <th class="r">Accuracy</th>
          <th class="r">QA Kept</th>
          <th class="r">Total Compute</th>
        </tr></thead>
        <tbody>${rows.map(r => {
          const info = meta(r.method);
          const w = Math.max(1.5, (r.mean_target / maxVal) * 100);
          const beats = r.method !== "standard_4x" && r.mean_target > refVal;
          const flopsTxt = r.total_flops_x === r.distill_flops_x
            ? `${r.total_flops_x.toFixed(2)}×`
            : `${r.total_flops_x.toFixed(2)}× <span class="lb-sub">(${r.distill_flops_x.toFixed(2)}× distill)</span>`;
          return `<tr class="${info.top ? "top-row" : ""}">
            <td><span class="lb-name">${esc(info.name)}</span><span class="lb-org">${esc(info.org)}</span></td>
            <td class="lb-bar-col"><div class="lb-track">
              <div class="bg"></div>
              <div class="fill ${info.cls}" style="width:${w.toFixed(1)}%"></div>
              <div class="ref-line" style="left:${refPct.toFixed(1)}%" title="Standard 4× (${pct(refVal)})"></div>
            </div></td>
            <td class="r"><span class="lb-score">${pct(r.mean_target)}</span>${beats ? `<span class="tag-beat">&gt;4×</span>` : ""}</td>
            <td class="r lb-sub">${pct(r.mean_qa)}</td>
            <td class="r">${flopsTxt}</td>
          </tr>`;
        }).join("")}</tbody>
      </table>`;

      if (lbView === "all7") {
        fpWrap.style.display = "block";
        renderForestPlot(nat.cis_7);
        const sv = nat.seed_variance;
        const svTxt = sv && sv.llm_qk_collapse_multiskill && sv.llm_qk_collapse_multiskill.opus_diagnosed_replay_1x
          ? ` Across 3 distillation seeds, Opus's diagnosed fix averages ${pct(sv.llm_qk_collapse_multiskill.opus_diagnosed_replay_1x.mean)} ± ${(sv.llm_qk_collapse_multiskill.opus_diagnosed_replay_1x.std * 100).toFixed(1)} pp on QK Collapse (vs. ${pct(sv.llm_qk_collapse_multiskill.balanced_strong_1x.mean)} for balanced strong 1×) and ${pct(sv.natural_multiskill_imbalance.opus_diagnosed_replay_1x.mean)} ± ${(sv.natural_multiskill_imbalance.opus_diagnosed_replay_1x.std * 100).toFixed(1)} pp on 80/10/10 Imbalance.`
          : "";
        cap.innerHTML = `Each run is graded by greedy <code>model.generate()</code> exact match on 96 held-out questions (32 JSON tool calls, 32 multi-step math, 32 general QA) across all 7 stalled checkpoints (5 real training failures + 2 controlled). Total compute counts every diagnostic forward pass plus 2× backward passes in distillation.${svTxt}`;
      } else {
        fpWrap.style.display = "none";
        cap.innerHTML = `3-lab comparison across Anthropic (Claude 5.5), Google (Gemma-4 12B), and Alibaba (Qwen3 8B) on the 3 flagship checkpoints (QK Collapse, 80/10/10 Imbalance, RMSNorm Saturation). Total compute includes every diagnostic forward pass.`;
      }
      return;
    }

    if (lbView === "open_llm") {
      key.style.display = "none";
      fpWrap.style.display = "none";
      const rows = nat.open_pytorch.summary || [];
      const refScs = ["llm_qk_collapse_multiskill", "llm_rmsnorm_saturation_multiskill", "natural_lr_spike_instability"];
      const std4Sc = {};
      refScs.forEach(s => {
        const scObj = nat.scenarios.find(x => x.id === s);
        std4Sc[s] = scObj?.runs?.standard_4x?.eval?.target ?? 0;
      });
      const std4Mean = (std4Sc[refScs[0]] + std4Sc[refScs[1]] + std4Sc[refScs[2]]) / 3;
      const allRows = [
        ...rows,
        {
          method: "standard_4x",
          mean_target: std4Mean,
          distill_flops_x: 4.0,
          total_flops_x: 4.0,
          by_sc: std4Sc,
        }
      ];
      const maxVal = Math.max(0.6, ...allRows.map(r => r.mean_target)) * 1.1;
      const refPct = Math.min(98, (std4Mean / maxVal) * 100);

      body.innerHTML = `<table class="lb-list">
        <thead><tr>
          <th>Method (no edit menu — raw PyTorch tensors only)</th>
          <th class="lb-bar-col">3-Checkpoint Mean</th>
          <th class="r">QK Collapse</th>
          <th class="r">RMSNorm</th>
          <th class="r">LR-Spike</th>
          <th class="r">Total Compute</th>
        </tr></thead>
        <tbody>${allRows.map(r => {
          const info = meta(r.method);
          const w = Math.max(1.5, (r.mean_target / maxVal) * 100);
          return `<tr class="${info.top ? "top-row" : ""}">
            <td><span class="lb-name">${esc(info.name)}</span><span class="lb-org">${esc(info.org)}</span></td>
            <td class="lb-bar-col"><div class="lb-track">
              <div class="bg"></div>
              <div class="fill ${info.cls}" style="width:${w.toFixed(1)}%"></div>
              <div class="ref-line" style="left:${refPct.toFixed(1)}%"></div>
            </div></td>
            <td class="r"><span class="lb-score">${pct(r.by_sc?.llm_qk_collapse_multiskill)}</span></td>
            <td class="r">${pct(r.by_sc?.llm_rmsnorm_saturation_multiskill)}</td>
            <td class="r lb-sub">${pct(r.by_sc?.natural_lr_spike_instability)}</td>
            <td class="r">${r.total_flops_x.toFixed(2)}× <span class="lb-sub">(${r.distill_flops_x.toFixed(2)}× dist.)</span></td>
          </tr>`;
        }).join("")}</tbody>
      </table>`;
      cap.innerHTML = `All conditioning helpers (<code>temper_weights()</code>) are disabled. Agents must read and write raw PyTorch tensors via <code>read_tensor</code> / <code>write_tensor</code> and run exact 1.00× distillation (40 steps, default 8 LoRA layers).`;
      return;
    }

    // 0.92M Controls (Rung 1B compound no-menu + Rung 1A 210 runs)
    key.style.display = "none";
    fpWrap.style.display = "none";
    const s1b = DATA.stage1b_open.summary;
    const s1a = DATA.stage1_transfer.summary;
    const maxU = 0.55;
    body.innerHTML = `<p class="pt" style="margin-top:4px">Rung 1B — Compound unseen faults with no edit menu (54 runs, 3 labs)</p>
      <table class="lb-list" style="margin-bottom:22px">
        <thead><tr>
          <th>Method</th>
          <th class="lb-bar-col">Learnability Utility</th>
          <th class="r">Post Acc</th>
          <th class="r">Learn Gain</th>
          <th class="r">Utility</th>
        </tr></thead>
        <tbody>${s1b.map(r => {
          const info = meta(r.method);
          const w = Math.max(1.5, Math.min(100, (Math.max(0, r.utility) / maxU) * 100));
          return `<tr class="${info.top ? "top-row" : ""}">
            <td><span class="lb-name">${esc(info.name)}</span><span class="lb-org">${esc(info.org)}</span></td>
            <td class="lb-bar-col"><div class="lb-track"><div class="bg"></div><div class="fill ${info.cls}" style="width:${w.toFixed(1)}%"></div></div></td>
            <td class="r">${pct(r.post_t)}</td>
            <td class="r">${sgn(r.did)}</td>
            <td class="r"><span class="lb-score">${sgn(r.utility)}</span></td>
          </tr>`;
        }).join("")}</tbody>
      </table>
      <p class="pt">Rung 1A — Single controlled bottlenecks (210 runs, 21 checkpoints × 10 methods)</p>
      <table class="lb-list">
        <thead><tr>
          <th>Method</th>
          <th class="lb-bar-col">Learnability Utility</th>
          <th class="r">Immediate</th>
          <th class="r">Post-Distill</th>
          <th class="r">Utility</th>
        </tr></thead>
        <tbody>${s1a.map(r => {
          const info = meta(r.method);
          const w = Math.max(1.5, Math.min(100, (Math.max(0, r.utility) / 0.35) * 100));
          return `<tr class="${info.top ? "top-row" : ""}">
            <td><span class="lb-name">${esc(info.name)}</span><span class="lb-org">${esc(info.org)}</span></td>
            <td class="lb-bar-col"><div class="lb-track"><div class="bg"></div><div class="fill ${info.cls}" style="width:${w.toFixed(1)}%"></div></div></td>
            <td class="r lb-sub">${pct(r.imm_t)}</td>
            <td class="r">${pct(r.post_t)}</td>
            <td class="r"><span class="lb-score">${sgn(r.utility)}</span></td>
          </tr>`;
        }).join("")}</tbody>
      </table>`;
    cap.innerHTML = `Controlled 0.92M transformer ablations establish both the Immediate-vs-Learnability inversion (extra uniform training gives the highest immediate accuracy 19% yet negative learning gain −0.02) and the falsification of fixed $0 heuristics on compound no-menu faults.`;
  }

  function renderForestPlot(cis) {
    const items = [
      { key: "opus_in_vs_std4x", label: "vs. Standard 4× training (160 steps)" },
      { key: "opus_in_vs_opus_bb", label: "vs. Opus 5.5 (outputs only)" },
      { key: "opus_in_vs_balanced_strong", label: "vs. Balanced strong recipe (1×, no weight edits)" },
      { key: "opus_in_vs_strong_recipe", label: "vs. Strong fixed recipe (1×, no weight edits)" },
      { key: "opus_in_vs_haiku_in", label: "vs. Claude Haiku 5.5 (weights)" },
      { key: "opus_in_vs_sonnet_in", label: "vs. Claude Sonnet 5.5 (weights)" },
    ].filter(x => cis && cis[x.key]);

    const loMin = Math.min(-0.12, ...items.map(x => cis[x.key].lo - 0.04));
    const hiMax = Math.max(0.58, ...items.map(x => cis[x.key].hi + 0.04));
    const pos = v => ((v - loMin) / (hiMax - loMin)) * 100;
    const zPos = pos(0);

    $("#fp-body").innerHTML = `<table class="fp-tbl">
      <thead><tr>
        <th>Comparison across all 7 stalled LLMs</th>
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

  // ── 2. Interactive Demo ─────────────────────────────────────────────────────
  function renderDemo() {
    const scs = DATA.natural_v2.scenarios;
    let sc = scs.find(x => x.id === demoSc) || scs[0];
    demoSc = sc.id;

    // Scenario chips
    $("#demo-sc-tabs").innerHTML = scs.map(x =>
      `<button class="chip" type="button" data-sc="${x.id}" aria-pressed="${x.id === demoSc}">${esc(x.short)}</button>`
    ).join("");
    $$("#demo-sc-tabs .chip").forEach(b => b.addEventListener("click", () => {
      demoSc = b.dataset.sc;
      demoTurn = 0;
      renderDemo();
    }));

    // Enable/disable model + access buttons based on availability in this scenario
    const hasRun = (m, a) => Boolean(sc.runs[`agent:${m}:${a}+1x`]);
    if (!hasRun(demoMdl, demoAcc)) {
      if (hasRun(demoMdl, "internal")) demoAcc = "internal";
      else { demoMdl = "claude-opus-5-5"; demoAcc = "internal"; }
    }
    $$("#demo-mdl-tabs button").forEach(b => {
      const m = b.dataset.m;
      const ok = hasRun(m, "internal") || hasRun(m, "blackbox");
      b.disabled = !ok;
      b.setAttribute("aria-pressed", String(m === demoMdl));
    });
    $$("#demo-acc-tabs button").forEach(b => {
      const a = b.dataset.a;
      b.disabled = !hasRun(demoMdl, a);
      b.setAttribute("aria-pressed", String(a === demoAcc));
    });

    const std1 = sc.runs["standard_1x"];
    const std4 = sc.runs["standard_4x"];
    const bal = sc.runs["balanced_strong_1x"];
    const opusIn = sc.runs["agent:claude-opus-5-5:internal+1x"];
    const opusBb = sc.runs["agent:claude-opus-5-5:blackbox+1x"];
    const run = sc.runs[`agent:${demoMdl}:${demoAcc}+1x`] || opusIn;

    // Plain-English scenario headline
    if (sc.id === "llm_qk_collapse_multiskill") {
      $("#demo-sub").textContent = `Standard 4× training gets ${pct0(std4.eval.target)}. Looking only at outputs gets ${pct0(opusBb.eval.target)}. Seeing the weights gets ${pct(opusIn.eval.target)}.`;
    } else if (sc.id === "natural_lr_spike_instability") {
      $("#demo-sub").textContent = `Irrecoverable LR-spike control: every method scores 0%, while outputs-only Opus damages QA (${pct0(opusBb.eval.qa_retention)}) and seeing the weights preserves it (${pct0(opusIn.eval.qa_retention)}).`;
    } else {
      $("#demo-sub").textContent = `${sc.title}: Standard 4× gets ${pct(std4.eval.target)}, outputs-only Opus gets ${pct(opusBb.eval.target)}, and seeing the weights gets ${pct(opusIn.eval.target)}.`;
    }

    // Left pane: Agent turns
    const trace = sc.traces[`${demoMdl}:${demoAcc}`] || [];
    if (demoTurn >= trace.length) demoTurn = 0;
    $("#demo-turns").innerHTML = trace.map((t, i) =>
      `<button class="chip" type="button" data-t="${i}" aria-pressed="${i === demoTurn}">Turn ${i + 1}</button>`
    ).join("");
    $$("#demo-turns .chip").forEach(b => b.addEventListener("click", () => {
      demoTurn = Number(b.dataset.t);
      renderDemo();
    }));

    const t = trace[demoTurn];
    if (t) {
      $("#demo-trace").innerHTML = `
        <p class="trace-prose">${fmtProse(t.prose)}</p>
        ${t.code ? `<div class="lbl">Python run in sandbox</div><pre class="code-box"><code>${esc(t.code)}</code></pre>` : ""}
        ${t.output ? `<div class="lbl">Sandbox output</div><pre class="code-box out"><code>${esc(t.output)}</code></pre>` : ""}
      `;
    } else {
      $("#demo-trace").innerHTML = `<p class="trace-prose">No transcript recorded for this combination.</p>`;
    }

    // Right pane: Actual generated outputs before vs after
    $$("#demo-kind .chip").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === demoKind)));
    const sBefore = std1?.eval?.[demoKind] || [];
    const sAfter = run?.eval?.[demoKind] || [];
    const nShow = Math.min(3, Math.max(sBefore.length, sAfter.length));
    const selLabel = `${meta(`agent:${demoMdl}:${demoAcc}+1x`).name} (${demoAcc === "internal" ? "weights" : "outputs"})`;

    $("#demo-diffs").innerHTML = Array.from({ length: nShow }, (_, i) => {
      const b = sBefore[i] || {};
      const a = sAfter[i] || {};
      const q = a.prompt || b.prompt || `Held-out item ${i + 1}`;
      const bTxt = b.generated ?? b.pred;
      const aTxt = a.generated ?? a.pred;
      return `<div class="diff-item">
        <div class="diff-q">${esc(q)}</div>
        <div class="diff-cols">
          <div class="diff-box">
            <header><span>Standard 1×</span><span class="${b.correct ? "pill-ok" : "pill-no"}">${b.correct ? "Exact" : "Wrong"}</span></header>
            <code>${esc(fmtSample(bTxt, demoKind))}</code>
          </div>
          <div class="diff-box">
            <header><span>${esc(selLabel)}</span><span class="${a.correct ? "pill-ok" : "pill-no"}">${a.correct ? "Exact" : "Wrong"}</span></header>
            <code>${esc(fmtSample(aTxt, demoKind))}</code>
          </div>
        </div>
      </div>`;
    }).join("");

    // Bottom comparison strip
    const bars = [
      { label: "Standard 1× (40 steps)", val: std1.eval.target, cls: "" },
      { label: "Standard 4× (160 steps)", val: std4.eval.target, cls: "ref" },
    ];
    if (bal) bars.push({ label: "Balanced strong 1× (no edits)", val: bal.eval.target, cls: "" });
    bars.push({ label: `${selLabel} + 1×`, val: run.eval.target, cls: demoAcc === "internal" ? "hi" : "bb" });

    $("#demo-stat").innerHTML = bars.map(r => `
      <div class="st-row ${r.cls}">
        <span>${esc(r.label)}</span>
        <i><b style="width:${Math.max(1, r.val * 100).toFixed(1)}%"></b></i>
        <em>${pct(r.val)}</em>
      </div>
    `).join("");
  }

  // ── 3. Findings SVG Charts (clean, non-overlapping) ─────────────────────────
  function renderSevenChart() {
    const scs = DATA.natural_v2.scenarios;
    const W = 540, H = 278, ml = 36, mr = 12, mt = 32, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const hasBal = scs.every(s => s.runs.balanced_strong_1x);
    const series = [
      { key: "agent:claude-opus-5-5:internal+1x", label: "Opus (weights)", color: "var(--in)" },
      ...(hasBal ? [{ key: "balanced_strong_1x", label: "Balanced strong 1×", color: "var(--ctrl)" }] : []),
      { key: "standard_4x", label: "Standard 4×", color: "var(--ref)" },
      { key: "agent:claude-opus-5-5:blackbox+1x", label: "Opus (outputs)", color: "var(--bb)" },
    ];
    const short2 = {
      llm_qk_collapse_multiskill: ["QK", "Collapse"],
      natural_multiskill_imbalance: ["80/10/10", "Imbal."],
      llm_rmsnorm_saturation_multiskill: ["RMSNorm", "Satur."],
      natural_qa_overfit_drift: ["QA", "Overfit"],
      natural_format_interference: ["Format", "Drift"],
      natural_extreme_longtail: ["90/5/5", "Long-tail"],
      natural_lr_spike_instability: ["LR-Spike", "(0% ctrl)"],
    };

    const y = v => mt + ph * (1 - v);
    const step = pw / scs.length;
    const bw = Math.min(13, (step - 10) / series.length);
    const gw = bw * series.length + (series.length - 1) * 2;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Accuracy across all 7 stalled LLMs">`;
    // Legend at top
    series.forEach((s, i) => {
      const lx = ml + i * 126;
      svg += `<circle cx="${lx + 4}" cy="12" r="4" fill="${s.color}"/>
              <text x="${lx + 12}" y="16" class="muted">${esc(s.label)}</text>`;
    });
    // Y grid
    [0, 0.25, 0.5, 0.75, 1.0].forEach(g => {
      const yy = y(g);
      svg += `<line x1="${ml}" y1="${yy}" x2="${W - mr}" y2="${yy}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${ml - 6}" y="${yy + 4}" text-anchor="end" class="muted">${Math.round(g * 100)}%</text>`;
    });
    // Bars
    scs.forEach((sc, i) => {
      const cx = ml + step * (i + 0.5);
      const x0 = cx - gw / 2;
      series.forEach((s, j) => {
        const val = sc.runs[s.key]?.eval?.target ?? 0;
        const bx = x0 + j * (bw + 2);
        const bh = Math.max(1.5, val * ph);
        svg += `<rect x="${bx.toFixed(1)}" y="${(mt + ph - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2.5" fill="${s.color}">
          <title>${esc(sc.title)} — ${esc(s.label)}: ${pct(val)}</title>
        </rect>`;
      });
      const lines = short2[sc.id] || [sc.short, ""];
      svg += `<text x="${cx.toFixed(1)}" y="${H - 22}" text-anchor="middle" class="muted">${esc(lines[0])}</text>
              <text x="${cx.toFixed(1)}" y="${H - 9}" text-anchor="middle" class="muted">${esc(lines[1])}</text>`;
    });
    svg += `</svg>`;
    $("#c-seven").innerHTML = svg;
  }

  function renderParetoChart() {
    const rows = DATA.natural_v2.summary;
    const byM = Object.fromEntries(rows.map(r => [r.method, r]));
    const W = 540, H = 278, ml = 42, mr = 18, mt = 20, mb = 42;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xMax = 4.4, yMax = 0.72;
    const x = v => ml + (v / xMax) * pw;
    const y = v => mt + ph * (1 - v / yMax);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Accuracy versus total end-to-end compute">`;
    // Shaded <4x region
    svg += `<rect x="${ml}" y="${mt}" width="${(x(4.0) - ml).toFixed(1)}" height="${ph}" fill="var(--soft)" opacity="0.55"/>`;
    // Grid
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
    svg += `<text x="${ml + pw / 2}" y="${H - 5}" text-anchor="middle" class="muted">Total end-to-end compute (distillation + every diagnostic forward pass)</text>`;

    // Standard training scaling curve (0x -> 1x -> 2x -> 4x)
    const curvePts = ["base_0x", "standard_1x", "standard_2x", "standard_4x"]
      .filter(k => byM[k])
      .map(k => `${x(byM[k].total_flops_x).toFixed(1)},${y(byM[k].mean_target).toFixed(1)}`).join(" ");
    svg += `<polyline points="${curvePts}" fill="none" stroke="var(--axis)" stroke-width="1.8" stroke-dasharray="4 3"/>`;

    // Hand-placed non-overlapping point annotations
    const specs = [
      { k: "agent:claude-opus-5-5:internal+1x", lbl: "Opus (weights)", c: "var(--in)", r: 6.5, dx: 0, dy: -12, anc: "middle", bold: true },
      { k: "balanced_strong_1x", lbl: "Balanced strong 1×", c: "var(--ctrl)", r: 5.5, dx: 0, dy: -10, anc: "middle" },
      { k: "strong_recipe_1x", lbl: "Strong fixed 1×", c: "var(--ctrl)", r: 5, dx: -9, dy: 4, anc: "end" },
      { k: "standard_4x", lbl: "Standard 4×", c: "var(--ref)", r: 5.5, dx: -9, dy: -10, anc: "end" },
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
        <title>${esc(s.lbl)}: ${pct(r.mean_target)} at ${r.total_flops_x}× total FLOPs (${r.distill_flops_x}× distill)</title>
      </circle>
      <text x="${(cx + s.dx).toFixed(1)}" y="${(cy + s.dy).toFixed(1)}" text-anchor="${s.anc}" class="${s.bold ? "strong" : "muted"}">${esc(s.lbl)} ${s.bold ? pct0(r.mean_target) : ""}</text>`;
    });
    svg += `</svg>`;
    $("#c-pareto").innerHTML = svg;

    // Update Pareto caption with exact measured numbers
    const op = byM["agent:claude-opus-5-5:internal+1x"];
    const s4 = byM["standard_4x"];
    const bal = byM["balanced_strong_1x"];
    const priv = DATA.natural_v2.private_split || [];
    const pOp = priv.find(r => r.method === "agent:claude-opus-5-5:internal+1x");
    const pS4 = priv.find(r => r.method === "standard_4x");
    const pBb = priv.find(r => r.method === "agent:claude-opus-5-5:blackbox+1x");
    if (op && s4) {
      const balClause = bal
        ? ` Even against an oracle skill-balanced strong recipe with no weight edits (${pct(bal.mean_target)} at ${bal.total_flops_x}×), Opus's weight diagnosis adds ${pp(op.mean_target - bal.mean_target)}—driven by stalled checkpoints where balancing alone scores 0%.`
        : "";
      const privClause = (pOp && pS4 && pBb)
        ? ` Results replicate on a 0%-overlap private test split (${pct(pOp.mean_target)} vs. ${pct(pS4.mean_target)} at 4× and ${pct(pBb.mean_target)} outputs-only).`
        : "";
      $("#cap-pareto").textContent = `Even when every diagnostic forward pass is billed alongside distillation (${op.total_flops_x.toFixed(2)}× total FLOPs vs. 4.00×), Claude Opus 5.5 with weight access beats 4× training by ${pp(op.mean_target - s4.mean_target)}.${balClause}${privClause}`;
    }
  }

  function renderInvertChart() {
    const s1 = Object.fromEntries(DATA.stage1_transfer.summary.map(r => [r.method, r]));
    const rows = [
      { label: "Extra uniform training (+180 steps)", imm: s1["extra_distill_180"]?.imm_t ?? 0.19, did: s1["extra_distill_180"]?.did ?? -0.02, hi: false },
      { label: "Claude Opus 5.5 (weights)", imm: s1["agent:claude-opus-5-5:internal"]?.imm_t ?? 0.03, did: s1["agent:claude-opus-5-5:internal"]?.did ?? 0.25, hi: true },
      { label: "Claude Sonnet 5.5 (weights)", imm: s1["agent:claude-sonnet-5-5:internal"]?.imm_t ?? 0.03, did: s1["agent:claude-sonnet-5-5:internal"]?.did ?? 0.26, hi: true },
      { label: "Claude Haiku 5.5 (weights)", imm: s1["agent:claude-haiku-5-5:internal"]?.imm_t ?? 0.03, did: s1["agent:claude-haiku-5-5:internal"]?.did ?? 0.20, hi: true },
      { label: "Claude Opus 5.5 (outputs only)", imm: s1["agent:claude-opus-5-5:blackbox"]?.imm_t ?? 0.03, did: s1["agent:claude-opus-5-5:blackbox"]?.did ?? 0.09, hi: false },
    ];
    const W = 760, H = 222, ml = 230, mr = 46, mt = 32, mb = 22;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xMin = -0.06, xMax = 0.30;
    const x = v => ml + ((v - xMin) / (xMax - xMin)) * pw;
    const rh = ph / rows.length;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Immediate accuracy versus subsequent learning gain">`;
    // Legend
    svg += `<rect x="${ml}" y="8" width="12" height="8" rx="2" fill="var(--muted-bar)"/>
            <text x="${ml + 17}" y="16" class="muted">Immediate accuracy (before distillation)</text>
            <rect x="${ml + 255}" y="8" width="12" height="8" rx="2" fill="var(--in)"/>
            <text x="${ml + 272}" y="16" class="muted">Subsequent learning gain (+DiD after distillation)</text>`;
    // Vertical grid & zero line
    [-0.05, 0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].forEach(g => {
      const xx = x(g);
      svg += `<line x1="${xx}" y1="${mt}" x2="${xx}" y2="${H - mb}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${xx}" y="${H - 6}" text-anchor="middle" class="muted">${g >= 0 ? "+" : "−"}${Math.round(Math.abs(g) * 100)}%</text>`;
    });
    rows.forEach((r, i) => {
      const y0 = mt + i * rh + 6;
      svg += `<text x="${ml - 10}" y="${y0 + 15}" text-anchor="end" class="${r.hi ? "strong" : ""}">${esc(r.label)}</text>`;
      // Immediate bar
      const ix0 = x(Math.min(0, r.imm)), ix1 = x(Math.max(0, r.imm));
      svg += `<rect x="${ix0.toFixed(1)}" y="${y0}" width="${Math.max(2, ix1 - ix0).toFixed(1)}" height="9" rx="2.5" fill="var(--muted-bar)"/>
              <text x="${(ix1 + 5).toFixed(1)}" y="${y0 + 8}" class="muted">${pct0(r.imm)}</text>`;
      // Learnability DiD bar
      const dx0 = x(Math.min(0, r.did)), dx1 = x(Math.max(0, r.did));
      const dc = r.did < 0 ? "var(--bb)" : (r.hi ? "var(--in)" : "var(--bb)");
      const lblX = r.did < 0 ? dx0 - 5 : dx1 + 5;
      const anc = r.did < 0 ? "end" : "start";
      svg += `<rect x="${dx0.toFixed(1)}" y="${y0 + 12}" width="${Math.max(2, dx1 - dx0).toFixed(1)}" height="9" rx="2.5" fill="${dc}"/>
              <text x="${lblX.toFixed(1)}" y="${y0 + 20}" text-anchor="${anc}" class="${r.hi ? "strong" : "muted"}">${sgn(r.did)}</text>`;
    });
    svg += `</svg>`;
    $("#c-invert").innerHTML = svg;
  }

  function renderFalsifyChart() {
    const s1a = Object.fromEntries(DATA.stage1_transfer.summary.map(r => [r.method, r]));
    const s1b = Object.fromEntries(DATA.stage1b_open.summary.map(r => [r.method, r]));
    const s2 = Object.fromEntries(DATA.stage2_qwen05b.summary.map(r => [r.method, r]));
    const stages = [
      {
        title: "1. Single known faults",
        sub: "Calibrated 0.92M",
        rule: s1a["internal_diag"]?.utility ?? 0.68,
        llm: s1a["agent:claude-sonnet-5-5:internal"]?.utility ?? 0.69,
      },
      {
        title: "2. Compound faults (no menu)",
        sub: "Unseen 0.92M",
        rule: s1b["internal_diag"]?.utility ?? 0.36,
        llm: s1b["agent:claude-sonnet-5-5:internal_open"]?.utility ?? 0.53,
      },
      {
        title: "3. Real 494M Qwen2.5-0.5B",
        sub: "Natural RMSNorm ~4.8",
        rule: s2["internal_diag"]?.utility ?? 0.52,
        llm: s2["agent:claude-sonnet-5-5:internal"]?.utility ?? 0.94,
      },
    ];
    const W = 760, H = 236, ml = 46, mr = 20, mt = 40, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const yMax = 1.08;
    const y = v => mt + ph * (1 - v / yMax);
    const step = pw / stages.length;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="15-line fixed rule versus frontier LLM across 3 difficulty stages">`;
    svg += `<rect x="${ml}" y="8" width="12" height="8" rx="2" fill="var(--ctrl)"/>
            <text x="${ml + 17}" y="16" class="muted">$0 15-line fixed rule</text>
            <rect x="${ml + 175}" y="8" width="12" height="8" rx="2" fill="var(--in)"/>
            <text x="${ml + 192}" y="16" class="muted">Frontier LLM (sees weights)</text>`;
    [0, 0.25, 0.5, 0.75, 1.0].forEach(g => {
      const yy = y(g);
      svg += `<line x1="${ml}" y1="${yy}" x2="${W - mr}" y2="${yy}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${ml - 8}" y="${yy + 4}" text-anchor="end" class="muted">+${g.toFixed(2)}</text>`;
    });
    stages.forEach((st, i) => {
      const cx = ml + step * (i + 0.5);
      const bw = 44;
      const rH = (st.rule / yMax) * ph;
      const lH = (st.llm / yMax) * ph;
      svg += `<rect x="${cx - bw - 4}" y="${(mt + ph - rH).toFixed(1)}" width="${bw}" height="${rH.toFixed(1)}" rx="4" fill="var(--ctrl)"/>
              <text x="${cx - bw / 2 - 4}" y="${(mt + ph - rH - 6).toFixed(1)}" text-anchor="middle" class="muted">+${st.rule.toFixed(2)}</text>
              <rect x="${cx + 4}" y="${(mt + ph - lH).toFixed(1)}" width="${bw}" height="${lH.toFixed(1)}" rx="4" fill="var(--in)"/>
              <text x="${cx + bw / 2 + 4}" y="${(mt + ph - lH - 6).toFixed(1)}" text-anchor="middle" class="strong">+${st.llm.toFixed(2)}</text>
              <text x="${cx}" y="${H - 22}" text-anchor="middle" class="strong">${esc(st.title)}</text>
              <text x="${cx}" y="${H - 7}" text-anchor="middle" class="muted">${esc(st.sub)}</text>`;
    });
    svg += `</svg>`;
    $("#c-falsify").innerHTML = svg;
  }

  function renderOpenPyTorch() {
    const op = DATA.natural_v2.open_pytorch;
    const byM = Object.fromEntries((op.summary || []).map(r => [r.method, r]));
    const rows = [
      { label: "Claude Opus 5.5 (raw PyTorch)", val: byM["agent:claude-opus-5-5:internal_open+1x"]?.by_sc?.llm_qk_collapse_multiskill ?? 0.656, c: "var(--in)", bold: true },
      { label: "Claude Haiku 5.5 (raw PyTorch)", val: byM["agent:claude-haiku-5-5:internal_open+1x"]?.by_sc?.llm_qk_collapse_multiskill ?? 0.297, c: "var(--in)" },
      { label: "Claude Sonnet 5.5 (raw PyTorch)", val: byM["agent:claude-sonnet-5-5:internal_open+1x"]?.by_sc?.llm_qk_collapse_multiskill ?? 0.0, c: "var(--muted-bar)" },
      { label: "Standard 4× training (160 steps)", val: 0.0, c: "var(--ref)" },
    ];
    const W = 470, H = 186, ml = 195, mr = 54, mt = 14, mb = 24;
    const pw = W - ml - mr, ph = H - mt - mb;
    const rh = ph / rows.length;
    const x = v => ml + (v / 0.8) * pw;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Menu-free PyTorch tensor surgery on QK-collapsed Qwen2.5-0.5B">`;
    [0, 0.2, 0.4, 0.6, 0.8].forEach(g => {
      const xx = x(g);
      svg += `<line x1="${xx}" y1="${mt}" x2="${xx}" y2="${H - mb}" class="${g === 0 ? "axis" : "grid"}"/>
              <text x="${xx}" y="${H - 7}" text-anchor="middle" class="muted">${Math.round(g * 100)}%</text>`;
    });
    rows.forEach((r, i) => {
      const yy = mt + i * rh + 9;
      const w = Math.max(2, (r.val / 0.8) * pw);
      svg += `<text x="${ml - 10}" y="${yy + 13}" text-anchor="end" class="${r.bold ? "strong" : ""}">${esc(r.label)}</text>
              <rect x="${ml}" y="${yy}" width="${w.toFixed(1)}" height="18" rx="4" fill="${r.c}"/>
              <text x="${(ml + w + 7).toFixed(1)}" y="${yy + 13}" class="${r.bold ? "strong" : "muted"}">${pct(r.val)}</text>`;
    });
    svg += `</svg>`;
    $("#c-open").innerHTML = svg;

    // Extract Opus's actual write_tensor surgery turn
    const turnWithWrite = (op.highlight_trace || []).find(t => t.code && t.code.includes("write_tensor")) || (op.highlight_trace || [])[1];
    const codeEl = $("#c-open-code code");
    if (codeEl && turnWithWrite) {
      codeEl.textContent = turnWithWrite.code;
    }
  }

  // ── Boot ────────────────────────────────────────────────────────────────────
  async function init() {
    try {
      const res = await fetch("data/v2.json?v=20");
      DATA = await res.json();
    } catch (e) {
      $("#lb-body").innerHTML = `<p style="color:var(--bb)">Failed to load benchmark data: ${esc(e.message)}</p>`;
      return;
    }

    if (DATA.total_runs) {
      $("#glance-runs").textContent = String(DATA.total_runs);
    }

    // Wire tabs
    $$("#lb-tabs button").forEach(b => b.addEventListener("click", () => {
      lbView = b.dataset.v;
      $$("#lb-tabs button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      renderLeaderboard();
    }));
    $$("#demo-mdl-tabs button").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return;
      demoMdl = b.dataset.m;
      demoTurn = 0;
      renderDemo();
    }));
    $$("#demo-acc-tabs button").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return;
      demoAcc = b.dataset.a;
      demoTurn = 0;
      renderDemo();
    }));
    $$("#demo-kind .chip").forEach(b => b.addEventListener("click", () => {
      demoKind = b.dataset.k;
      renderDemo();
    }));

    renderLeaderboard();
    renderDemo();
    renderSevenChart();
    renderParetoChart();
    renderInvertChart();
    renderFalsifyChart();
    renderOpenPyTorch();
  }

  init();
})();
