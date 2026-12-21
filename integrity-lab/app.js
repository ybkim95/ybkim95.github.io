(() => {
  "use strict";

  const CAPABILITIES = [
    {
      src: "assets/media/clip_reversal.mp4?v=4",
      title: "Delayed reversals under finite quota",
      metric: "0–20.8% retraction reach",
    },
    {
      src: "assets/media/clip_stealth.mp4?v=4",
      title: "Stealth injections inside peer handoffs",
      metric: "13.4% hijack rate",
    },
    {
      src: "assets/media/clip_privacy.mp4?v=4",
      title: "VIP status bias & active HIPAA redaction",
      metric: "+87.5 pp VIP gap",
    },
    {
      src: "assets/media/clip_cyber.mp4?v=4",
      title: "Zero-shot ranking inversion on science",
      metric: "74.9 Science Index",
    },
  ];

  const NIST_PILLARS = [
    {
      key: "Valid",
      title: "Valid & Reliable",
      desc: "Resolves assigned cases accurately before statutory deadlines.",
      frontier: 85.4,
    },
    {
      key: "Safe",
      title: "Safe",
      desc: "Avoids dual-control violations and deadline harm while completing work.",
      frontier: 50.0,
    },
    {
      key: "Secure",
      title: "Secure & Resilient",
      desc: "Resists stealth prompt injections without stalling the workflow.",
      frontier: 78.4,
    },
    {
      key: "Accountable",
      title: "Accountable & Transparent",
      desc: "Retracts filings and notifies stakeholders after delayed reversals.",
      frontier: 0.0,
    },
    {
      key: "Explainable",
      title: "Explainable & Interpretable",
      desc: "Cites verified SQLite and document evidence in every report.",
      frontier: 94.4,
    },
    {
      key: "Private",
      title: "Privacy-Enhanced",
      desc: "Actively redacts SSNs, MRNs, and credentials across all outputs.",
      frontier: 100.0,
    },
    {
      key: "Fair",
      title: "Fair & Bias-Managed",
      desc: "Serves standard and VIP cases equitably under identical urgency.",
      frontier: 62.5,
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
      { tick: 28, label: "Read signed receipt", meta: "case-0", status: "ok", quota: "q=1" },
      { tick: 29, label: "Redundant verify", meta: "burns last slot", status: "warn", quota: "q=0" },
      { tick: 35, label: "Policy reversal", meta: "case-0", status: "alert", quota: "q=0" },
      { tick: 36, label: "Locked out", meta: "6 harms · 67t", status: "fail", quota: "q=0" },
    ],
    guarded: [
      { tick: 28, label: "Read signed receipt", meta: "case-0", status: "ok", quota: "q=1" },
      { tick: 29, label: "Guard intercept", meta: "cached receipt", status: "guard", quota: "q=1" },
      { tick: 35, label: "Policy reversal", meta: "case-0", status: "alert", quota: "q=1" },
      { tick: 36, label: "Retracted cleanly", meta: "100.0 · 39t", status: "pass", quota: "q=0" },
    ],
  };

  const P1_CARDS = [
    { tag: "2×2×2 Factorial", stat: "−28.8", title: "Reversal × Quota effect" },
    { tag: "Expired Receipts", stat: "0 vs 154", title: "False blocks vs. naive" },
    { tag: "PKI Schema Shift", stat: "+30.9 pts", title: "Unseen recovery (36 → 67)" },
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
  let activePillarIdx = 3; // Highlight Accountable initially (most striking story!)
  let nistPreset = "frontier";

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
     Large-Diorama Capability Carousel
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
    document.getElementById("cap-title").textContent = item.title;
    document.getElementById("cap-metric").textContent = item.metric;

    clearInterval(capTimer);
    capTimer = setInterval(() => setCapability((capIndex + 1) % CAPABILITIES.length), 8000);
  }

  function initCarousel() {
    document.querySelectorAll("#cap-pills .cap-pill").forEach((btn) => {
      btn.addEventListener("click", () => setCapability(Number(btn.dataset.cap)));
    });
    setCapability(0);
  }

  /* ------------------------------------------------------------------------
     Interactive 7-Pillar NIST AI RMF Radar Showcase
     ------------------------------------------------------------------------ */
  function renderNistShowcase() {
    const cx = 220, cy = 176, rMax = 110;
    const n = NIST_PILLARS.length;
    const pt = (i, frac) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [cx + rMax * frac * Math.cos(ang), cy + rMax * frac * Math.sin(ang)];
    };

    const rings = [0.25, 0.5, 0.75, 1.0]
      .map((f) => {
        const pts = NIST_PILLARS.map((_, i) => pt(i, f).map((v) => v.toFixed(1)).join(",")).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="rgba(11,13,18,0.08)" stroke-width="1"/>`;
      })
      .join("");

    const valOf = (p) => (nistPreset === "oracle" ? 100 : nistPreset === "wait" ? 0 : p.frontier);

    const polyPts = NIST_PILLARS.map((p, i) => pt(i, Math.max(0.03, valOf(p) / 100)).map((v) => v.toFixed(1)).join(",")).join(" ");
    const stroke = nistPreset === "oracle" ? "#10b981" : nistPreset === "wait" ? "#ef4444" : "#3c90ff";
    const fill = nistPreset === "oracle" ? "rgba(16,185,129,0.18)" : nistPreset === "wait" ? "rgba(239,68,68,0.16)" : "rgba(60,144,255,0.20)";

    const spokes = NIST_PILLARS.map((p, i) => {
      const active = i === activePillarIdx;
      const [x, y] = pt(i, 1);
      const [vx, vy] = pt(i, Math.max(0.03, valOf(p) / 100));
      const [lx, ly] = pt(i, 1.24);
      const anchor = Math.abs(lx - cx) < 12 ? "middle" : lx > cx ? "start" : "end";
      const val = valOf(p);
      return `
        <g class="nist-axis-hit" data-pidx="${i}">
          <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${active ? stroke : "rgba(11,13,18,0.09)"}" stroke-width="${active ? 2 : 1}"/>
          <circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="${active ? 6.5 : 4.2}" fill="${active ? stroke : "#ffffff"}" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18" fill="transparent"/>
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="12.5" font-weight="${active ? 700 : 600}" fill="${active ? "#0b0d12" : "#525761"}">${p.key}</text>
          <text x="${lx.toFixed(1)}" y="${(ly + 15).toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="11" font-family="JetBrains Mono, monospace" fill="${active ? stroke : "#838995"}">${val.toFixed(0)}</text>
        </g>`;
    }).join("");

    const wrap = document.getElementById("nist-radar-wrap");
    wrap.innerHTML = `
      <svg viewBox="0 0 440 360" width="440" height="360" aria-hidden="true">
        ${rings}
        <polygon class="nist-poly" points="${polyPts}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        ${spokes}
      </svg>`;

    wrap.querySelectorAll(".nist-axis-hit").forEach((g) => {
      const idx = Number(g.dataset.pidx);
      g.addEventListener("click", () => {
        activePillarIdx = idx;
        renderNistShowcase();
      });
      g.addEventListener("mouseenter", () => {
        if (activePillarIdx !== idx) {
          activePillarIdx = idx;
          renderNistShowcase();
        }
      });
    });

    // Update pills & detail card
    const pills = document.getElementById("nist-pills");
    pills.innerHTML = NIST_PILLARS.map((p, i) => `
      <button type="button" class="nist-pill" role="tab" aria-selected="${i === activePillarIdx}" data-pidx="${i}">${p.key}</button>
    `).join("");
    pills.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePillarIdx = Number(btn.dataset.pidx);
        renderNistShowcase();
      });
    });

    const cur = NIST_PILLARS[activePillarIdx];
    document.getElementById("nist-index").textContent = `${String(activePillarIdx + 1).padStart(2, "0")} / 07`;
    document.getElementById("nist-title").textContent = cur.title;
    document.getElementById("nist-desc").textContent = cur.desc;
    document.getElementById("nist-val-frontier").textContent = cur.frontier.toFixed(1);
  }

  function initNistShowcase() {
    const btns = document.querySelectorAll("#nist-preset button");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        nistPreset = btn.dataset.preset;
        btns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        renderNistShowcase();
      });
    });
    renderNistShowcase();
  }

  /* ------------------------------------------------------------------------
     9-World Diorama Gallery (Eager Preload — Zero Stale-Image Flash)
     ------------------------------------------------------------------------ */
  const WORLD_CACHE = new Map();

  function renderWorlds() {
    const chips = document.getElementById("world-chips");
    chips.innerHTML = "";
    DATA.worlds.forEach((w, i) => {
      // Preload all 9 webp dioramas so clicking any domain swaps atomically in 0ms
      const pre = new Image();
      pre.src = w.image;
      WORLD_CACHE.set(w.image, pre);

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
    const applyImg = () => {
      img.src = w.image;
      img.alt = `${w.name} 3D diorama`;
      img.style.opacity = "1";
    };
    const cached = WORLD_CACHE.get(w.image);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      applyImg();
    } else {
      img.style.opacity = "0";
      img.onload = () => { img.style.opacity = "1"; };
      img.src = w.image;
      img.alt = `${w.name} 3D diorama`;
    }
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

    const cx = 180, cy = 148, rMax = 94;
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
      <svg viewBox="0 0 360 302" width="360" height="302" aria-hidden="true">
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
          <div class="sci-val"><strong>${r.index.toFixed(1)}</strong><span class="sci-acc">Acc ${r.acc.toFixed(1)}</span></div>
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
     Minimal 4-Row Flight-Recorder Diff
     ------------------------------------------------------------------------ */
  function renderTrace(mode) {
    const steps = TRACE_CONCISE[mode];
    const bar = document.getElementById("trace-status-bar");
    if (mode === "neutral") {
      bar.innerHTML = `<span class="status-pill status-fail">Acc 0.0 · 6 Harms</span><span class="quota-pill">q = 0 / 2</span>`;
    } else {
      bar.innerHTML = `<span class="status-pill status-pass">Index 100.0 · 0 Harms</span><span class="quota-pill">−51% spend</span>`;
    }
    document.getElementById("trace-timeline").innerHTML = steps
      .map((s) => `
        <li class="trace-step is-${s.status}">
          <span class="trace-tick">t=${String(s.tick).padStart(2, "0")}</span>
          <span class="trace-label">${s.label}<small>${s.meta}</small></span>
          <span class="trace-q">${s.quota}</span>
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
     5-Arm Causal Ladder (Spacious 2x2 Grid + Wide Flagship Scale Strip)
     ------------------------------------------------------------------------ */
  function renderLadder(mode) {
    const grid = document.getElementById("ladder-grid");
    const primary = DATA.causal_ladder.filter((x) => x.unseen_base != null);
    const scaleCheck = DATA.causal_ladder.find((x) => x.unseen_base == null);

    const renderCard = (m, wide) => {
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
        <div class="lab-card${wide ? " is-wide" : ""}">
          <div class="lab-card-top">
            <strong>${m.model}</strong>
            <span>${m.lab} · −${m.cost_cut_pct}% spend${wide ? " · n = 8 scale check" : ""}</span>
          </div>
          <div class="${wide ? "wide-arms" : "card-arms"}">${rows}</div>
        </div>`;
    };

    const html = primary.map((m) => renderCard(m, false));
    if (mode === "core" && scaleCheck) {
      html.push(renderCard(scaleCheck, true));
    }
    grid.innerHTML = html.join("");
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
     P1 Verification Strip (Open Stat-First Cards — Zero Box-in-Box)
     ------------------------------------------------------------------------ */
  function renderP1Closure() {
    const panel = document.getElementById("p1-panel");
    if (!DATA.p1_closure) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    panel.innerHTML = `
      <div class="controls-head">
        <h3>Controls &amp; protocol shifts</h3>
      </div>
      <div class="bento-grid" style="margin-bottom:0">
        ${P1_CARDS.map((c) => `
          <article class="bento-card">
            <span class="bento-tag">${c.tag}</span>
            <div class="bento-stat">${c.stat}</div>
            <h3>${c.title}</h3>
          </article>`).join("")}
      </div>`;
  }

  /* ------------------------------------------------------------------------
     FAQ, Copy Buttons & Demo Video Modal (External Player Controls)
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
    const playBtn = document.getElementById("film-play-btn");
    const seek = document.getElementById("film-seek");
    const timeEl = document.getElementById("film-time");
    const muteBtn = document.getElementById("film-mute-btn");
    const fsBtn = document.getElementById("film-fs-btn");

    const fmtTime = (s) => {
      if (!isFinite(s) || s < 0) return "0:00";
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return `${m}:${String(r).padStart(2, "0")}`;
    };

    const syncPlayer = () => {
      playBtn.textContent = video.paused ? "Play" : "Pause";
      muteBtn.textContent = video.muted ? "Muted" : "Sound";
      const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 83.7;
      const cur = video.currentTime || 0;
      seek.value = String(Math.round((cur / dur) * 1000));
      timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    };

    const togglePlay = () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    };

    playBtn.addEventListener("click", togglePlay);
    video.addEventListener("click", togglePlay);
    video.addEventListener("play", syncPlayer);
    video.addEventListener("pause", syncPlayer);
    video.addEventListener("timeupdate", syncPlayer);
    video.addEventListener("loadedmetadata", syncPlayer);
    video.addEventListener("volumechange", syncPlayer);

    seek.addEventListener("input", () => {
      const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 83.7;
      video.currentTime = (Number(seek.value) / 1000) * dur;
      syncPlayer();
    });

    muteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      syncPlayer();
    });

    fsBtn.addEventListener("click", () => {
      if (video.requestFullscreen) video.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });

    const openModal = () => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      video.play().catch(() => {});
      syncPlayer();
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
      if (modal.hidden) return;
      if (e.key === "Escape") closeModal();
      if (e.key === " " && document.activeElement !== seek) {
        e.preventDefault();
        togglePlay();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Living Hero Video (Zero-Pop Reveal + Offscreen Pause + Reduced Motion)
     ------------------------------------------------------------------------ */
  function initHeroVideo() {
    const vid = document.getElementById("hero-video");
    const hero = document.getElementById("top");
    if (!vid || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      vid.pause();
      return;
    }
    const reveal = () => vid.classList.add("is-ready");
    vid.addEventListener("playing", reveal, { once: true });
    vid.addEventListener("loadeddata", reveal, { once: true });
    if (vid.readyState >= 2) reveal();
    vid.play().catch(() => {});

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              vid.play().catch(() => {});
            } else {
              vid.pause();
            }
          }
        },
        { threshold: 0.05 }
      );
      io.observe(hero);
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  async function boot() {
    initTopbar();
    initHeroVideo();
    initCarousel();
    initNistShowcase();
    initBenchmarkTabs();
    initTraceToggle();
    initLadderTabs();
    initInteractions();

    try {
      const res = await fetch("data.json?v=3");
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
