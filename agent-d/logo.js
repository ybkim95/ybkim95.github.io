/* Agent^d emblem: 1 -> 4 -> 9 -> 16 isometric agent tiles across four tiers.
 * Independent asynchronous channels illuminate specific parent-child edges,
 * levitate active agents, and glide delegation and report packets across layers. */
(function (root) {
  "use strict";

  const CY = 0.45;
  const PI2 = 2 * Math.PI;

  const FULL_TIERS = [
    { d: 0, n: 4, span: 0.92, gap: 0.044, baseH: 0.14, thick: 0.036, top: [52, 168, 83],  sideL: [34, 124, 60],  sideR: [42, 146, 72],  hex: "#34A853" },
    { d: 1, n: 3, span: 0.68, gap: 0.050, baseH: 0.45, thick: 0.038, top: [251, 188, 4],  sideL: [194, 134, 0],  sideR: [224, 160, 6],  hex: "#FBBC04" },
    { d: 2, n: 2, span: 0.44, gap: 0.058, baseH: 0.76, thick: 0.040, top: [234, 67, 53],  sideL: [176, 40, 30],  sideR: [206, 52, 42],  hex: "#EA4335" },
    { d: 3, n: 1, span: 0.20, gap: 0.0,   baseH: 1.06, thick: 0.044, top: [66, 133, 244], sideL: [38, 88, 188],  sideR: [50, 110, 218], hex: "#4285F4" },
  ];

  const COMPACT_TIERS = [
    { d: 0, n: 3, span: 0.90, gap: 0.058, baseH: 0.16, thick: 0.048, top: [52, 168, 83],  sideL: [34, 124, 60],  sideR: [42, 146, 72],  hex: "#34A853" },
    { d: 1, n: 2, span: 0.56, gap: 0.070, baseH: 0.55, thick: 0.050, top: [251, 188, 4],  sideL: [194, 134, 0],  sideR: [224, 160, 6],  hex: "#FBBC04" },
    { d: 2, n: 1, span: 0.25, gap: 0.0,   baseH: 0.92, thick: 0.054, top: [66, 133, 244], sideL: [38, 88, 188],  sideR: [50, 110, 218], hex: "#4285F4" },
  ];

  // Four asynchronous management channels with mutually prime periods and staggered offsets
  // edgeGroup 2: d=3 <-> d=2 (4 edges)
  // edgeGroup 1: d=2 <-> d=1 (9 edges)
  // edgeGroup 0: d=1 <-> d=0 (16 edges)
  const CHANNELS = [
    { eg: 2, seq: [1, 3, 2, 0],               period: 3.1, offset: 0.2,  dir: "down", color: "#4285F4" }, // apex delegates to a d=2 manager
    { eg: 1, seq: [7, 2, 5, 0, 8, 3, 6, 1],   period: 2.5, offset: 1.15, dir: "down", color: "#EA4335" }, // d=2 manager directs a d=1 lead
    { eg: 0, seq: [11, 4, 14, 1, 9, 13, 6, 2],period: 2.1, offset: 0.65, dir: "down", color: "#FBBC04" }, // d=1 lead assigns a d=0 worker
    { eg: 0, seq: [15, 7, 12, 3, 10, 5, 8, 0],period: 2.7, offset: 1.85, dir: "up",   color: "#34A853" }, // d=0 worker reports result upward
    { eg: 1, seq: [4, 8, 1, 6, 3, 7, 2, 5],   period: 3.7, offset: 2.40, dir: "up",   color: "#34A853" }, // d=1 lead escalates audit upward
  ];

  const P = (x, y, h) => [x + y, (x - y) * CY - h];
  const poly = (pts) => "M" + pts.map((p) => p[0].toFixed(4) + " " + p[1].toFixed(4)).join("L") + "Z";
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (u) => { const x = clamp01(u); return x * x * (3 - 2 * x); };
  const bell = (u, c, w) => Math.exp(-(((u - c) / w) ** 2));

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

  // Static topology (parent -> child mapping) computed once per mode
  function buildTopology(compact) {
    const tiers = compact ? COMPACT_TIERS : FULL_TIERS;
    const nodeSpecs = [];
    for (let li = 0; li < tiers.length; li++) {
      const T = tiers[li];
      const n = T.n;
      const start = 0.5 - T.span / 2;
      const cell = (T.span - (n - 1) * T.gap) / n;
      const arr = [];
      for (let j = n - 1; j >= 0; j--) {
        for (let i = 0; i < n; i++) {
          const x0 = start + i * (cell + T.gap);
          const y0 = start + j * (cell + T.gap);
          const x1 = x0 + cell;
          const y1 = y0 + cell;
          arr.push({
            li, d: T.d, T, i, j, x0, y0, x1, y1,
            cx: (x0 + x1) / 2,
            cy: (y0 + y1) / 2,
            order: (x0 + x1) / 2 - (y0 + y1) / 2,
          });
        }
      }
      arr.sort((a, b) => a.order - b.order);
      arr.forEach((nd, idx) => { nd.idx = idx; });
      nodeSpecs.push(arr);
    }

    const edgeSpecs = [];
    for (let li = 0; li < nodeSpecs.length - 1; li++) {
      const children = nodeSpecs[li];
      const parents = nodeSpecs[li + 1];
      const segs = [];
      for (const ch of children) {
        let best = parents[0];
        let bestD = Infinity;
        for (const pa of parents) {
          const dist = (ch.cx - pa.cx) ** 2 + (ch.cy - pa.cy) ** 2;
          if (dist < bestD) { bestD = dist; best = pa; }
        }
        segs.push({ eg: li, parent: best, child: ch });
      }
      edgeSpecs.push(segs);
    }
    return { tiers, nodeSpecs, edgeSpecs };
  }

  const TOPO_FULL = buildTopology(false);
  const TOPO_COMPACT = buildTopology(true);

  function floorLines(m) {
    const out = [];
    for (let k = 0; k <= m; k++) {
      const u = k / m;
      out.push([P(u, 0, 0), P(u, 1, 0)], [P(0, u, 0), P(1, u, 0)]);
    }
    return out;
  }

  function box(floor, compact) {
    const topH = compact ? 1.00 : 1.16;
    const topP = P(0.40, 0.60, topH);
    const botP = P(1, 0, 0);
    const padX = 0.09;
    const padY = 0.07;
    const minY = topP[1] - padY;
    const maxY = (floor ? botP[1] : P(0.96, 0.04, 0.08)[1]) + padY;
    return [-padX, minY, 2 + 2 * padX, maxY - minY];
  }

  function frame(t, compact) {
    const topo = compact ? TOPO_COMPACT : TOPO_FULL;
    // Per-node lift and glow accumulators from asynchronous interaction channels
    const liftMap = topo.nodeSpecs.map((arr) => new Float32Array(arr.length));
    const glowMap = topo.nodeSpecs.map((arr) => new Float32Array(arr.length));
    // Per-edge active highlight state
    const activeEdge = topo.edgeSpecs.map((arr) => arr.map(() => ({ strength: 0, color: null })));
    const activeChannels = [];

    if (!compact) {
      for (const ch of CHANNELS) {
        const segs = topo.edgeSpecs[ch.eg];
        const cycle = (t + ch.offset) / ch.period;
        const step = Math.floor(cycle);
        const u = cycle - step; // 0..1 within this interaction
        const eIdx = ch.seq[((step % ch.seq.length) + ch.seq.length) % ch.seq.length] % segs.length;
        const seg = segs[eIdx];

        // Smooth envelope for edge visibility & sender/receiver levitation
        const edgeEnv = smooth(u / 0.16) * smooth((1 - u) / 0.16);
        const sendEnv = bell(u, 0.22, 0.18);
        const recvEnv = bell(u, 0.78, 0.18);
        const pLift = ch.dir === "down" ? sendEnv : recvEnv;
        const cLift = ch.dir === "down" ? recvEnv : sendEnv;

        liftMap[seg.parent.li][seg.parent.idx] = Math.max(liftMap[seg.parent.li][seg.parent.idx], pLift);
        glowMap[seg.parent.li][seg.parent.idx] = Math.max(glowMap[seg.parent.li][seg.parent.idx], pLift);
        liftMap[seg.child.li][seg.child.idx] = Math.max(liftMap[seg.child.li][seg.child.idx], cLift);
        glowMap[seg.child.li][seg.child.idx] = Math.max(glowMap[seg.child.li][seg.child.idx], cLift);

        if (edgeEnv > activeEdge[ch.eg][eIdx].strength) {
          activeEdge[ch.eg][eIdx] = { strength: edgeEnv, color: ch.color };
        }
        const travel = smooth((u - 0.14) / 0.68);
        const pktOp = smooth((u - 0.12) / 0.08) * smooth((0.86 - u) / 0.08);
        activeChannels.push({ ch, seg, travel, pktOp });
      }
    }

    // Compute exact 3D isometric polygons for every agent node
    const layerNodes = topo.nodeSpecs.map((arr, li) =>
      arr.map((nd, idx) => {
        const T = nd.T;
        const idle = 0.011 * Math.sin((PI2 / 6.4) * t - T.d * 0.85 - (nd.cx + nd.cy) * 1.4);
        const actLift = 0.036 * liftMap[li][idx];
        const glow = glowMap[li][idx];
        const h = T.baseH + idle + actLift;
        const hb = h - T.thick;

        const hi = 0.16 + 0.08 * (1 - nd.cx) + 0.06 * nd.cy + 0.22 * glow;
        const lo = -0.06 + 0.04 * (1 - nd.cx) - 0.04 * (1 - nd.cy) + 0.14 * glow;
        const pHi = P(nd.x0, nd.y1, h);
        const pLo = P(nd.x1, nd.y0, h);

        return {
          topCenter: P(nd.cx, nd.cy, h),
          botCenter: P(nd.cx, nd.cy, hb),
          top: poly([P(nd.x0, nd.y0, h), P(nd.x1, nd.y0, h), P(nd.x1, nd.y1, h), P(nd.x0, nd.y1, h)]),
          wallL: poly([P(nd.x0, nd.y0, h), P(nd.x1, nd.y0, h), P(nd.x1, nd.y0, hb), P(nd.x0, nd.y0, hb)]),
          wallR: poly([P(nd.x1, nd.y0, h), P(nd.x1, nd.y1, h), P(nd.x1, nd.y1, hb), P(nd.x1, nd.y0, hb)]),
          wallLFill: rgb(T.sideL, 0.10 * glow),
          wallRFill: rgb(T.sideR, 0.05 + 0.12 * glow),
          g: [pHi[0], pHi[1], pLo[0], pLo[1]],
          c: [rgb(T.top, hi), rgb(T.top, lo)],
          glow,
        };
      })
    );

    const edgeGroups = topo.edgeSpecs.map((segs, eg) =>
      segs.map((seg, ei) => {
        const pa = layerNodes[seg.parent.li][seg.parent.idx];
        const ch = layerNodes[seg.child.li][seg.child.idx];
        const st = activeEdge[eg][ei];
        return {
          a: pa.botCenter,
          b: ch.topCenter,
          strength: st.strength,
          color: st.color,
        };
      })
    );

    const pulses = activeChannels.map(({ ch, seg, travel, pktOp }) => {
      const pa = layerNodes[seg.parent.li][seg.parent.idx].botCenter;
      const ca = layerNodes[seg.child.li][seg.child.idx].topCenter;
      const p0 = ch.dir === "down" ? pa : ca;
      const p1 = ch.dir === "down" ? ca : pa;
      return {
        p: [p0[0] + (p1[0] - p0[0]) * travel, p0[1] + (p1[1] - p0[1]) * travel],
        fill: ch.color,
        op: pktOp,
        r: 0.020,
      };
    });

    return { layerNodes, edgeGroups, pulses };
  }

  function svgText(t, o) {
    o = Object.assign(
      { floor: true, compact: false, stroke: "#1c1b19", sw: 0.0085, floorStroke: "#cac6bc", fsw: 0.005, edgeStroke: "#8c8981", esw: 0.006, id: "ad", pulses: true },
      o
    );
    const vb = box(o.floor, o.compact);
    const fr = frame(t == null ? 1.45 : t, o.compact);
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
        s += `<g stroke-linecap="round">`;
        for (const seg of fr.edgeGroups[li]) {
          const act = seg.strength > 0.08 && seg.color;
          const col = act ? seg.color : o.edgeStroke;
          const sw = act ? o.esw * (1 + 1.65 * seg.strength) : o.esw;
          const op = act ? 0.35 + 0.62 * seg.strength : 0.28;
          s += `<line x1="${seg.a[0].toFixed(4)}" y1="${seg.a[1].toFixed(4)}" x2="${seg.b[0].toFixed(4)}" y2="${seg.b[1].toFixed(4)}" stroke="${col}" stroke-width="${sw.toFixed(4)}" opacity="${op.toFixed(2)}"/>`;
        }
        s += "</g>";
      }
    }
    if (o.pulses && fr.pulses.length) {
      for (const pu of fr.pulses) {
        if (pu.op <= 0.04) continue;
        s += `<circle cx="${pu.p[0].toFixed(4)}" cy="${pu.p[1].toFixed(4)}" r="${(pu.r * 2.1).toFixed(4)}" fill="${pu.fill}" opacity="${(0.24 * pu.op).toFixed(2)}"/>`;
        s += `<circle cx="${pu.p[0].toFixed(4)}" cy="${pu.p[1].toFixed(4)}" r="${pu.r.toFixed(4)}" fill="${pu.fill}" stroke="#ffffff" stroke-width="0.007" opacity="${pu.op.toFixed(2)}"/>`;
      }
    }
    s += "</svg>";
    return s;
  }

  let uid = 0;
  function mount(host, o) {
    o = Object.assign({ floor: true, compact: false, sw: 0.78, still: false, time: 1.45, pulses: true }, o);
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
            halo: mk("circle", { r: pu.r * 2.1, fill: pu.fill }, pulseG),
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
          p.wallL.setAttribute("fill", n.wallLFill);
          p.wallR.setAttribute("d", n.wallR);
          p.wallR.setAttribute("fill", n.wallRFill);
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
          const ln = lines[si];
          ln.setAttribute("x1", seg.a[0]);
          ln.setAttribute("y1", seg.a[1]);
          ln.setAttribute("x2", seg.b[0]);
          ln.setAttribute("y2", seg.b[1]);
          if (seg.strength > 0.05 && seg.color) {
            ln.style.stroke = seg.color;
            ln.style.strokeWidth = (0.75 + 1.45 * seg.strength).toFixed(2) + "px";
            ln.style.opacity = (0.28 + 0.68 * seg.strength).toFixed(2);
          } else {
            ln.style.stroke = "";
            ln.style.strokeWidth = "";
            ln.style.opacity = "";
          }
        });
      });
      if (o.pulses && pulseEls.length) {
        fr.pulses.forEach((pu, i) => {
          const el = pulseEls[i];
          el.halo.setAttribute("cx", pu.p[0]);
          el.halo.setAttribute("cy", pu.p[1]);
          el.halo.setAttribute("fill", pu.fill);
          el.halo.setAttribute("opacity", (0.24 * pu.op).toFixed(2));
          el.dot.setAttribute("cx", pu.p[0]);
          el.dot.setAttribute("cy", pu.p[1]);
          el.dot.setAttribute("fill", pu.fill);
          el.dot.setAttribute("opacity", pu.op.toFixed(2));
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
