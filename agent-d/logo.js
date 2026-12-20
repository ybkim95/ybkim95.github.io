/* Agent^d emblem: 1 -> 4 -> 9 -> 16 discrete isometric agent nodes across four
 * management tiers (d=3 apex down to d=0 workers) linked by subtle delegation edges.
 * Same geometry renders the live hero emblem, navbar mark, favicon, and social card. */
(function (root) {
  "use strict";

  const CY = 0.45;
  const PERIOD = 6.8;
  const W = (2 * Math.PI) / PERIOD;

  // Bottom-to-top tiers: lower tiers fan out into MORE discrete sub-agents (4x4 -> 3x3 -> 2x2 -> 1)
  const FULL_TIERS = [
    { d: 0, n: 4, span: 0.92, gap: 0.042, baseH: 0.14, thick: 0.036, phase: 0.0, top: [52, 168, 83],  sideL: [34, 124, 60],  sideR: [42, 146, 72]  }, // 16 workers
    { d: 1, n: 3, span: 0.68, gap: 0.048, baseH: 0.44, thick: 0.038, phase: 1.1, top: [251, 188, 4],  sideL: [194, 134, 0],  sideR: [224, 160, 6]  }, // 9 leads
    { d: 2, n: 2, span: 0.44, gap: 0.056, baseH: 0.74, thick: 0.040, phase: 2.2, top: [234, 67, 53],  sideL: [176, 40, 30],  sideR: [206, 52, 42]  }, // 4 managers
    { d: 3, n: 1, span: 0.20, gap: 0.0,   baseH: 1.03, thick: 0.044, phase: 3.3, top: [66, 133, 244], sideL: [38, 88, 188],  sideR: [50, 110, 218] }, // 1 director
  ];

  // Compact 3-tier version (1 -> 4 -> 9) for crisp small favicon / navbar readability
  const COMPACT_TIERS = [
    { d: 0, n: 3, span: 0.90, gap: 0.056, baseH: 0.16, thick: 0.048, phase: 0.0, top: [52, 168, 83],  sideL: [34, 124, 60],  sideR: [42, 146, 72]  },
    { d: 1, n: 2, span: 0.56, gap: 0.068, baseH: 0.54, thick: 0.050, phase: 1.4, top: [251, 188, 4],  sideL: [194, 134, 0],  sideR: [224, 160, 6]  },
    { d: 2, n: 1, span: 0.25, gap: 0.0,   baseH: 0.90, thick: 0.054, phase: 2.8, top: [66, 133, 244], sideL: [38, 88, 188],  sideR: [50, 110, 218] },
  ];

  const P = (x, y, h) => [x + y, (x - y) * CY - h];
  const poly = (pts) => "M" + pts.map((p) => p[0].toFixed(4) + " " + p[1].toFixed(4)).join("L") + "Z";

  function rgb(c, lift) {
    const k = lift || 0;
    return (
      "rgb(" +
      c
        .map((v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))))
        .join(",") +
      ")"
    );
  }

  function tierH(T, t, cx, cy) {
    const breathe = 0.022 * Math.sin(W * t - T.phase * 0.7);
    const ripple = 0.009 * Math.sin(W * t * 1.4 - (cx + cy) * 2.6 + T.d * 0.9);
    return T.baseH + breathe + ripple;
  }

  function floorLines(m) {
    const out = [];
    for (let k = 0; k <= m; k++) {
      const u = k / m;
      out.push([P(u, 0, 0), P(u, 1, 0)], [P(0, u, 0), P(1, u, 0)]);
    }
    return out;
  }

  function box(floor, compact) {
    const topH = compact ? 0.97 : 1.11;
    const topP = P(0.40, 0.60, topH);
    const botP = P(1, 0, 0);
    const padX = 0.09;
    const padY = 0.07;
    const minY = topP[1] - padY;
    const maxY = (floor ? botP[1] : P(0.96, 0.04, 0.08)[1]) + padY;
    return [-padX, minY, 2 + 2 * padX, maxY - minY];
  }

  // Compute all discrete agent cubes + hierarchical management edges at time t
  function frame(t, compact) {
    const tiers = compact ? COMPACT_TIERS : FULL_TIERS;
    const layerNodes = [];

    for (const T of tiers) {
      const n = T.n;
      const start = 0.5 - T.span / 2;
      const cell = (T.span - (n - 1) * T.gap) / n;
      const nodes = [];

      for (let j = n - 1; j >= 0; j--) {
        for (let i = 0; i < n; i++) {
          const x0 = start + i * (cell + T.gap);
          const y0 = start + j * (cell + T.gap);
          const x1 = x0 + cell;
          const y1 = y0 + cell;
          const cx = (x0 + x1) / 2;
          const cy = (y0 + y1) / 2;
          const h = tierH(T, t, cx, cy);
          const hb = h - T.thick;

          const shimmer = 0.07 * Math.sin(W * t * 1.3 - (cx + cy) * 3.1 + T.d * 0.7);
          const hi = 0.18 + 0.09 * (1 - cx) + 0.07 * cy + shimmer;
          const lo = -0.05 + 0.04 * (1 - cx) - 0.04 * (1 - cy) + shimmer * 0.4;
          const pHi = P(x0, y1, h);
          const pLo = P(x1, y0, h);

          nodes.push({
            d: T.d,
            i,
            j,
            cx,
            cy,
            h,
            hb,
            topCenter: P(cx, cy, h),
            botCenter: P(cx, cy, hb),
            top: poly([P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)]),
            wallL: poly([P(x0, y0, h), P(x1, y0, h), P(x1, y0, hb), P(x0, y0, hb)]),
            wallR: poly([P(x1, y0, h), P(x1, y1, h), P(x1, y1, hb), P(x1, y0, hb)]),
            wallLFill: rgb(T.sideL, 0),
            wallRFill: rgb(T.sideR, 0.05),
            g: [pHi[0], pHi[1], pLo[0], pLo[1]],
            c: [rgb(T.top, hi), rgb(T.top, lo)],
            // Painter's order: draw far-back nodes first (smaller cx - cy first)
            order: cx - cy,
          });
        }
      }
      nodes.sort((a, b) => a.order - b.order);
      layerNodes.push(nodes);
    }

    // Build clean parent -> child management edges between adjacent tiers (nearest parent by (cx, cy))
    const edgeGroups = [];
    for (let li = 0; li < layerNodes.length - 1; li++) {
      const children = layerNodes[li];
      const parents = layerNodes[li + 1];
      const segs = [];
      for (const ch of children) {
        let best = parents[0];
        let bestD = Infinity;
        for (const pa of parents) {
          const dist = (ch.cx - pa.cx) ** 2 + (ch.cy - pa.cy) ** 2;
          if (dist < bestD) {
            bestD = dist;
            best = pa;
          }
        }
        segs.push({ a: best.botCenter, b: ch.topCenter, parent: best, child: ch });
      }
      edgeGroups.push(segs);
    }

    // Two subtle glowing delegation / report pulses gliding along a clean root->leaf chain
    const pulses = [];
    if (!compact && edgeGroups.length === 3) {
      const phase = (((t % PERIOD) + PERIOD) % PERIOD) / PERIOD;
      const chainDown = [
        edgeGroups[2][1], // d=3 -> front-right d=2
        edgeGroups[1][4], // d=2 -> d=1
        edgeGroups[0][6], // d=1 -> d=0
      ].filter(Boolean);
      const chainUp = [
        edgeGroups[0][9],
        edgeGroups[1][5],
        edgeGroups[2][2],
      ].filter(Boolean);

      const sampleChain = (chain, u, reverse) => {
        const total = chain.length;
        const pos = Math.min(total - 0.0001, u * total);
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const seg = chain[idx];
        const p0 = reverse ? seg.b : seg.a;
        const p1 = reverse ? seg.a : seg.b;
        return [p0[0] + (p1[0] - p0[0]) * frac, p0[1] + (p1[1] - p0[1]) * frac];
      };
      if (chainDown.length === 3) {
        pulses.push({ p: sampleChain(chainDown, phase, false), fill: "#4285F4", r: 0.021 });
      }
      if (chainUp.length === 3) {
        pulses.push({ p: sampleChain(chainUp, (phase + 0.5) % 1, true), fill: "#34A853", r: 0.021 });
      }
    }

    return { layerNodes, edgeGroups, pulses };
  }

  // Static SVG string for favicon.svg and og.png
  function svgText(t, o) {
    o = Object.assign(
      { floor: true, compact: false, stroke: "#1c1b19", sw: 0.009, floorStroke: "#c2beb4", fsw: 0.0055, edgeStroke: "#8f8b82", esw: 0.007, id: "ad", pulses: true },
      o
    );
    const vb = box(o.floor, o.compact);
    const fr = frame(t == null ? 1.0 : t, o.compact);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((v) => v.toFixed(3)).join(" ")}"><defs>`;
    let gi = 0;
    for (const nodes of fr.layerNodes) {
      for (const n of nodes) {
        s += `<linearGradient id="${o.id}${gi}" gradientUnits="userSpaceOnUse" x1="${n.g[0].toFixed(4)}" y1="${n.g[1].toFixed(4)}" x2="${n.g[2].toFixed(4)}" y2="${n.g[3].toFixed(4)}"><stop offset="0" stop-color="${n.c[0]}"/><stop offset="1" stop-color="${n.c[1]}"/></linearGradient>`;
        gi++;
      }
    }
    s += "</defs>";
    if (o.floor) {
      s +=
        `<g stroke="${o.floorStroke}" stroke-width="${o.fsw}" stroke-linecap="round">` +
        floorLines(6)
          .map(([a, b]) => `<line x1="${a[0].toFixed(4)}" y1="${a[1].toFixed(4)}" x2="${b[0].toFixed(4)}" y2="${b[1].toFixed(4)}"/>`)
          .join("") +
        "</g>";
    }

    // Interleave layers & management connectors bottom-up for authentic 3D depth occlusion!
    gi = 0;
    for (let li = 0; li < fr.layerNodes.length; li++) {
      const nodes = fr.layerNodes[li];
      s += `<g stroke="${o.stroke}" stroke-width="${o.sw}" stroke-linejoin="round">`;
      for (const n of nodes) {
        s += `<path d="${n.wallL}" fill="${n.wallLFill}"/><path d="${n.wallR}" fill="${n.wallRFill}"/><path d="${n.top}" fill="url(#${o.id}${gi})"/>`;
        gi++;
      }
      s += "</g>";
      if (li < fr.edgeGroups.length) {
        s += `<g stroke="${o.edgeStroke}" stroke-width="${o.esw}" stroke-linecap="round" opacity="0.68">`;
        for (const seg of fr.edgeGroups[li]) {
          s += `<line x1="${seg.a[0].toFixed(4)}" y1="${seg.a[1].toFixed(4)}" x2="${seg.b[0].toFixed(4)}" y2="${seg.b[1].toFixed(4)}"/>`;
        }
        s += "</g>";
      }
    }
    if (o.pulses && fr.pulses.length) {
      for (const pu of fr.pulses) {
        s += `<circle cx="${pu.p[0].toFixed(4)}" cy="${pu.p[1].toFixed(4)}" r="${(pu.r * 1.8).toFixed(4)}" fill="${pu.fill}" opacity="0.22"/>`;
        s += `<circle cx="${pu.p[0].toFixed(4)}" cy="${pu.p[1].toFixed(4)}" r="${pu.r.toFixed(4)}" fill="${pu.fill}" stroke="#ffffff" stroke-width="0.007"/>`;
      }
    }
    s += "</svg>";
    return s;
  }

  let uid = 0;
  function mount(host, o) {
    o = Object.assign({ floor: true, compact: false, sw: 0.78, still: false, time: 1.0, pulses: true }, o);
    if (!host) return null;
    const NS = "http://www.w3.org/2000/svg";
    let svg = host;
    if (host.tagName.toLowerCase() !== "svg") {
      svg = document.createElementNS(NS, "svg");
      host.innerHTML = "";
      host.appendChild(svg);
    } else {
      svg.innerHTML = "";
    }
    const id = "adm" + ++uid + "-";
    const mk = (tag, a, p) => {
      const e = document.createElementNS(NS, tag);
      for (const k in a) e.setAttribute(k, a[k]);
      if (p) p.appendChild(e);
      return e;
    };
    svg.setAttribute("viewBox", box(o.floor, o.compact).join(" "));
    const defs = mk("defs", {}, svg);

    if (o.floor) {
      const fg = mk("g", { class: "mk-floor" }, svg);
      for (const [a, b] of floorLines(6)) {
        mk("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "vector-effect": "non-scaling-stroke" }, fg);
      }
    }

    const init = frame(o.time, o.compact);
    let gi = 0;
    const layerParts = [];
    const edgeParts = [];

    for (let li = 0; li < init.layerNodes.length; li++) {
      const g = mk("g", { class: "mk-tiles", "stroke-width": o.sw, "stroke-linejoin": "round" }, svg);
      const nParts = init.layerNodes[li].map((n) => {
        const lg = mk("linearGradient", { id: id + gi, gradientUnits: "userSpaceOnUse" }, defs);
        const s0 = mk("stop", { offset: 0 }, lg);
        const s1 = mk("stop", { offset: 1 }, lg);
        const wallL = mk("path", { fill: n.wallLFill, "vector-effect": "non-scaling-stroke" }, g);
        const wallR = mk("path", { fill: n.wallRFill, "vector-effect": "non-scaling-stroke" }, g);
        const top = mk("path", { fill: `url(#${id + gi})`, "vector-effect": "non-scaling-stroke" }, g);
        gi++;
        return { lg, s0, s1, wallL, wallR, top };
      });
      layerParts.push(nParts);

      if (li < init.edgeGroups.length) {
        const eg = mk("g", { class: "mk-edges" }, svg);
        const lines = init.edgeGroups[li].map(() =>
          mk("line", { "vector-effect": "non-scaling-stroke" }, eg)
        );
        edgeParts.push(lines);
      }
    }

    const pulseG = mk("g", { class: "mk-pulses" }, svg);
    const pulseEls =
      o.pulses && init.pulses.length
        ? init.pulses.map((pu) => ({
            halo: mk("circle", { r: pu.r * 1.85, fill: pu.fill, opacity: 0.22 }, pulseG),
            dot: mk("circle", { r: pu.r, fill: pu.fill, stroke: "#ffffff", "stroke-width": 0.007 }, pulseG),
          }))
        : [];

    function draw(t) {
      const fr = frame(t, o.compact);
      fr.layerNodes.forEach((nodes, li) => {
        const parts = layerParts[li];
        nodes.forEach((n, ni) => {
          const p = parts[ni];
          p.wallL.setAttribute("d", n.wallL);
          p.wallR.setAttribute("d", n.wallR);
          p.top.setAttribute("d", n.top);
          p.lg.setAttribute("x1", n.g[0]);
          p.lg.setAttribute("y1", n.g[1]);
          p.lg.setAttribute("x2", n.g[2]);
          p.lg.setAttribute("y2", n.g[3]);
          p.s0.setAttribute("stop-color", n.c[0]);
          p.s1.setAttribute("stop-color", n.c[1]);
        });
      });
      fr.edgeGroups.forEach((segs, ei) => {
        const lines = edgeParts[ei];
        segs.forEach((seg, si) => {
          lines[si].setAttribute("x1", seg.a[0]);
          lines[si].setAttribute("y1", seg.a[1]);
          lines[si].setAttribute("x2", seg.b[0]);
          lines[si].setAttribute("y2", seg.b[1]);
        });
      });
      if (o.pulses && pulseEls.length) {
        fr.pulses.forEach((pu, i) => {
          pulseEls[i].halo.setAttribute("cx", pu.p[0]);
          pulseEls[i].halo.setAttribute("cy", pu.p[1]);
          pulseEls[i].dot.setAttribute("cx", pu.p[0]);
          pulseEls[i].dot.setAttribute("cy", pu.p[1]);
        });
      }
    }

    draw(o.time);
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (o.still || rm) return { draw };

    let on = true, raf = 0, last = 0, cur = o.time;
    const loop = (now) => {
      raf = 0;
      if (!on || document.hidden) return;
      if (last) cur += Math.min(now - last, 50) / 1000;
      last = now;
      draw(cur);
      raf = requestAnimationFrame(loop);
    };
    const go = () => {
      if (!raf && on && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => {
        on = es[0].isIntersecting;
        go();
      }).observe(svg);
    }
    document.addEventListener("visibilitychange", go);
    go();
    return { draw };
  }

  const api = { mount, svgText, frame, box };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AgentDMark = api;
})(typeof window !== "undefined" ? window : globalThis);
