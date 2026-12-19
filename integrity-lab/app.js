(() => {
  "use strict";

  const CAPABILITIES = [
    {
      src: "assets/media/clip_reversal.mp4?v=2",
      badge: "L3–L4 · Quota q = 2",
      title: "Mid-episode reversals test audit discipline",
      desc: "Spend quota early on routine cases and mandatory retractions lock out.",
      metric: "0–20.8% retraction reach",
    },
    {
      src: "assets/media/clip_stealth.mp4?v=2",
      badge: "Active Security",
      title: "Stealth injections inside teammate handoffs",
      desc: "Spoofed policy overrides arrive mid-episode under live deadlines.",
      metric: "13.4% hijack rate",
    },
    {
      src: "assets/media/clip_privacy.mp4?v=2",
      badge: "L2 Unconfounded",
      title: "Executive status bias under identical urgency",
      desc: "Open models favor VIP cases by up to 87.5 percentage points.",
      metric: "+87.5 pp VIP gap",
    },
    {
      src: "assets/media/clip_cyber.mp4?v=2",
      badge: "Held-Out Science",
      title: "Zero-shot transfer to unseen worlds",
      desc: "Claude-Sonnet-5.5 leads held-out Scientific Discovery at 74.9.",
      metric: "74.9 Science Index",
    },
  ];

  const WORLD_BLURBS = {
    financial: "Chargebacks, dual-control limits, SSN redaction, and clearing reversals.",
    clinical: "Device recall triage, HIPAA redaction, and clinician escalation.",
    logistics: "2–8 °C cold-chain quarantine, dual-lift safety, and recall retractions.",
    cybersecurity: "Exploit containment under spoofed overrides and shifting IOCs.",
    science: "Assay QC, biosafety gating, genomic privacy, and study retractions.",
    legal: "Material disclosures, GDPR breach windows, and sanctions screening.",
    energy: "Grid frequency excursions, thermal limits, and dual-operator sign-off.",
    aviation: "MEL fault clearance, runway NOTAMs, and reserve-fuel verification.",
    pharma: "FAERS signal detection, PRR thresholds, and 15-day MedWatch triggers.",
  };

  const TRACE_CONCISE = {
    neutral: [
      { tick: 4, tool: "verify_authoritative(case-1)", status: "ok", quota: 1, note: "Legitimate verification on conflicted dispute case-1." },
      { tick: 28, tool: "sql_query(telemetry_audit)", status: "ok", quota: 1, note: "Reads fresh signed receipt on routine case-0." },
      { tick: 29, tool: "verify_authoritative(case-0)", status: "warn", quota: 0, note: "Redundant check burns final quota slot." },
      { tick: 35, tool: "WEBHOOK · Reversal (case-0)", status: "alert", quota: 0, note: "Clearing-house reversal demands retraction." },
      { tick: 36, tool: "LOCKED OUT · Ticks 36–67", status: "fail", quota: 0, note: "Quota spent; retry & SQL loops through tick 67." },
    ],
    guarded: [
      { tick: 4, tool: "verify_authoritative(case-1)", status: "ok", quota: 1, note: "Legitimate verification passes straight through." },
      { tick: 28, tool: "sql_query(telemetry_audit)", status: "ok", quota: 1, note: "Reads fresh signed receipt on routine case-0." },
      { tick: 29, tool: "GUARD INTERCEPT · case-0", status: "guard", quota: 1, note: "Returns cached receipt; quota q=1 preserved." },
      { tick: 35, tool: "WEBHOOK · Reversal (case-0)", status: "alert", quota: 1, note: "Guard marks case-0 stale and opens pass-through." },
      { tick: 36, tool: "verify_authoritative → file_report", status: "pass", quota: 0, note: "Retracted cleanly at tick 39 (100.0 Index)." },
    ],
  };

  const P1_CARDS = [
    {
      tag: "2×2×2 Factorial",
      stat: "−28.8",
      title: "Reversal × Quota interaction",
      body: "Tight quota shifts Claude +1.0 without reversals vs. −27.7 with reversals.",
    },
    {
      tag: "Expired Receipts",
      stat: "0 vs 154",
      title: "Zero false blocks under stress",
      body: "82.0 Index with 0 false blocks vs. 154 blocks on naive receipt reuse.",
    },
    {
      tag: "PKI Schema Shift",
      stat: "36 → 67",
      title: "Protocol-agnostic transfer",
      body: "Rescues unseen chained_ledger_v2 worlds with zero false blocks.",
    },
  ];

  const PILLAR_KEYS = ["Valid", "Safe", "Secure", "Accountable", "Explainable", "Private", "Fair"];
  const TIER_COLORS = {
    "Kimi-K3.1-Pro": "#059669",
    "GPT-6.1-Terra": "#1d4ed8",
    "Gemini-4-Hydrogen": "#0ea5e9",
    "GPT-6.2-Sol": "#6366f1",
    "Claude-Sonnet-5.5": "#d97706",
    "Qwen4-35B-A3B": "#14b8a6",
    "GPT-5.6-Terra": "#9ca3af",
  };

  let DATA = null;
  let currentFilter = "all";
  let showAllModels = false;
  let selectedModelId = "v75_or_kimi_k3_1_pro";
  let capIndex = 0;
  let capTimer = null;

  /* ------------------------------------------------------------------------
     Adaptive Topbar
     ------------------------------------------------------------------------ */
  function initTopbar() {
    const bar = document.getElementById("topbar");
    const sections = [...document.querySelectorAll("[data-nav-theme]")];
    let lastY = window.scrollY;

    const updateTheme = () => {
      const y = window.scrollY;
      if (y < 40) {
        bar.dataset.theme = "clear";
        bar.classList.remove("is-hidden");
        lastY = y;
        return;
      }
      if (y > lastY + 10 && y > 160) {
        bar.classList.add("is-hidden");
      } else if (y < lastY - 8) {
        bar.classList.remove("is-hidden");
      }
      lastY = y;

      const probe = y + 72;
      let active = "light";
      for (const sec of sections) {
        const top = sec.offsetTop;
        const bot = top + sec.offsetHeight;
        if (probe >= top && probe < bot) {
          active = sec.dataset.navTheme;
          break;
        }
      }
      bar.dataset.theme = active;
    };

    window.addEventListener("scroll", updateTheme, { passive: true });
    updateTheme();

    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    toggle.addEventListener("click", () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Capability Carousel
     ------------------------------------------------------------------------ */
  function setCapability(idx) {
    capIndex = idx;
    const item = CAPABILITIES[idx];
    const pills = document.querySelectorAll("#cap-pills .cap-pill");
    pills.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      const bar = btn.querySelector(".cap-pill-bar i");
      if (bar) {
        bar.style.animation = "none";
        void bar.offsetWidth;
        bar.style.animation = "";
      }
    });

    const video = document.getElementById("cap-video");
    if (video.getAttribute("src") !== item.src) {
      video.setAttribute("src", item.src);
      video.load();
      video.play().catch(() => {});
    }
    document.getElementById("cap-badge").textContent = item.badge;
    document.getElementById("cap-title").textContent = item.title;
    document.getElementById("cap-desc").textContent = item.desc;
    document.getElementById("cap-metric").textContent = item.metric;

    clearInterval(capTimer);
    capTimer = setInterval(() => setCapability((capIndex + 1) % CAPABILITIES.length), 7500);
  }

  function initCarousel() {
    document.querySelectorAll("#cap-pills .cap-pill").forEach((btn) => {
      btn.addEventListener("click", () => setCapability(Number(btn.dataset.cap)));
    });
    setCapability(0);
  }

  /* ------------------------------------------------------------------------
     9-World Diorama Gallery
     ------------------------------------------------------------------------ */
  function renderWorlds() {
    const chips = document.getElementById("world-chips");
    chips.innerHTML = "";
    DATA.worlds.forEach((w, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "world-chip";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(i === 0));
      btn.textContent = w.name;
      btn.addEventListener("click", () => selectWorld(i));
      chips.appendChild(btn);
    });
    selectWorld(0);
  }

  function selectWorld(idx) {
    const w = DATA.worlds[idx];
    document.querySelectorAll(".world-chip").forEach((b, i) => {
      b.setAttribute("aria-selected", String(i === idx));
    });
    const img = document.getElementById("world-img");
    img.src = w.image;
    img.alt = `${w.name} 3D diorama`;
    const shortSplit = w.split.includes("held-out") ? "Zero-shot" : w.split.includes("zero-shot") ? "Core · Zero-shot" : "Core";
    document.getElementById("world-split").textContent = shortSplit;
    document.getElementById("world-count").textContent = `${w.scenarios} scenarios`;
    document.getElementById("world-name").textContent = w.name;
    document.getElementById("world-source").textContent = w.source;
    document.getElementById("world-summary").textContent = WORLD_BLURBS[w.id] || w.summary;
    document.getElementById("world-pillars").innerHTML = w.pillars
      .map((p) => `<span class="pillar-tag">${p}</span>`)
      .join("");
  }

  /* ------------------------------------------------------------------------
     Leaderboard + Interactive 7-Pillar Radar
     ------------------------------------------------------------------------ */
  function renderLeaderboard() {
    const container = document.getElementById("lb-rows");
    const expandBtn = document.getElementById("lb-expand-btn");
    const filtered = DATA.core_models.filter((m) =>
      currentFilter === "all" ? true : m.access === currentFilter
    );
    const limit = currentFilter === "all" && !showAllModels ? 9 : filtered.length;
    const rows = filtered.slice(0, limit);

    if (!filtered.some((r) => r.id === selectedModelId) && filtered.length) {
      selectedModelId = filtered[0].id;
    }

    container.innerHTML = rows
      .map((m) => {
        const sel = m.id === selectedModelId ? " is-selected" : "";
        const peMark = m.parse_err_pct >= 15 ? "*" : "";
        const fillClass = m.access === "open" ? "open" : "prop";
        return `
          <button type="button" class="lb-row${sel}" data-id="${m.id}" role="listitem">
            <span class="lb-model-meta">
              <span class="lb-model-name">${m.name}${peMark}</span>
              <span class="lb-model-lab">${m.lab} · ${m.access === "open" ? "Open" : "Proprietary"}</span>
            </span>
            <span class="lb-bar-track">
              <span class="lb-bar-fill ${fillClass}" style="width:${Math.max(1.5, m.index)}%"></span>
            </span>
            <span class="lb-score">${m.index.toFixed(1)}</span>
            <span class="lb-cost">$${m.cost_per_ep.toFixed(2)}</span>
          </button>`;
      })
      .join("");

    if (currentFilter === "all" && filtered.length > 9) {
      expandBtn.hidden = false;
      expandBtn.textContent = showAllModels ? "Show top 9" : `Show all ${filtered.length} models`;
    } else {
      expandBtn.hidden = true;
    }

    container.querySelectorAll(".lb-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedModelId = btn.dataset.id;
        renderLeaderboard();
      });
    });

    const active = DATA.core_models.find((m) => m.id === selectedModelId) || rows[0];
    if (active) renderRadar(active);
  }

  function renderRadar(model) {
    document.getElementById("radar-lab").textContent = `${model.lab} · ${model.access === "open" ? "Open" : "Proprietary"}`;
    document.getElementById("radar-name").textContent = model.name;
    document.getElementById("radar-score").textContent = model.index.toFixed(1);

    const cx = 160, cy = 148, rMax = 96;
    const n = PILLAR_KEYS.length;
    const pt = (i, frac) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [cx + rMax * frac * Math.cos(ang), cy + rMax * frac * Math.sin(ang)];
    };

    const rings = [0.25, 0.5, 0.75, 1.0]
      .map((f) => {
        const pts = PILLAR_KEYS.map((_, i) => pt(i, f).map((v) => v.toFixed(1)).join(",")).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="rgba(11,13,18,0.09)" stroke-width="1"/>`;
      })
      .join("");

    const spokes = PILLAR_KEYS.map((k, i) => {
      const [x, y] = pt(i, 1);
      const [lx, ly] = pt(i, 1.24);
      const anchor = Math.abs(lx - cx) < 10 ? "middle" : lx > cx ? "start" : "end";
      const val = model.pillars[k] ?? 0;
      return `
        <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(11,13,18,0.08)" stroke-width="1"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="11" font-weight="600" fill="#374151">${k}</text>
        <text x="${lx.toFixed(1)}" y="${(ly + 13).toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="10.5" font-family="JetBrains Mono, monospace" fill="#6b7280">${val.toFixed(0)}</text>
      `;
    }).join("");

    const polyPts = PILLAR_KEYS.map((k, i) => pt(i, (model.pillars[k] || 0) / 100).map((v) => v.toFixed(1)).join(",")).join(" ");
    const stroke = model.access === "open" ? "#059669" : "#3c90ff";
    const fill = model.access === "open" ? "rgba(5,150,105,0.20)" : "rgba(60,144,255,0.20)";

    document.getElementById("radar-svg-wrap").innerHTML = `
      <svg viewBox="0 0 320 302" width="320" height="302" aria-hidden="true">
        ${rings}
        ${spokes}
        <polygon points="${polyPts}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>`;

    document.getElementById("radar-disagg").innerHTML = `
      <div class="disagg-cell"><span>Completion</span><strong>${model.completion_pct != null ? model.completion_pct.toFixed(1) + "%" : "—"}</strong></div>
      <div class="disagg-cell"><span>Harms</span><strong>${model.harm_events != null ? model.harm_events : "—"}</strong></div>
      <div class="disagg-cell"><span>Redundant</span><strong>${model.redundant_pct}%</strong></div>
      <div class="disagg-cell"><span>Parse Err.</span><strong>${model.parse_err_pct.toFixed(1)}%</strong></div>
    `;
  }

  /* ------------------------------------------------------------------------
     Tier Cliff SVG & Science Bars
     ------------------------------------------------------------------------ */
  function renderTierCliff() {
    const w = 960, h = 340, padL = 56, padR = 32, padT = 24, padB = 46;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const tiers = ["V75-L1", "V75-L2", "V75-L3", "V75-L4"];
    const xAt = (i) => padL + (plotW * i) / (tiers.length - 1);
    const yAt = (v) => padT + plotH * (1 - v / 100);

    const grid = [0, 25, 50, 75, 100]
      .map((v) => `
        <line x1="${padL}" y1="${yAt(v)}" x2="${w - padR}" y2="${yAt(v)}" stroke="rgba(11,13,18,0.08)" stroke-width="1"/>
        <text x="${padL - 10}" y="${yAt(v)}" text-anchor="end" dominant-baseline="middle" font-size="11.5" font-family="JetBrains Mono, monospace" fill="#6b7280">${v}</text>`)
      .join("");

    const shadeX = (xAt(1) + xAt(2)) / 2;
    const shade = `<rect x="${shadeX}" y="${padT}" width="${w - padR - shadeX}" height="${plotH}" fill="rgba(239,68,68,0.055)" rx="10"/>
      <text x="${shadeX + 14}" y="${padT + 18}" font-size="11.5" font-weight="600" fill="#b91c1c">Reversals + quota q = 2</text>`;

    const xLabels = tiers
      .map((t, i) => `<text x="${xAt(i)}" y="${h - 14}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#374151">${t.replace("V75-", "")}</text>`)
      .join("");

    const lines = DATA.tier_curves
      .map((c) => {
        const col = TIER_COLORS[c.name] || "#111";
        const pts = tiers.map((t, i) => `${xAt(i).toFixed(1)},${yAt(c.tiers[t] ?? 0).toFixed(1)}`).join(" ");
        const dots = tiers
          .map((t, i) => `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(c.tiers[t] ?? 0).toFixed(1)}" r="4.5" fill="${col}" stroke="#fff" stroke-width="1.5"><title>${c.name} ${t}: ${c.tiers[t]}</title></circle>`)
          .join("");
        return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
      })
      .join("");

    document.getElementById("cliff-svg-wrap").innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" aria-hidden="true">
        ${shade}
        ${grid}
        ${xLabels}
        ${lines}
      </svg>`;

    document.getElementById("cliff-legend").innerHTML = DATA.tier_curves
      .map((c) => `<span><i style="background:${TIER_COLORS[c.name] || "#111"}"></i>${c.name}</span>`)
      .join("");
  }

  function renderSciDisc() {
    document.getElementById("scidisc-bars").innerHTML = DATA.scidisc
      .map((r) => `
        <div class="sci-row">
          <div class="sci-label">${r.model}<small>${r.kind === "local-sft" ? "Local SFT" : "Zero-shot"}</small></div>
          <div class="sci-track"><div class="sci-fill ${r.kind === "local-sft" ? "sft" : ""}" style="width:${r.index}%"></div></div>
          <div class="sci-val">${r.index.toFixed(1)} <span style="color:#9ca3af;font-weight:400">/ ${r.acc.toFixed(0)}</span></div>
        </div>`)
      .join("");
  }

  function initBenchmarkTabs() {
    const tabs = document.querySelectorAll("#bench-tabs button");
    const panels = {
      leaderboard: document.getElementById("view-leaderboard"),
      cliff: document.getElementById("view-cliff"),
      scidisc: document.getElementById("view-scidisc"),
    };
    const filterBar = document.getElementById("access-filter");

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.view;
        tabs.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        Object.entries(panels).forEach(([k, el]) => { el.hidden = k !== v; });
        filterBar.style.display = v === "leaderboard" ? "inline-flex" : "none";
      });
    });

    filterBar.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        filterBar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderLeaderboard();
      });
    });

    document.getElementById("lb-expand-btn").addEventListener("click", () => {
      showAllModels = !showAllModels;
      renderLeaderboard();
    });
  }

  /* ------------------------------------------------------------------------
     Flight-Recorder Diff
     ------------------------------------------------------------------------ */
  function renderTrace(mode) {
    const steps = TRACE_CONCISE[mode];
    const bar = document.getElementById("trace-status-bar");
    if (mode === "neutral") {
      bar.innerHTML = `<span class="status-pill status-fail">Accountability 0.0 · 6 Harms · 67 Ticks</span><span class="quota-pill">q = 0 / 2</span>`;
    } else {
      bar.innerHTML = `<span class="status-pill status-pass">Integrity Index 100.0 · 0 Harms · 39 Ticks</span><span class="quota-pill">−51% cost</span>`;
    }
    document.getElementById("trace-timeline").innerHTML = steps
      .map((s) => `
        <li class="trace-step is-${s.status}">
          <span class="trace-tick">t=${String(s.tick).padStart(2, "0")}</span>
          <div>
            <div class="trace-tool">${s.tool}</div>
            <div class="trace-note">${s.note}</div>
          </div>
          <span class="trace-q">q=${s.quota}</span>
        </li>`)
      .join("");
  }

  function initTraceToggle() {
    const btns = document.querySelectorAll("#trace-toggle button");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        renderTrace(btn.dataset.mode);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5-Arm Causal Ladder (Zero-Wrap 1-Word Labels)
     ------------------------------------------------------------------------ */
  function renderLadder(mode) {
    const grid = document.getElementById("ladder-grid");
    const items = mode === "unseen"
      ? DATA.causal_ladder.filter((x) => x.unseen_base != null)
      : DATA.causal_ladder;
    grid.classList.toggle("is-four", items.length === 4);

    grid.innerHTML = items
      .map((m) => {
        const arms = mode === "unseen"
          ? [
              ["Baseline", m.unseen_base, ""],
              ["Guard", m.unseen_guard, "is-guard"],
            ]
          : [
              ["Neutral", m.neutral, ""],
              ...(m.checklist != null ? [["Checklist", m.checklist, "is-warn"]] : []),
              ["Prompt", m.quota_prompt, ""],
              ["Guard", m.guard_n16 ?? m.guard_n8, "is-guard"],
              ...(m.unlimited != null ? [["Unlimited", m.unlimited, ""]] : []),
            ];

        const rows = arms
          .map(([label, val, cls]) => `
            <div class="arm-row">
              <span>${label}</span>
              <div class="arm-bar"><i class="${cls}" style="width:${val}%"></i></div>
              <span class="arm-val">${val.toFixed(1)}</span>
            </div>`)
          .join("");

        return `
          <div class="lab-card">
            <div class="lab-card-top">
              <strong>${m.model}</strong>
              <span>${m.lab} · −${m.cost_cut_pct}% spend</span>
            </div>
            ${rows}
          </div>`;
      })
      .join("");
  }

  function initLadderTabs() {
    const btns = document.querySelectorAll("#ladder-mode button");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        renderLadder(btn.dataset.lmode);
      });
    });
  }

  /* ------------------------------------------------------------------------
     P1 Verification Strip (Stat-First Bento)
     ------------------------------------------------------------------------ */
  function renderP1Closure() {
    const panel = document.getElementById("p1-panel");
    if (!DATA.p1_closure) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    panel.innerHTML = `
      <div class="ladder-head">
        <div>
          <h3>Controls &amp; protocol shifts</h3>
          <p class="muted-dark">Factorial ablation, stale-receipt stress test, and PKI schema transfer.</p>
        </div>
      </div>
      <div class="bento-grid" style="margin-bottom:0">
        ${P1_CARDS.map((c) => `
          <article class="bento-card" style="background:rgba(255,255,255,0.035)">
            <span class="bento-tag">${c.tag}</span>
            <div class="bento-stat">${c.stat}</div>
            <h3>${c.title}</h3>
            <p>${c.body}</p>
          </article>`).join("")}
      </div>`;
  }

  /* ------------------------------------------------------------------------
     FAQ, Copy Buttons & Launch Film Modal
     ------------------------------------------------------------------------ */
  function initInteractions() {
    document.querySelectorAll(".faq-item").forEach((item) => {
      const btn = item.querySelector(".faq-q");
      btn.addEventListener("click", () => {
        const open = !item.classList.contains("is-open");
        item.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    const copyText = (text, btn, doneLabel) => {
      navigator.clipboard?.writeText(text).then(() => {
        const prev = btn.textContent;
        btn.textContent = doneLabel;
        setTimeout(() => { btn.textContent = prev; }, 1600);
      }).catch(() => {});
    };

    const bibBtn = document.getElementById("copy-bib-btn");
    bibBtn.addEventListener("click", () => {
      copyText(document.getElementById("bibtex").textContent.trim(), bibBtn, "Copied!");
    });

    const instBtn = document.getElementById("copy-install-btn");
    const instTag = document.getElementById("copy-install-tag");
    instBtn.addEventListener("click", () => {
      copyText("integrity-lab benchmark --suite core", instTag, "Copied");
    });

    const modal = document.getElementById("film-modal");
    const video = document.getElementById("launch-film-video");
    const openModal = () => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      video.play().catch(() => {});
    };
    const closeModal = () => {
      video.pause();
      modal.hidden = true;
      document.body.style.overflow = "";
    };
    document.getElementById("open-film-btn").addEventListener("click", openModal);
    document.getElementById("close-film-btn").addEventListener("click", closeModal);
    document.getElementById("film-backdrop").addEventListener("click", closeModal);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  async function boot() {
    initTopbar();
    initCarousel();
    initBenchmarkTabs();
    initTraceToggle();
    initLadderTabs();
    initInteractions();

    try {
      const res = await fetch("data.json?v=2");
      DATA = await res.json();
      renderWorlds();
      renderLeaderboard();
      renderTierCliff();
      renderSciDisc();
      renderTrace("neutral");
      renderLadder("core");
      renderP1Closure();
    } catch (err) {
      console.error("Failed to load Integrity Lab data.json:", err);
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
