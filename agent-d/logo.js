/* Agent^d emblem: sculptural 1 -> 4 -> 9 -> 16 isometric agent pyramid.
 * Asynchronous cross-layer management is rendered via soft volumetric light veils,
 * synchronized parent-child levitation, and rising isometric echo planes — zero wire sticks. */
(function (root) {
  "use strict";

  const CY = 0.46;
  const PI2 = 2 * Math.PI;

  const FULL_TIERS = [
    { d: 0, n: 4, span: 0.94, gap: 0.044, baseH: 0.14, thick: 0.036, top: [52, 168, 83],  sideL: [34, 126, 62],  sideR: [44, 148, 74],  hex: "#34A853" },
    { d: 1, n: 3, span: 0.69, gap: 0.050, baseH: 0.48, thick: 0.038, top: [251, 188, 4],  sideL: [198, 138, 0],  sideR: [228, 164, 6],  hex: "#FBBC04" },
    { d: 2, n: 2, span: 0.44, gap: 0.058, baseH: 0.82, thick: 0.040, top: [234, 67, 53],  sideL: [180, 42, 32],  sideR: [210, 54, 44],  hex: "#EA4335" },
    { d: 3, n: 1, span: 0.21, gap: 0.0,   baseH: 1.16, thick: 0.044, top: [66, 133, 244], sideL: [40, 92, 194],  sideR: [54, 114, 222], hex: "#4285F4" },
  ];

  const COMPACT_TIERS = [
    { d: 0, n: 3, span: 0.92, gap: 0.056, baseH: 0.16, thick: 0.048, top: [52, 168, 83],  sideL: [34, 126, 62],  sideR: [44, 148, 74],  hex: "#34A853" },
    { d: 1, n: 2, span: 0.56, gap: 0.068, baseH: 0.56, thick: 0.050, top: [251, 188, 4],  sideL: [198, 138, 0],  sideR: [228, 164, 6],  hex: "#FBBC04" },
    { d: 2, n: 1, span: 0.26, gap: 0.0,   baseH: 0.96, thick: 0.054, top: [66, 133, 244], sideL: [40, 92, 194],  sideR: [54, 114, 222], hex: "#4285F4" },
  ];

  // Four calm, staggered asynchronous management channels with mutually prime periods.
  // Indices favor clearly visible front & flank tiles so cross-layer delegation reads effortlessly.
  const CHANNELS = [
    { eg: 2, seq: [3, 1, 2, 0],               period: 4.1, offset: 0.35, dir: "down", color: "#4285F4" }, // d=3 -> d=2 delegation
    { eg: 1, seq: [7, 5, 8, 2, 6, 3, 1, 4],   period: 3.3, offset: 1.45, dir: "down", color: "#EA4335" }, // d=2 -> d=1 oversight
    { eg: 0, seq: [11, 14, 6, 13, 9, 15, 7, 4], period: 2.9, offset: 0.75, dir: "down", color: "#FBBC04" }, // d=1 -> d=0 task dispatch
    { eg: 0, seq: [12, 10, 15, 5, 8, 13, 3, 7], period: 3.7, offset: 2.35, dir: "up",   color: "#34A853" }, // d=0 -> d=1 status report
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

  function convexHull(points) {
    const pts = points.slice().sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
    if (pts.length <= 2) return pts;
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [];
    for (const p of pts) {
      while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    const hi = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop();
      hi.push(p);
    }
    lo.pop();
    hi.pop();
    return lo.concat(hi);
  }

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
            half: cell / 2,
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
    const topH = compact ? 1.06 : 1.32;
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
    const liftMap = topo.nodeSpecs.map((arr) => new Float32Array(arr.length));
    const glowMap = topo.nodeSpecs.map((arr) => new Float32Array(arr.length));
    const activeChannels = [];

    if (!compact) {
      for (let ci = 0; ci < CHANNELS.length; ci++) {
        const ch = CHANNELS[ci];
        const segs = topo.edgeSpecs[ch.eg];
        const cycle = (t + ch.offset) / ch.period;
        const step = Math.floor(cycle);
        const u = cycle - step;
        const eIdx = ch.seq[((step % ch.seq.length) + ch.seq.length) % ch.seq.length] % segs.length;
        const seg = segs[eIdx];

        const sendEnv = bell(u, 0.24, 0.16);
        const recvEnv = bell(u, 0.66, 0.18);
        const veilEnv = smooth((u - 0.10) / 0.18) * smooth((0.84 - u) / 0.22);
        const echoU = clamp01((u - 0.44) / 0.42);
        const echoEnv = echoU > 0 && echoU < 1 ? Math.sin(Math.PI * echoU) : 0;

        const pLift = ch.dir === "down" ? sendEnv : recvEnv;
        const cLift = ch.dir === "down" ? recvEnv : sendEnv;

        liftMap[seg.parent.li][seg.parent.idx] = Math.max(liftMap[seg.parent.li][seg.parent.idx], pLift);
        glowMap[seg.parent.li][seg.parent.idx] = Math.max(glowMap[seg.parent.li][seg.parent.idx], pLift);
        liftMap[seg.child.li][seg.child.idx] = Math.max(liftMap[seg.child.li][seg.child.idx], cLift);
        glowMap[seg.child.li][seg.child.idx] = Math.max(glowMap[seg.child.li][seg.child.idx], cLift);

        activeChannels.push({ ci, ch, seg, veilEnv, echoU, echoEnv });
      }
    }

    const floorShadows = [];
    const layerNodes = topo.nodeSpecs.map((arr, li) =>
      arr.map((nd, idx) => {
        const T = nd.T;
        const idle = 0.009 * Math.sin((PI2 / 6.8) * t - T.d * 0.9 - (nd.cx + nd.cy) * 1.3);
        const actLift = 0.056 * liftMap[li][idx];
        const glow = glowMap[li][idx];
        const h = T.baseH + idle + actLift;
        const hb = h - T.thick;

        const hi = 0.18 + 0.08 * (1 - nd.cx) + 0.05 * nd.cy + 0.30 * glow;
        const lo = -0.05 + 0.04 * (1 - nd.cx) - 0.04 * (1 - nd.cy) + 0.18 * glow;
        const pHi = P(nd.x0, nd.y1, h);
        const pLo = P(nd.x1, nd.y0, h);

        const topPts = [P(nd.x0, nd.y0, h), P(nd.x1, nd.y0, h), P(nd.x1, nd.y1, h), P(nd.x0, nd.y1, h)];
        const botPts = [P(nd.x0, nd.y0, hb), P(nd.x1, nd.y0, hb), P(nd.x1, nd.y1, hb), P(nd.x0, nd.y1, hb)];

        if (li === 0) {
          const inset = 0.014 + actLift * 0.30;
          const sx0 = nd.x0 + inset, sx1 = nd.x1 - inset;
          const sy0 = nd.y0 + inset, sy1 = nd.y1 - inset;
          floorShadows.push({
            d: poly([P(sx0, sy0, 0), P(sx1, sy0, 0), P(sx1, sy1, 0), P(sx0, sy1, 0)]),
            op: Math.max(0.025, 0.085 - actLift * 0.75),
          });
        }

        return {
          nd, h, hb, topPts, botPts,
          top: poly(topPts),
          wallL: poly([topPts[0], topPts[1], botPts[1], botPts[0]]),
          wallR: poly([topPts[1], topPts[2], botPts[2], botPts[1]]),
          wallLFill: rgb(T.sideL, 0.12 * glow),
          wallRFill: rgb(T.sideR, 0.06 + 0.14 * glow),
          g: [pHi[0], pHi[1], pLo[0], pLo[1]],
          c: [rgb(T.top, hi), rgb(T.top, lo)],
          glow,
        };
      })
    );

    const veilsByGap = [[], [], []];
    const echoesByLayer = topo.nodeSpecs.map(() => []);

    for (const ac of activeChannels) {
      const { ch, seg, veilEnv, echoU, echoEnv } = ac;
      const paNode = layerNodes[seg.parent.li][seg.parent.idx];
      const chNode = layerNodes[seg.child.li][seg.child.idx];

      const insetPts = (nd, hh, frac) => {
        const dx = nd.half * frac;
        return [
          P(nd.cx - dx, nd.cy - dx, hh),
          P(nd.cx + dx, nd.cy - dx, hh),
          P(nd.cx + dx, nd.cy + dx, hh),
          P(nd.cx - dx, nd.cy + dx, hh),
        ];
      };
      const topFoot = insetPts(seg.parent, paNode.hb, 0.72);
      const botFoot = insetPts(seg.child, chNode.h, 0.78);
      const hull = convexHull(topFoot.concat(botFoot));
      const pTopY = P(seg.parent.cx, seg.parent.cy, paNode.hb)[1];
      const pBotY = P(seg.child.cx, seg.child.cy, chNode.h)[1];

      veilsByGap[ch.eg].push({
        ci: ac.ci,
        d: poly(hull),
        color: ch.color,
        y1: ch.dir === "down" ? pTopY : pBotY,
        y2: ch.dir === "down" ? pBotY : pTopY,
        op: veilEnv,
      });

      // Sculpted luminous echo plane rising cleanly within the receiving tile's footprint (zero clipping)
      const recvNode = ch.dir === "down" ? chNode : paNode;
      const recvSpec = ch.dir === "down" ? seg.child : seg.parent;
      const scale = 0.80 + 0.22 * smooth(echoU);
      const dx = recvSpec.half * scale;
      const rh = recvNode.h + 0.012 + 0.044 * smooth(echoU);
      echoesByLayer[recvSpec.li].push({
        ci: ac.ci,
        d: poly([
          P(recvSpec.cx - dx, recvSpec.cy - dx, rh),
          P(recvSpec.cx + dx, recvSpec.cy - dx, rh),
          P(recvSpec.cx + dx, recvSpec.cy + dx, rh),
          P(recvSpec.cx - dx, recvSpec.cy + dx, rh),
        ]),
        color: ch.color,
        fillOp: echoEnv * 0.20,
        strokeOp: echoEnv * 0.78,
      });
    }

    return { floorShadows, layerNodes, veilsByGap, echoesByLayer };
  }

  function svgText(t, o) {
    o = Object.assign(
      { floor: true, compact: false, stroke: "rgba(20,20,19,0.22)", sw: 0.0065, floorStroke: "#cfcbc2", fsw: 0.0045, id: "ad", pulses: true },
      o
    );
    const vb = box(o.floor, o.compact);
    const fr = frame(t == null ? 0.75 : t, o.compact);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((v) => v.toFixed(3)).join(" ")}"><defs>`;

    let gi = 0;
    for (const nodes of fr.layerNodes) {
      for (const n of nodes) {
        s += `<linearGradient id="${o.id}${gi}" gradientUnits="userSpaceOnUse" x1="${n.g[0].toFixed(4)}" y1="${n.g[1].toFixed(4)}" x2="${n.g[2].toFixed(4)}" y2="${n.g[3].toFixed(4)}"><stop offset="0" stop-color="${n.c[0]}"/><stop offset="1" stop-color="${n.c[1]}"/></linearGradient>`;
        gi++;
      }
    }
    if (o.pulses && !o.compact) {
      for (let g = 0; g < fr.veilsByGap.length; g++) {
        for (const v of fr.veilsByGap[g]) {
          s += `<linearGradient id="${o.id}v${v.ci}" gradientUnits="userSpaceOnUse" x1="0" y1="${v.y1.toFixed(4)}" x2="0" y2="${v.y2.toFixed(4)}"><stop offset="0" stop-color="${v.color}" stop-opacity="0.40"/><stop offset="0.52" stop-color="${v.color}" stop-opacity="0.16"/><stop offset="1" stop-color="${v.color}" stop-opacity="0.28"/></linearGradient>`;
        }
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
      s += `<g fill="#141413">`;
      for (const sh of fr.floorShadows) {
        s += `<path d="${sh.d}" opacity="${sh.op.toFixed(3)}"/>`;
      }
      s += `</g>`;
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

      if (o.pulses && !o.compact) {
        for (const ec of fr.echoesByLayer[li]) {
          if (ec.strokeOp <= 0.03) continue;
          s += `<path d="${ec.d}" fill="${ec.color}" fill-opacity="${ec.fillOp.toFixed(3)}" stroke="${ec.color}" stroke-opacity="${ec.strokeOp.toFixed(3)}" stroke-width="0.0085" stroke-linejoin="round"/>`;
        }
        if (li < fr.veilsByGap.length) {
          for (const v of fr.veilsByGap[li]) {
            if (v.op <= 0.03) continue;
            s += `<path d="${v.d}" fill="url(#${o.id}v${v.ci})" opacity="${v.op.toFixed(3)}"/>`;
          }
        }
      }
    }

    s += "</svg>";
    return s;
  }

  let uid = 0;
  function mount(host, o) {
    o = Object.assign({ floor: true, compact: false, sw: 0.66, still: false, time: 0.75, pulses: true }, o);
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

    const init = frame(o.time, o.compact);
    const shadowEls = [];

    if (o.floor) {
      const fg = mk("g", { class: "mk-floor" }, svg);
      for (const [a, b] of floorLines(6)) {
        mk("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "vector-effect": "non-scaling-stroke" }, fg);
      }
      const sg = mk("g", { class: "mk-shadows" }, svg);
      for (let i = 0; i < init.floorShadows.length; i++) {
        shadowEls.push(mk("path", {}, sg));
      }
    }

    const veilGrads = [];
    if (o.pulses && !o.compact) {
      for (let ci = 0; ci < CHANNELS.length; ci++) {
        const lg = mk("linearGradient", { id: id + "v" + ci, gradientUnits: "userSpaceOnUse", x1: 0, x2: 0 }, defs);
        mk("stop", { offset: "0", "stop-color": CHANNELS[ci].color, "stop-opacity": "0.40" }, lg);
        mk("stop", { offset: "0.52", "stop-color": CHANNELS[ci].color, "stop-opacity": "0.16" }, lg);
        mk("stop", { offset: "1", "stop-color": CHANNELS[ci].color, "stop-opacity": "0.28" }, lg);
        veilGrads.push(lg);
      }
    }

    let gi = 0;
    const layerParts = [];
    const veilElsByGap = [[], [], []];
    const echoElsByLayer = init.layerNodes.map(() => []);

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

      if (o.pulses && !o.compact) {
        const eg = mk("g", { class: "mk-echoes", "stroke-linejoin": "round" }, svg);
        for (let r = 0; r < init.echoesByLayer[li].length; r++) {
          echoElsByLayer[li].push(mk("path", { "vector-effect": "non-scaling-stroke", "stroke-width": "1.2" }, eg));
        }
        if (li < init.veilsByGap.length) {
          const vg = mk("g", { class: "mk-veils" }, svg);
          for (let v = 0; v < init.veilsByGap[li].length; v++) {
            veilElsByGap[li].push(mk("path", {}, vg));
          }
        }
      }
    }

    function draw(t) {
      const fr = frame(t, o.compact);
      if (o.floor && shadowEls.length) {
        fr.floorShadows.forEach((sh, i) => {
          shadowEls[i].setAttribute("d", sh.d);
          shadowEls[i].setAttribute("opacity", sh.op.toFixed(3));
        });
      }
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

      if (o.pulses && !o.compact) {
        fr.veilsByGap.forEach((veils, gIdx) => {
          const els = veilElsByGap[gIdx];
          veils.forEach((v, vi) => {
            const el = els[vi];
            if (!el) return;
            veilGrads[v.ci].setAttribute("y1", v.y1.toFixed(4));
            veilGrads[v.ci].setAttribute("y2", v.y2.toFixed(4));
            el.setAttribute("d", v.d);
            el.setAttribute("fill", `url(#${id}v${v.ci})`);
            el.setAttribute("opacity", v.op.toFixed(3));
          });
        });

        fr.echoesByLayer.forEach((echos, li) => {
          const els = echoElsByLayer[li];
          echos.forEach((ec, ri) => {
            const el = els[ri];
            if (!el) return;
            el.setAttribute("d", ec.d);
            el.setAttribute("fill", ec.color);
            el.setAttribute("fill-opacity", ec.fillOp.toFixed(3));
            el.setAttribute("stroke", ec.color);
            el.setAttribute("stroke-opacity", ec.strokeOp.toFixed(3));
          });
        });
      }
    }

    draw(o.time);
    const rm = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (o.still || rm) return { draw };

    let on = true, raf = 0, last = 0, curT = o.time;
    const loop = (now) => {
      raf = 0;
      if (!on || document.hidden) return;
      if (last) curT += Math.min(now - last, 50) / 1000;
      last = now;
      draw(curT);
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

  const api = { frame, svgText, mount, box };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AgentDMark = api;
})(typeof window !== "undefined" ? window : globalThis);
