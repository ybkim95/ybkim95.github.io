/* Agent^D emblem: four sculpted 3D isometric supervisory strata (d=0..3)
 * levitating above a workspace grid with delegation & audit pulses.
 * Same math drives the live hero mark, navbar badge, favicon, and social card. */
(function (root) {
  "use strict";

  const CY = 0.46;
  const PERIOD = 6.4;
  const W = (2 * Math.PI) / PERIOD;

  // Four stacked supervisory layers (bottom d=0 -> apex d=3) in Google editorial palette
  const LAYERS = [
    { d: 0, pad: 0.08, grid: 3, baseH: 0.16, thick: 0.046, phase: 0.0, top: [52, 168, 83],  sideL: [34, 126, 62],  sideR: [42, 146, 72],  op: 0.94 }, // emerald d=0
    { d: 1, pad: 0.21, grid: 2, baseH: 0.43, thick: 0.044, phase: 1.1, top: [251, 188, 4],  sideL: [198, 138, 0],  sideR: [226, 164, 4],  op: 0.95 }, // amber d=1
    { d: 2, pad: 0.32, grid: 2, baseH: 0.69, thick: 0.042, phase: 2.2, top: [234, 67, 53],  sideL: [178, 42, 32],  sideR: [208, 54, 42],  op: 0.96 }, // coral d=2
    { d: 3, pad: 0.41, grid: 1, baseH: 0.94, thick: 0.044, phase: 3.3, top: [66, 133, 244], sideL: [40, 92, 192],  sideR: [52, 112, 220], op: 0.99 }, // cobalt d=3
  ];

  const P = (x, y, h) => [x + y, (x - y) * CY - h];
  const ptStr = (pts) => "M" + pts.map((p) => p[0].toFixed(4) + " " + p[1].toFixed(4)).join("L") + "Z";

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

  function layerH(L, t) {
    const breathe = 0.022 * Math.sin(W * t - L.phase * 0.72);
    const wave = 0.008 * Math.cos(2 * W * t + L.d * 0.9);
    return L.baseH + breathe + wave;
  }

  function floorLines(m) {
    const out = [];
    for (let k = 0; k <= m; k++) {
      const u = k / m;
      out.push([P(u, 0, 0), P(u, 1, 0)], [P(0, u, 0), P(1, u, 0)]);
    }
    return out;
  }

  function box(floor) {
    const topP = P(0.41, 0.59, 0.94 + 0.055);
    const botP = P(1, 0, 0);
    const padX = 0.08;
    const padY = 0.06;
    const minY = topP[1] - padY;
    const maxY = (floor ? botP[1] : P(0.92, 0.08, 0.11)[1]) + padY;
    return [-padX, minY, 2 + 2 * padX, maxY - minY];
  }

  // Build geometric frame at time t
  function frame(t) {
    const hs = LAYERS.map((L) => layerH(L, t));
    const strata = LAYERS.map((L, idx) => {
      const h = hs[idx];
      const hBot = h - L.thick;
      const a = L.pad;
      const b = 1 - L.pad;
      // Front-left wall: (a,b) -> (b,b) [since P(x,y) has x+y horizontal and (x-y)*CY vertical:
      // corners: top=(a,b), right=(b,b), bottom=(b,a), left=(a,a)]
      // Bottom-most corner in screen Y is (b, a) because x-y = b-a > 0 -> largest Y!
      // Left-front wall is (a,a) -> (b,a); Right-front wall is (b,a) -> (b,b).
      const wallL = ptStr([P(a, a, h), P(b, a, h), P(b, a, hBot), P(a, a, hBot)]);
      const wallR = ptStr([P(b, a, h), P(b, b, h), P(b, b, hBot), P(b, a, hBot)]);
      const topOuter = ptStr([P(a, a, h), P(b, a, h), P(b, b, h), P(a, b, h)]);

      // Internal tiled grid facets on top surface
      const tiles = [];
      const n = L.grid;
      const span = b - a;
      for (let j = n - 1; j >= 0; j--) {
        for (let i = 0; i < n; i++) {
          const x0 = a + (i / n) * span;
          const x1 = a + ((i + 1) / n) * span;
          const y0 = a + (j / n) * span;
          const y1 = a + ((j + 1) / n) * span;
          // Subtle lighting variation across tiles + gentle traveling shimmer
          const cx = (x0 + x1) / 2;
          const cy = (y0 + y1) / 2;
          const shimmer = 0.06 * Math.sin(W * t * 1.5 - (cx + cy) * 3.2 + L.d * 0.8);
          const shadeHi = 0.16 + 0.08 * (1 - cx) + 0.08 * cy + shimmer;
          const shadeLo = -0.06 + 0.04 * (1 - cx) - 0.04 * (1 - cy) + shimmer * 0.5;
          const pHi = P(x0, y1, h);
          const pLo = P(x1, y0, h);
          tiles.push({
            d: ptStr([P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)]),
            g: [pHi[0], pHi[1], pLo[0], pLo[1]],
            c: [rgb(L.top, shadeHi), rgb(L.top, shadeLo)],
          });
        }
      }
      return {
        d: L.d,
        h,
        op: L.op,
        wallL,
        wallR,
        wallLFill: rgb(L.sideL, 0),
        wallRFill: rgb(L.sideR, 0.04),
        topOuter,
        tiles,
      };
    });

    // Vertical supervisory spine + delegation/audit pulses between d=0 and d=3
    const phase = ((t % PERIOD) + PERIOD) % PERIOD / PERIOD;
    const h0 = hs[0];
    const h3 = hs[3];
    // Spine connects center (0.5, 0.5) plus subtle corner drops from d=3 to d=0
    const spine = [P(0.5, 0.5, 0.0), P(0.5, 0.5, h3)];
    // Two pulses along the vertical supervisory axis (slightly offset left/right for clarity)
    const downH = h3 - (h3 - h0) * ((phase * 1.0) % 1);
    const upH = h0 + (h3 - h0) * (((phase + 0.5) * 1.0) % 1);
    const pulses = [
      { p: P(0.455, 0.545, downH), fill: "#4285F4", r: 0.026, kind: "delegate" },
      { p: P(0.545, 0.455, upH),   fill: "#34A853", r: 0.026, kind: "audit" },
    ];
    // Corner alignment guide drops (subtle architectural hairlines from d=3 corners down to d=0)
    const drops = [
      [P(0.41, 0.41, h0), P(0.41, 0.41, h3 - 0.04)],
      [P(0.59, 0.59, h0), P(0.59, 0.59, h3 - 0.04)],
    ];

    return { strata, spine, drops, pulses };
  }

  // Static SVG text for favicon.svg and og.png
  function svgText(t, o) {
    o = Object.assign(
      { floor: true, stroke: "#1c1b19", sw: 0.011, floorStroke: "#b8b4aa", fsw: 0.006, id: "ad", pulses: true },
      o
    );
    const vb = box(o.floor);
    const fr = frame(t == null ? 1.1 : t);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((v) => v.toFixed(3)).join(" ")}"><defs>`;
    let gi = 0;
    for (const st of fr.strata) {
      for (const q of st.tiles) {
        s += `<linearGradient id="${o.id}${gi}" gradientUnits="userSpaceOnUse" x1="${q.g[0].toFixed(4)}" y1="${q.g[1].toFixed(4)}" x2="${q.g[2].toFixed(4)}" y2="${q.g[3].toFixed(4)}"><stop offset="0" stop-color="${q.c[0]}"/><stop offset="1" stop-color="${q.c[1]}"/></linearGradient>`;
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
    s += `<g stroke="${o.floorStroke}" stroke-width="${(o.fsw * 1.1).toFixed(4)}" stroke-dasharray="0.025 0.025" opacity="0.75">`;
    for (const [a, b] of fr.drops) {
      s += `<line x1="${a[0].toFixed(4)}" y1="${a[1].toFixed(4)}" x2="${b[0].toFixed(4)}" y2="${b[1].toFixed(4)}"/>`;
    }
    s += "</g>";

    gi = 0;
    for (const st of fr.strata) {
      s += `<g opacity="${st.op}" stroke="${o.stroke}" stroke-width="${o.sw}" stroke-linejoin="round">`;
      s += `<path d="${st.wallL}" fill="${st.wallLFill}"/>`;
      s += `<path d="${st.wallR}" fill="${st.wallRFill}"/>`;
      for (const q of st.tiles) {
        s += `<path d="${q.d}" fill="url(#${o.id}${gi})"/>`;
        gi++;
      }
      s += "</g>";
    }
    if (o.pulses) {
      for (const pu of fr.pulses) {
        s += `<circle cx="${pu.p[0].toFixed(4)}" cy="${pu.p[1].toFixed(4)}" r="${(pu.r * 1.65).toFixed(4)}" fill="${pu.fill}" opacity="0.22"/>`;
        s += `<circle cx="${pu.p[0].toFixed(4)}" cy="${pu.p[1].toFixed(4)}" r="${pu.r.toFixed(4)}" fill="${pu.fill}" stroke="#ffffff" stroke-width="0.008"/>`;
      }
    }
    s += "</svg>";
    return s;
  }

  let uid = 0;
  function mount(host, o) {
    o = Object.assign({ floor: true, sw: 0.9, still: false, time: 1.1, pulses: true }, o);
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
    svg.setAttribute("viewBox", box(o.floor).join(" "));
    const defs = mk("defs", {}, svg);

    if (o.floor) {
      const fg = mk("g", { class: "mk-floor" }, svg);
      for (const [a, b] of floorLines(6)) {
        mk("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "vector-effect": "non-scaling-stroke" }, fg);
      }
    }

    const dropG = mk("g", { class: "mk-drops" }, svg);
    const dropEls = [0, 1].map(() =>
      mk("line", { "vector-effect": "non-scaling-stroke", "stroke-dasharray": "3 3" }, dropG)
    );

    const init = frame(o.time);
    let gi = 0;
    const stratumParts = init.strata.map((st) => {
      const g = mk(
        "g",
        { class: "mk-tiles", opacity: st.op, "stroke-width": o.sw, "stroke-linejoin": "round" },
        svg
      );
      const wallL = mk("path", { fill: st.wallLFill, "vector-effect": "non-scaling-stroke" }, g);
      const wallR = mk("path", { fill: st.wallRFill, "vector-effect": "non-scaling-stroke" }, g);
      const tileEls = st.tiles.map(() => {
        const lg = mk("linearGradient", { id: id + gi, gradientUnits: "userSpaceOnUse" }, defs);
        const s0 = mk("stop", { offset: 0 }, lg);
        const s1 = mk("stop", { offset: 1 }, lg);
        const path = mk("path", { fill: `url(#${id + gi})`, "vector-effect": "non-scaling-stroke" }, g);
        gi++;
        return { lg, s0, s1, path };
      });
      return { wallL, wallR, tileEls };
    });

    const pulseG = mk("g", { class: "mk-pulses" }, svg);
    const pulseEls = o.pulses
      ? init.pulses.map((pu) => ({
          halo: mk("circle", { r: pu.r * 1.7, fill: pu.fill, opacity: 0.22 }, pulseG),
          dot: mk("circle", { r: pu.r, fill: pu.fill, stroke: "#ffffff", "stroke-width": 0.008 }, pulseG),
        }))
      : [];

    function draw(t) {
      const fr = frame(t);
      fr.drops.forEach(([a, b], i) => {
        dropEls[i].setAttribute("x1", a[0]);
        dropEls[i].setAttribute("y1", a[1]);
        dropEls[i].setAttribute("x2", b[0]);
        dropEls[i].setAttribute("y2", b[1]);
      });
      fr.strata.forEach((st, si) => {
        const sp = stratumParts[si];
        sp.wallL.setAttribute("d", st.wallL);
        sp.wallR.setAttribute("d", st.wallR);
        st.tiles.forEach((q, ti) => {
          const el = sp.tileEls[ti];
          el.path.setAttribute("d", q.d);
          el.lg.setAttribute("x1", q.g[0]);
          el.lg.setAttribute("y1", q.g[1]);
          el.lg.setAttribute("x2", q.g[2]);
          el.lg.setAttribute("y2", q.g[3]);
          el.s0.setAttribute("stop-color", q.c[0]);
          el.s1.setAttribute("stop-color", q.c[1]);
        });
      });
      if (o.pulses) {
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
