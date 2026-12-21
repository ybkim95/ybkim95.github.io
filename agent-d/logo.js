/* Agent^d emblem: Sculptural 3D translucent optical crystal cube pyramid (1 -> 3 -> 6).
 * Crisp, 100% upright (1:1) official vector logos (Gemini, Claude, OpenAI) suspended inside
 * true equilateral 3D frosted glass cubes with interior depth edges, 3-tone crystal facets,
 * feathered specular bevels, and top-down branching optical cascades (1 -> 2 -> 4 / 1 -> 1 -> 3)
 * that fan out wider at deeper layers with exact 5-pass 3D painter's occlusion. */
(function (root) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const PI2 = Math.PI * 2;
  const FAMILIES = ["gemini", "claude", "openai"];

  // Exact official 24x24 SVG vector path definitions (hardware-antialiased native Path2D!)
  const GEMINI_D =
    "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";
  const CLAUDE_D =
    "M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z";
  const OPENAI_D =
    "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z";

  let PATHS = null;
  function getPaths() {
    if (!PATHS && typeof Path2D !== "undefined") {
      PATHS = {
        gemini: new Path2D(GEMINI_D),
        claude: new Path2D(CLAUDE_D),
        openai: new Path2D(OPENAI_D),
      };
    }
    return PATHS;
  }

  // ── Sculptural 1 -> 3 -> 6 True Equilateral 3D Crystal Cube Geometry ────────
  const W = 340;
  const H = 300;
  const OX = 170;
  const OY = 216;

  // True architectural 3D glass cube (41.6w x 48.0h px!) — zero overlap between all 10 cubes!
  // Slightly refined 26.5-deg camera elevation (EY = 0.45*E) separates the top Y-bevel cleanly above the cube center!
  const E = 24.5;
  const EX = E * 0.875;     // 21.44px horizontal half-width
  const EY = E * 0.455;     // 11.15px vertical top-diamond half-height (crisp architectural 3D cube!)
  const SX = 82.0;          // horizontal pitch within each depth row
  const SY = 32.0;          // isometric depth pitch between rows
  const LIFT_MAX = 5.5;     // serene upward levitation on active cubes

  // Clean zero-overlap floating deck elevations (+15px Top->Mid, +14px Mid->Base!)
  const TIER_H = [0.0, 108.5, 187.5]; // 0: Base (6), 1: Mid (3), 2: Top (1)

  // Refined Google crystal-accent colors per tier
  const TIER_ACCENT = [
    { light: [42, 157, 86],  dark: [78, 204, 128] }, // Tier 0 (Base): Google Green
    { light: [232, 82, 58],  dark: [246, 118, 96] }, // Tier 1 (Mid):  Google Coral-Red
    { light: [58, 126, 246], dark: [110, 166, 255] }, // Tier 2 (Top):  Google Blue
  ];

  // Build 10 uniform 3D Crystal Cubes ordered strictly back-to-front within each tier!
  function buildCubes() {
    const base = [
      { id: "B0", tier: 0, rx:  0.0,     ry: -1.0 * SY, fam: "openai", phase: 0.3 },
      { id: "B1", tier: 0, rx: -0.5 * SX, ry:  0.0 * SY, fam: "gemini", phase: 1.1 },
      { id: "B2", tier: 0, rx:  0.5 * SX, ry:  0.0 * SY, fam: "claude", phase: 1.9 },
      { id: "B3", tier: 0, rx: -1.0 * SX, ry:  1.0 * SY, fam: "openai", phase: 2.7 },
      { id: "B4", tier: 0, rx:  0.0,     ry:  1.0 * SY, fam: "claude", phase: 3.5 },
      { id: "B5", tier: 0, rx:  1.0 * SX, ry:  1.0 * SY, fam: "gemini", phase: 4.3 },
    ];
    const mid = [
      { id: "M0", tier: 1, rx:  0.0,     ry: -0.5 * SY, fam: "gemini", phase: 0.8 },
      { id: "M1", tier: 1, rx: -0.5 * SX, ry:  0.5 * SY, fam: "claude", phase: 2.0 },
      { id: "M2", tier: 1, rx:  0.5 * SX, ry:  0.5 * SY, fam: "openai", phase: 3.2 },
    ];
    const top = [
      { id: "T0", tier: 2, rx:  0.0,     ry:  0.0,      fam: "gemini", phase: 0.0 },
    ];
    const all = [...base, ...mid, ...top];
    all.forEach((c) => {
      c.prevFam = c.fam;
      c.swapStart = -10;
    });
    return { base, mid, top, byId: new Map(all.map((c) => [c.id, c])), all };
  }

  // Curated top-down multi-strand branching waves (fanning out wider at deeper layers: 1 -> 2 -> 4 & 1 -> 1 -> 3!)
  // Every wave is 100% zero-crossing in 3D space and leaves calm frosted sibling cubes at rest for clarity.
  const WAVE_SEQUENCE = [
    {
      // Opening Hero: Symmetric 1 -> 2 -> 4 (Gemini Top -> Claude + OpenAI Mid -> 4 Base workers!)
      seg1: [["T0", "M1"], ["T0", "M2"]],
      seg2: [["M1", "B1"], ["M1", "B3"], ["M2", "B2"], ["M2", "B5"]],
    },
    {
      // Focused Left Fan-Out: 1 -> 1 -> 3 (single branch splits into 3 simultaneous base strands!)
      seg1: [["T0", "M1"]],
      seg2: [["M1", "B1"], ["M1", "B3"], ["M1", "B4"]],
    },
    {
      // Back + Right Asymmetric Fan-Out: 1 -> 2 -> 4
      seg1: [["T0", "M0"], ["T0", "M2"]],
      seg2: [["M0", "B0"], ["M0", "B1"], ["M2", "B4"], ["M2", "B5"]],
    },
    {
      // Focused Right Fan-Out: 1 -> 1 -> 3
      seg1: [["T0", "M2"]],
      seg2: [["M2", "B2"], ["M2", "B4"], ["M2", "B5"]],
    },
    {
      // Back + Left Asymmetric Fan-Out: 1 -> 2 -> 4
      seg1: [["T0", "M0"], ["T0", "M1"]],
      seg2: [["M0", "B0"], ["M0", "B2"], ["M1", "B3"], ["M1", "B4"]],
    },
  ];

  // ── Math & Color Helpers ───────────────────────────────────────────────────
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const mixRgb = (a, b, t) => [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
  ];
  const rgba = (c, a) =>
    `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${clamp01(a).toFixed(4)})`;

  function isDarkMode() {
    if (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark") return true;
    return !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  // Cube top-face center position in 2D canvas coordinates
  function cubeOrigin(cube, lift) {
    return {
      x: OX + cube.rx,
      y: OY + cube.ry - TIER_H[cube.tier] - (lift || 0),
    };
  }

  // Exact 8 isometric vertices of a true architectural 3D cube centered at top-face (cx, cy)
  function cubeVerts(cx, cy, edge) {
    const e = edge || E;
    const ex = e * 0.875;
    const ey = e * 0.455;
    return {
      TN: [cx,      cy - ey],
      TE: [cx + ex, cy],
      TS: [cx,      cy + ey],
      TW: [cx - ex, cy],
      BN: [cx,      cy - ey + e], // interior rear-bottom vertex!
      BE: [cx + ex, cy + e],
      BS: [cx,      cy + ey + e],
      BW: [cx - ex, cy + e],
      C:  [cx,      cy + 0.52 * e], // exact 3D volumetric center slightly clear of TS bevel!
    };
  }

  // Trace subtly chamfered-rounded polygon (Apple/Google machined glass feel — zero harsh spikes!)
  function traceRoundedPoly(ctx, pts, radius) {
    const n = pts.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      const v1x = prev[0] - curr[0], v1y = prev[1] - curr[1];
      const v2x = next[0] - curr[0], v2y = next[1] - curr[1];
      const d1 = Math.hypot(v1x, v1y) || 1;
      const d2 = Math.hypot(v2x, v2y) || 1;
      const r = Math.min(radius, d1 * 0.35, d2 * 0.35);
      const pA = [curr[0] + (v1x / d1) * r, curr[1] + (v1y / d1) * r];
      const pB = [curr[0] + (v2x / d2) * r, curr[1] + (v2y / d2) * r];
      if (i === 0) ctx.moveTo(pA[0], pA[1]);
      else ctx.lineTo(pA[0], pA[1]);
      ctx.quadraticCurveTo(curr[0], curr[1], pB[0], pB[1]);
    }
    ctx.closePath();
  }

  // Sample left or right half of the outer hexagonal cube rim from TN -> BS for dual rim light-chase
  function sampleCubeHalfRim(v, side, t0, t1, steps) {
    const segs = side === "L"
      ? [[v.TN, v.TW], [v.TW, v.BW], [v.BW, v.BS]]
      : [[v.TN, v.TE], [v.TE, v.BE], [v.BE, v.BS]];
    const evalP = (s) => {
      const p = clamp01(s) * 3;
      const idx = Math.min(2, Math.floor(p));
      const f = p - idx;
      const [a, b] = segs[idx];
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    };
    const out = [];
    for (let i = 0; i <= steps; i++) out.push(evalP(lerp(t0, t1, i / steps)));
    return out;
  }

  // ── Draw 100% Upright (1:1), Razor-Crisp Official Vector Logo Suspended Inside Cube ──
  function drawSuspendedLogo(ctx, fam, cx, cy, alpha, scaleMult, dark) {
    const paths = getPaths();
    if (!paths || alpha <= 0.01) return;

    // Full 1:1 upright vector emblem (~22.5px x 22.5px -> ~56 x 56 Retina px, ZERO squashing!)
    const logoSize = 22.5 * (scaleMult || 1);
    const s = logoSize / 24.0;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.translate(-12, -12);
    ctx.globalAlpha = clamp01(alpha);

    if (fam === "gemini") {
      ctx.fillStyle = "#3186FF";
      ctx.fill(paths.gemini);

      const g0 = ctx.createLinearGradient(7, 15.5, 11, 12);
      g0.addColorStop(0, "#08B962");
      g0.addColorStop(1, "rgba(8,185,98,0)");
      ctx.fillStyle = g0;
      ctx.fill(paths.gemini);

      const g1 = ctx.createLinearGradient(8, 5.5, 11.5, 11);
      g1.addColorStop(0, "#F94543");
      g1.addColorStop(1, "rgba(249,69,67,0)");
      ctx.fillStyle = g1;
      ctx.fill(paths.gemini);

      const g2 = ctx.createLinearGradient(3.5, 13.5, 17.5, 12);
      g2.addColorStop(0, "#FABC12");
      g2.addColorStop(0.46, "rgba(250,188,18,0)");
      ctx.fillStyle = g2;
      ctx.fill(paths.gemini);
    } else if (fam === "claude") {
      ctx.fillStyle = dark ? "#EA8B68" : "#D97757";
      ctx.fill(paths.claude);
    } else {
      ctx.fillStyle = dark ? "#F2F5FC" : "#181A20";
      ctx.fill(paths.openai, "evenodd");
    }

    ctx.restore();
  }

  // ── Draw Soft Studio Floor Ambient Shadows Beneath Base Cubes ──────────────
  function drawFloorShadows(ctx, baseCubes, activeMap, liftMap, dark) {
    ctx.save();
    for (const cube of baseCubes) {
      const act = activeMap.get(cube.id) || 0;
      const lift = liftMap.get(cube.id) || 0;
      const o = cubeOrigin(cube, 0);
      const dropY = o.y + E + 7.0;
      const sc = 1.0 + lift * 0.022;
      const v = cubeVerts(o.x, dropY, E * sc);

      ctx.save();
      ctx.filter = "blur(6.5px)";
      traceRoundedPoly(ctx, [v.TN, v.TE, v.TS, v.TW], 3.0);
      if (dark) {
        const acc = TIER_ACCENT[0].dark;
        ctx.fillStyle = act > 0.02
          ? rgba(acc, 0.14 + act * 0.28)
          : "rgba(0,0,0,0.52)";
      } else {
        const baseA = Math.max(0.04, 0.115 - lift * 0.006);
        ctx.fillStyle = act > 0.02
          ? rgba(mixRgb([22, 22, 20], TIER_ACCENT[0].light, act * 0.62), baseA + act * 0.07)
          : `rgba(22,21,18,${baseA.toFixed(4)})`;
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ── Draw One Museum-Grade 3D Translucent Optical Crystal Cube ──────────────
  function drawCrystalCube(ctx, cube, active, lift, rimChase, focusDim, tSec, dark) {
    const acc = dark ? TIER_ACCENT[cube.tier].dark : TIER_ACCENT[cube.tier].light;
    const o = cubeOrigin(cube, lift);
    const v = cubeVerts(o.x, o.y, E);
    const hexPts = [v.TN, v.TE, v.BE, v.BS, v.BW, v.TW];
    const R = 3.2; // precision machined glass chamfer corner radius

    // 1. Floating under-cube caustic glow (or whisper suspended shadow for upper tiers)
    if (active > 0.015) {
      ctx.save();
      ctx.translate(v.BS[0], v.BS[1] + 2.5);
      ctx.scale(1.0, 0.46);
      const gr = EX * 1.38;
      const ug = ctx.createRadialGradient(0, 0, 2, 0, 0, gr);
      ug.addColorStop(0.0, rgba(acc, active * (dark ? 0.42 : 0.24)));
      ug.addColorStop(0.55, rgba(acc, active * (dark ? 0.16 : 0.08)));
      ug.addColorStop(1.0, rgba(acc, 0));
      ctx.fillStyle = ug;
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, PI2);
      ctx.fill();
      ctx.restore();
    } else if (cube.tier > 0) {
      ctx.save();
      ctx.filter = "blur(5px)";
      const sv = cubeVerts(o.x, o.y + E + 4.5, E * 0.90);
      traceRoundedPoly(ctx, [sv.TN, sv.TE, sv.TS, sv.TW], 2.5);
      ctx.fillStyle = dark ? "rgba(0,0,0,0.34)" : "rgba(24,23,20,0.06)";
      ctx.fill();
      ctx.restore();
    }

    // 2. Translucent Optical Glass Cube Body & 3D Interior Chamber (clipped to rounded hexagon!)
    ctx.save();
    traceRoundedPoly(ctx, hexPts, R);
    ctx.clip();

    // 2a. Clear optical glass base chamber (stays crisp light crystal / deep obsidian so logos pop!)
    const chamberG = ctx.createLinearGradient(v.TW[0], v.TN[1], v.BE[0], v.BS[1]);
    if (dark) {
      const cHi = mixRgb([44, 46, 52], acc, 0.04 + active * 0.14);
      const cLo = mixRgb([20, 21, 26], acc, 0.04 + active * 0.14);
      chamberG.addColorStop(0, rgba(cHi, 0.88));
      chamberG.addColorStop(1, rgba(cLo, 0.94));
    } else {
      const cHi = mixRgb([255, 255, 255], acc, active * 0.045);
      const cLo = mixRgb([242, 240, 235], acc, 0.02 + active * 0.09);
      chamberG.addColorStop(0, rgba(cHi, 0.92));
      chamberG.addColorStop(1, rgba(cLo, 0.94));
    }
    ctx.fillStyle = chamberG;
    ctx.fillRect(o.x - EX - 2, o.y - EY - 2, EX * 2 + 4, E * 2 + 4);

    // 2b. Edge-lit translucent interior floor plane (BN -> BE -> BS -> BW) — unmistakable 3D hollow cube base!
    ctx.beginPath();
    ctx.moveTo(v.BN[0], v.BN[1]);
    ctx.lineTo(v.BE[0], v.BE[1]);
    ctx.lineTo(v.BS[0], v.BS[1]);
    ctx.lineTo(v.BW[0], v.BW[1]);
    ctx.closePath();
    const flG = ctx.createLinearGradient(v.BN[0], v.BN[1], v.BS[0], v.BS[1]);
    flG.addColorStop(0, rgba(acc, dark ? (0.05 + active * 0.22) : (0.04 + active * 0.16)));
    flG.addColorStop(1, rgba(acc, dark ? (0.16 + active * 0.44) : (0.12 + active * 0.36)));
    ctx.fillStyle = flG;
    ctx.fill();

    // 2c. Crisp whisper rear interior 3D cube edges converging at BN (drawn BEHIND suspended logo!)
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.22 + active * 0.55), 0.14 + active * 0.18)
      : rgba(mixRgb([40, 42, 52], acc, 0.18 + active * 0.58), 0.11 + active * 0.16);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(v.TN[0], v.TN[1]); ctx.lineTo(v.BN[0], v.BN[1]);
    ctx.moveTo(v.BW[0], v.BW[1]); ctx.lineTo(v.BN[0], v.BN[1]);
    ctx.moveTo(v.BE[0], v.BE[1]); ctx.lineTo(v.BN[0], v.BN[1]);
    ctx.stroke();

    // 2d. Optical crystal core clarity cushion right behind emblem (keeps Gemini-on-Blue & Claude-on-Coral 100% crisp!)
    const coreR = E * 0.68;
    const cg = ctx.createRadialGradient(v.C[0], v.C[1], 1, v.C[0], v.C[1], coreR);
    if (dark) {
      cg.addColorStop(0.0, rgba(mixRgb([18, 20, 25], acc, active * 0.14), 0.58));
      cg.addColorStop(1.0, rgba([18, 20, 25], 0));
    } else {
      cg.addColorStop(0.0, `rgba(255,255,255,${(0.72 + active * 0.16).toFixed(3)})`);
      cg.addColorStop(0.68, `rgba(255,255,255,${(0.28 + active * 0.10).toFixed(3)})`);
      cg.addColorStop(1.0, "rgba(255,255,255,0)");
    }
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(v.C[0], v.C[1], coreR, 0, PI2);
    ctx.fill();

    // 3. SUSPENDED 100% UPRIGHT OFFICIAL VECTOR LOGO AT 3D VOLUMETRIC HEART OF CUBE!
    const logoAlpha = lerp(1.0 - focusDim * 0.18, 1.0, active);
    const logoScale = 1.0 + active * 0.065;
    const logoY = v.C[1] - active * 0.5;
    const rawSw = (tSec - cube.swapStart) / 0.62;
    if (rawSw > 0 && rawSw < 1 && cube.prevFam !== cube.fam) {
      const u = easeInOutCubic(rawSw);
      drawSuspendedLogo(ctx, cube.prevFam, v.C[0], logoY, logoAlpha * clamp01(1 - u * 1.15), logoScale * lerp(1.0, 0.82, u), dark);
      drawSuspendedLogo(ctx, cube.fam,     v.C[0], logoY, logoAlpha * clamp01((u - 0.08) / 0.92), logoScale * lerp(0.82, 1.0, u), dark);
    } else {
      drawSuspendedLogo(ctx, cube.fam, v.C[0], logoY, logoAlpha, logoScale, dark);
    }

    // 4. High-Contrast 3-Tone Optical Glass Front Facets (Bright Top / Sunlit Left / Cool Shaded Right!)
    // Strong directional lighting separation makes every cube unmistakably SOLID 3D CUBIC!

    // 4a. Luminous studio-lit TOP face (TN -> TE -> TS -> TW)
    ctx.beginPath();
    ctx.moveTo(v.TN[0], v.TN[1]);
    ctx.lineTo(v.TE[0], v.TE[1]);
    ctx.lineTo(v.TS[0], v.TS[1]);
    ctx.lineTo(v.TW[0], v.TW[1]);
    ctx.closePath();
    const topG = ctx.createLinearGradient(v.TN[0], v.TN[1], v.TS[0], v.TS[1]);
    if (dark) {
      topG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, active * 0.25), 0.22 + active * 0.14));
      topG.addColorStop(1, rgba(mixRgb([255, 255, 255], acc, active * 0.35), 0.06 + active * 0.08));
    } else {
      topG.addColorStop(0, rgba([255, 255, 255], 0.72 + active * 0.14));
      topG.addColorStop(1, rgba(mixRgb([255, 255, 255], acc, active * 0.22), 0.22 + active * 0.08));
    }
    ctx.fillStyle = topG;
    ctx.fill();

    // 4b. Sunlit LEFT front crystal wall (TW -> TS -> BS -> BW) — edge-lit along outer left/bottom rim!
    ctx.beginPath();
    ctx.moveTo(v.TW[0], v.TW[1]);
    ctx.lineTo(v.TS[0], v.TS[1]);
    ctx.lineTo(v.BS[0], v.BS[1]);
    ctx.lineTo(v.BW[0], v.BW[1]);
    ctx.closePath();
    const leftG = ctx.createLinearGradient(v.TW[0], v.TW[1], v.BS[0], v.BS[1]);
    if (dark) {
      leftG.addColorStop(0, rgba(mixRgb([200, 210, 232], acc, 0.20 + active * 0.65), 0.07 + active * 0.16));
      leftG.addColorStop(1, rgba(acc, 0.06 + active * 0.24));
    } else {
      leftG.addColorStop(0, rgba(mixRgb([224, 222, 216], acc, 0.14 + active * 0.60), 0.08 + active * 0.08));
      leftG.addColorStop(1, rgba(mixRgb([184, 182, 175], acc, 0.18 + active * 0.78), 0.14 + active * 0.24));
    }
    ctx.fillStyle = leftG;
    ctx.fill();

    // 4c. Cool shaded RIGHT front crystal wall (TS -> TE -> BE -> BS) — distinct 3D architectural shadow plane!
    ctx.beginPath();
    ctx.moveTo(v.TS[0], v.TS[1]);
    ctx.lineTo(v.TE[0], v.TE[1]);
    ctx.lineTo(v.BE[0], v.BE[1]);
    ctx.lineTo(v.BS[0], v.BS[1]);
    ctx.closePath();
    const rightG = ctx.createLinearGradient(v.TS[0], v.TE[1], v.BE[0], v.BS[1]);
    if (dark) {
      rightG.addColorStop(0, rgba(mixRgb([8, 10, 16], acc, active * 0.28), 0.28));
      rightG.addColorStop(1, rgba(mixRgb([4, 6, 12], acc, active * 0.45), 0.44));
    } else {
      rightG.addColorStop(0, rgba(mixRgb([62, 66, 78], acc, 0.12 + active * 0.65), 0.13 + active * 0.12));
      rightG.addColorStop(1, rgba(mixRgb([36, 40, 54], acc, 0.18 + active * 0.78), 0.24 + active * 0.22));
    }
    ctx.fillStyle = rightG;
    ctx.fill();

    // 4d. Crisp Architectural Front Y-Bevel Ridges (crisp outer glass bevels + delicate crystalline center!)
    const drawCubeRidge = (fromPt, toCenterPt) => {
      const fg = ctx.createLinearGradient(fromPt[0], fromPt[1], toCenterPt[0], toCenterPt[1]);
      const col = dark
        ? mixRgb([255, 255, 255], acc, active * 0.45)
        : mixRgb([255, 255, 255], acc, active * 0.18);
      fg.addColorStop(0.00, rgba(col, dark ? (0.58 + active * 0.34) : (0.92 + active * 0.08)));
      fg.addColorStop(0.50, rgba(col, dark ? (0.28 + active * 0.22) : (0.48 + active * 0.18)));
      fg.addColorStop(1.00, rgba(col, dark ? (0.12 + active * 0.10) : (0.18 + active * 0.10)));
      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(fromPt[0], fromPt[1]);
      ctx.lineTo(toCenterPt[0], toCenterPt[1]);
      ctx.stroke();
    };
    drawCubeRidge(v.TW, v.TS);
    drawCubeRidge(v.TE, v.TS);
    drawCubeRidge(v.BS, v.TS);

    // 4e. Subtle inner refractive glass wall thickness rim along the bottom two cube edges (BW -> BS -> BE)
    ctx.strokeStyle = rgba(mixRgb(acc, [255, 255, 255], dark ? 0.32 : 0.25), dark ? (0.18 + active * 0.56) : (0.16 + active * 0.54));
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(v.TW[0] + 1.2, v.TW[1] + 2);
    ctx.lineTo(v.BW[0] + 1.2, v.BW[1] - 0.8);
    ctx.lineTo(v.BS[0], v.BS[1] - 1.2);
    ctx.lineTo(v.BE[0] - 1.2, v.BE[1] - 0.8);
    ctx.lineTo(v.TE[0] - 1.2, v.TE[1] + 2);
    ctx.stroke();

    // 4f. Delicate diagonal studio softbox sheen across upper-left glass corner
    const sheen = ctx.createLinearGradient(v.TW[0], v.TN[1], o.x + 6, o.y + 10);
    sheen.addColorStop(0.0, dark ? `rgba(255,255,255,${(0.14 + active * 0.08).toFixed(3)})` : `rgba(255,255,255,${(0.36 + active * 0.14).toFixed(3)})`);
    sheen.addColorStop(0.45, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(o.x - EX - 2, o.y - EY - 2, EX * 2 + 4, E * 2 + 4);

    ctx.restore(); // end hexagon clip

    // 5. Precision-Machined Outer Hexagonal Glass Cube Rim Stroke
    ctx.save();
    traceRoundedPoly(ctx, hexPts, R);
    if (active > 0.02) {
      ctx.strokeStyle = rgba(mixRgb(acc, [255, 255, 255], dark ? 0.22 : 0.04), lerp(0.24, dark ? 0.96 : 0.90, active));
      ctx.lineWidth = lerp(0.95, 1.55, active);
    } else {
      ctx.strokeStyle = dark
        ? "rgba(255,255,255,0.18)"
        : "rgba(32,30,26,0.16)";
      ctx.lineWidth = 0.95;
    }
    ctx.stroke();

    // Subtle crisp top-edge specular catchlight (TW -> TN -> TE)
    ctx.beginPath();
    ctx.moveTo(v.TW[0] + 1.5, v.TW[1] - 0.8);
    ctx.lineTo(v.TN[0], v.TN[1] + 0.5);
    ctx.lineTo(v.TE[0] - 1.5, v.TE[1] - 0.8);
    ctx.strokeStyle = dark
      ? `rgba(255,255,255,${(0.22 + active * 0.30).toFixed(3)})`
      : `rgba(255,255,255,${(0.75 + active * 0.20).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // 6. Symmetric Dual-Arm Hexagonal Rim Light-Chase (glides smoothly TN -> TW/TE -> BW/BE -> BS!)
    if (rimChase > 0.005 && rimChase < 0.995) {
      const head = easeOutCubic(rimChase);
      const tail = Math.max(0, head - 0.50);
      const env = smoothstep(0.0, 0.12, rimChase) * smoothstep(1.0, 0.72, rimChase);
      const hiCol = mixRgb(acc, [255, 255, 255], dark ? 0.62 : 0.48);
      if (dark) ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (const side of ["L", "R"]) {
        const pts = sampleCubeHalfRim(v, side, tail, head, 18);
        if (pts.length < 2) continue;
        const pS = pts[0], pE = pts[pts.length - 1];
        const rg = ctx.createLinearGradient(pS[0], pS[1], pE[0], pE[1]);
        rg.addColorStop(0.0, rgba(acc, 0));
        rg.addColorStop(0.68, rgba(hiCol, env * (dark ? 0.82 : 0.68)));
        rg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
        ctx.strokeStyle = rg;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ── Draw One Rim-Docked Branching Optical Light Strand (Parent BS -> Child TN!) ──
  function bezPt(p0, c1, c2, p3, t) {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ];
  }

  function drawBranchStrand(ctx, parentCube, childCube, liftP, liftC, travelProg, holdAlpha, shimmerT, dark) {
    if (travelProg <= 0.002 && holdAlpha <= 0.002) return;

    const oP = cubeOrigin(parentCube, liftP);
    const oC = cubeOrigin(childCube, liftC);
    const vP = cubeVerts(oP.x, oP.y, E);
    const vC = cubeVerts(oC.x, oC.y, E);

    // Exits cleanly from parent cube's bottom crystal vertex BS;
    // Docks cleanly into child cube's top-back crystal vertex TN — ZERO overlap with any cube face or logo!
    const p0 = [vP.BS[0], vP.BS[1] - 0.5];
    const p3 = [vC.TN[0], vC.TN[1] + 0.5];
    const spanY = Math.max(16, p3[1] - p0[1]);

    // Graceful engineered vertical-entry S-curve
    const c1 = [p0[0], p0[1] + spanY * 0.50];
    const c2 = [p3[0], p3[1] - spanY * 0.50];

    const colFrom = dark ? TIER_ACCENT[parentCube.tier].dark : TIER_ACCENT[parentCube.tier].light;
    const colTo = dark ? TIER_ACCENT[childCube.tier].dark : TIER_ACCENT[childCube.tier].light;

    const head = easeInOutCubic(clamp01(travelProg));
    const drawEnd = holdAlpha > 0.01 ? 1.0 : head;
    if (drawEnd <= 0.004) return;

    ctx.save();
    ctx.lineCap = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    const N = 26;
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(bezPt(p0, c1, c2, p3, drawEnd * (i / N)));
    const endPt = pts[pts.length - 1];
    const endCol = mixRgb(colFrom, colTo, drawEnd);

    const baseVis = Math.max(smoothstep(0.0, 0.16, travelProg) * 0.72, holdAlpha * 0.76);

    // 1. Airy soft glass-light ribbon
    const haloG = ctx.createLinearGradient(p0[0], p0[1], endPt[0], endPt[1]);
    haloG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.06 : 0.04)));
    haloG.addColorStop(0.18, rgba(colFrom, baseVis * (dark ? 0.24 : 0.14)));
    haloG.addColorStop(0.84, rgba(endCol,  baseVis * (dark ? 0.28 : 0.16)));
    haloG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.14 : 0.08)));
    ctx.strokeStyle = haloG;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // 2. Razor-clean translucent optical filament
    const coreG = ctx.createLinearGradient(p0[0], p0[1], endPt[0], endPt[1]);
    coreG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.36 : 0.32)));
    coreG.addColorStop(0.16, rgba(colFrom, baseVis * (dark ? 0.86 : 0.76)));
    coreG.addColorStop(0.86, rgba(endCol,  baseVis * (dark ? 0.90 : 0.82)));
    coreG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.56 : 0.50)));
    ctx.strokeStyle = coreG;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // 3. Traveling specular light comet + pinpoint prism head
    const drawComet = (prog, strength) => {
      if (prog <= 0.01 || prog >= 0.995 || strength <= 0.01) return;
      const h = easeInOutCubic(prog);
      const t0 = Math.max(0, h - 0.42);
      const env = smoothstep(0.0, 0.10, prog) * smoothstep(1.0, 0.86, prog) * strength;
      const cPts = [];
      for (let i = 0; i <= 16; i++) cPts.push(bezPt(p0, c1, c2, p3, lerp(t0, h, i / 16)));
      const cS = cPts[0], cE = cPts[cPts.length - 1];
      const cCol = mixRgb(colFrom, colTo, h);

      const cg = ctx.createLinearGradient(cS[0], cS[1], cE[0], cE[1]);
      cg.addColorStop(0.0, rgba(cCol, 0));
      cg.addColorStop(0.60, rgba(mixRgb(cCol, [255, 255, 255], 0.50), env * 0.92));
      cg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = 2.05;
      ctx.beginPath();
      ctx.moveTo(cPts[0][0], cPts[0][1]);
      for (let i = 1; i < cPts.length; i++) ctx.lineTo(cPts[i][0], cPts[i][1]);
      ctx.stroke();

      const beadR = 6.0;
      const bg = ctx.createRadialGradient(cE[0], cE[1], 0, cE[0], cE[1], beadR);
      bg.addColorStop(0.00, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      bg.addColorStop(0.32, rgba(cCol, env * (dark ? 0.86 : 0.72)));
      bg.addColorStop(1.00, rgba(cCol, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cE[0], cE[1], beadR, 0, PI2);
      ctx.fill();
    };

    if (travelProg > 0.01 && travelProg < 0.995) {
      drawComet(travelProg, 1.0);
    } else if (holdAlpha > 0.05 && shimmerT > 0 && shimmerT < 1) {
      drawComet(shimmerT, holdAlpha * 0.50);
    }

    ctx.restore();
  }

  // ── Mount Interactive 60 FPS 3D Crystal Cube Cascade Emblem (#hero-mark) ──
  function mountCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return { stop() {} };

    let dpr = Math.min(2.5, window.devicePixelRatio || 2);
    function syncSize() {
      dpr = Math.min(2.5, window.devicePixelRatio || 2);
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
    }
    syncSize();

    const { base, mid, top, byId, all } = buildCubes();

    function swapInactive(tSec, activeIds, count) {
      const pool = all.filter((c) => !activeIds.has(c.id));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.slice(0, count).forEach((cube, order) => {
        const choices = FAMILIES.filter((f) => f !== cube.fam);
        cube.prevFam = cube.fam;
        cube.fam = choices[Math.floor(Math.random() * choices.length)];
        cube.swapStart = tSec + order * 0.1;
      });
    }

    const CYCLE = 5.0; // Unhurried, musical top-down branching cascade cadence
    let waveCursor = 0;
    let lastCycleIdx = 0;
    let lastSwapCycle = -1;
    let timeOffset = 0;
    let simTime = 0;

    canvas.style.cursor = "pointer";
    canvas.title = "Click for next delegation cascade";
    const onClick = () => {
      waveCursor = (waveCursor + 1) % WAVE_SEQUENCE.length;
      const w = WAVE_SEQUENCE[waveCursor];
      const actIds = new Set(["T0"]);
      w.seg1.forEach(([, to]) => actIds.add(to));
      w.seg2.forEach(([, to]) => actIds.add(to));
      swapInactive(simTime, actIds, 2);
      const cyc = Math.floor((simTime + timeOffset) / CYCLE);
      timeOffset = cyc * CYCLE - simTime + 0.05;
      lastCycleIdx = cyc;
    };
    canvas.addEventListener("click", onClick);

    const rm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let visible = true;
    let rafId = 0;
    let startTs = 0;

    function renderFrame(rawSec) {
      simTime = rawSec;
      const tSec = rawSec + timeOffset;
      syncSize();
      const dark = isDarkMode();

      const cycleIdx = Math.floor(tSec / CYCLE);
      const phaseT = tSec - cycleIdx * CYCLE;

      if (!rm && cycleIdx > lastCycleIdx) {
        lastCycleIdx = cycleIdx;
        waveCursor = (waveCursor + 1) % WAVE_SEQUENCE.length;
      }

      const wave = WAVE_SEQUENCE[waveCursor % WAVE_SEQUENCE.length];
      const activeMidIds = new Set(wave.seg1.map(([, to]) => to));
      const activeBaseIds = new Set(wave.seg2.map(([, to]) => to));
      const allActiveIds = new Set(["T0", ...activeMidIds, ...activeBaseIds]);

      // Quietly refresh 2 inactive cubes during the calm breath between waves
      if (!rm && phaseT > 4.42 && lastSwapCycle !== cycleIdx) {
        lastSwapCycle = cycleIdx;
        swapInactive(rawSec, allActiveIds, 2);
      }

      // ── Strictly Sequential Top-Down Multi-Strand Branching Choreography ──
      // 0.04..0.54s : Apex (1 cube) activates & levitates in Google Blue
      // 0.48..1.38s : Simultaneous Top -> Mid strands fan out (1 -> 2 or 1 -> 1)
      // 1.32..1.98s : Target Mid cubes catch dual rim-chase, levitate & glow Google Coral
      // 1.78..2.70s : Simultaneous Mid -> Base strands fan out wider (2 -> 4 or 1 -> 3!)
      // 2.64..3.35s : Target Base cubes catch dual rim-chase, levitate & glow Google Green
      // 2.78..3.80s : Entire branching sub-tree holds cleanly illuminated in 3D harmony
      // 3.80..4.60s : Strands & levitation release gracefully top-to-bottom
      const actApex  = smoothstep(0.04, 0.52, phaseT) * smoothstep(4.36, 3.68, phaseT);
      const rimApex  = clamp01((phaseT - 0.06) / 0.68);

      const seg1Prog = clamp01((phaseT - 0.48) / 0.88);
      const seg1Hold = smoothstep(1.28, 1.44, phaseT) * smoothstep(4.26, 3.68, phaseT);

      const actMid   = smoothstep(1.30, 1.72, phaseT) * smoothstep(4.46, 3.80, phaseT);
      const rimMid   = clamp01((phaseT - 1.32) / 0.70);

      const seg2Prog = clamp01((phaseT - 1.78) / 0.90);
      const seg2Hold = smoothstep(2.60, 2.76, phaseT) * smoothstep(4.42, 3.84, phaseT);

      const actBase  = smoothstep(2.64, 3.06, phaseT) * smoothstep(4.62, 3.94, phaseT);
      const rimBase  = clamp01((phaseT - 2.66) / 0.72);

      const shimmer1 = clamp01((phaseT - 2.90) / 0.72);
      const shimmer2 = clamp01((phaseT - 3.22) / 0.72);
      const focusDim = smoothstep(0.14, 0.62, phaseT) * smoothstep(4.48, 3.96, phaseT);

      const activeMap = new Map();
      const liftMap   = new Map();
      const rimMap    = new Map();

      activeMap.set("T0", actApex);
      rimMap.set("T0", rimApex);
      activeMidIds.forEach((id) => {
        activeMap.set(id, actMid);
        rimMap.set(id, rimMid);
      });
      activeBaseIds.forEach((id) => {
        activeMap.set(id, actBase);
        rimMap.set(id, rimBase);
      });

      for (const cube of all) {
        const act = activeMap.get(cube.id) || 0;
        const breathe = rm ? 0 : Math.sin(rawSec * 1.08 + cube.phase) * 0.85;
        liftMap.set(cube.id, easeOutCubic(act) * LIFT_MAX + breathe);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // ══ EXACT 5-PASS 3D PAINTER'S ORDER (100% PHYSICALLY EXACT OCCLUSION!) ══
      // Pass 0: Soft studio floor ambient shadows beneath Base 6 cubes
      drawFloorShadows(ctx, base, activeMap, liftMap, dark);

      // Pass 1: Base Deck (6 cubes, back-to-front by depth row)
      for (const cube of base) {
        drawCrystalCube(
          ctx, cube,
          activeMap.get(cube.id) || 0,
          liftMap.get(cube.id) || 0,
          rimMap.get(cube.id) || 0,
          focusDim, rawSec, dark
        );
      }

      // Pass 2: Segment 2 Multi-Strand Branching Beams (Active Mid BS -> Active Base TN)
      wave.seg2.forEach(([fromId, toId], i) => {
        const pCube = byId.get(fromId);
        const cCube = byId.get(toId);
        // Subtle 25ms organic stagger across parallel base strands so branching feels fluid!
        const st = i * 0.025;
        const pProg = clamp01((phaseT - (1.78 + st)) / 0.88);
        drawBranchStrand(
          ctx, pCube, cCube,
          liftMap.get(fromId) || 0,
          liftMap.get(toId) || 0,
          pProg, seg2Hold, shimmer2, dark
        );
      });

      // Pass 3: Middle Deck (3 cubes, back-to-front by depth row)
      for (const cube of mid) {
        drawCrystalCube(
          ctx, cube,
          activeMap.get(cube.id) || 0,
          liftMap.get(cube.id) || 0,
          rimMap.get(cube.id) || 0,
          focusDim, rawSec, dark
        );
      }

      // Pass 4: Segment 1 Branching Beams (Apex BS -> Active Mid TN)
      wave.seg1.forEach(([fromId, toId], i) => {
        const pCube = byId.get(fromId);
        const cCube = byId.get(toId);
        const st = i * 0.03;
        const pProg = clamp01((phaseT - (0.48 + st)) / 0.86);
        drawBranchStrand(
          ctx, pCube, cCube,
          liftMap.get(fromId) || 0,
          liftMap.get(toId) || 0,
          pProg, seg1Hold, shimmer1, dark
        );
      });

      // Pass 5: Top Apex Cube (1 cube, floating cleanly above all)
      drawCrystalCube(
        ctx, top[0],
        activeMap.get("T0") || 0,
        liftMap.get("T0") || 0,
        rimMap.get("T0") || 0,
        focusDim, rawSec, dark
      );

      ctx.restore();
    }

    if (rm) {
      renderFrame(3.05);
      return { stop() { canvas.removeEventListener("click", onClick); } };
    }

    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
      io.observe(canvas);
    }

    function loop(ts) {
      if (!startTs) startTs = ts - 250;
      if (visible && !document.hidden) {
        renderFrame((ts - startTs) / 1000);
      }
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return {
      stop() {
        cancelAnimationFrame(rafId);
        if (io) io.disconnect();
        canvas.removeEventListener("click", onClick);
      },
    };
  }

  // ── Matching 3D Isometric Crystal Cube Pyramid Brand Mark for Sticky Navbar (#brand-mark) ──
  function mountMiniSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 38 36");

    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    const drawMiniCube = (cx, cy, e, topFill, leftFill, rightFill, stroke) => {
      const ex = e * 0.866;
      const ey = e * 0.5;
      const g = el("g", {}, svg);
      // Left wall
      el("polygon", {
        points: `${(cx - ex).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + ey).toFixed(2)} ${cx.toFixed(2)},${(cy + ey + e).toFixed(2)} ${(cx - ex).toFixed(2)},${(cy + e).toFixed(2)}`,
        fill: leftFill,
      }, g);
      // Right wall
      el("polygon", {
        points: `${cx.toFixed(2)},${(cy + ey).toFixed(2)} ${(cx + ex).toFixed(2)},${cy.toFixed(2)} ${(cx + ex).toFixed(2)},${(cy + e).toFixed(2)} ${cx.toFixed(2)},${(cy + ey + e).toFixed(2)}`,
        fill: rightFill,
      }, g);
      // Top face
      el("polygon", {
        points: `${cx.toFixed(2)},${(cy - ey).toFixed(2)} ${(cx + ex).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + ey).toFixed(2)} ${(cx - ex).toFixed(2)},${cy.toFixed(2)}`,
        fill: topFill,
      }, g);
      // Crisp outer hex border
      el("polygon", {
        points: `${cx.toFixed(2)},${(cy - ey).toFixed(2)} ${(cx + ex).toFixed(2)},${cy.toFixed(2)} ${(cx + ex).toFixed(2)},${(cy + e).toFixed(2)} ${cx.toFixed(2)},${(cy + ey + e).toFixed(2)} ${(cx - ex).toFixed(2)},${(cy + e).toFixed(2)} ${(cx - ex).toFixed(2)},${cy.toFixed(2)}`,
        fill: "none",
        stroke: stroke,
        "stroke-width": "0.75",
        "stroke-linejoin": "round",
      }, g);
    };

    // Base tier (3 cubes — outer two Emerald, center frosted)
    drawMiniCube(7.2,  25.2, 4.3, "#e8f8ee", "#4ec87a", "#2b9c53", "#248641");
    drawMiniCube(19.0, 26.8, 4.3, "#f4f3ef", "#dedcd5", "#c8c5bc", "rgba(24,24,22,0.22)");
    drawMiniCube(30.8, 25.2, 4.3, "#e8f8ee", "#4ec87a", "#2b9c53", "#248641");

    // Branching paths Mid -> Base
    el("path", { d: "M12.5 21.0 C12.5 22.4, 7.2 21.8, 7.2 23.0", fill: "none", stroke: "#34A853", "stroke-width": "1.05", "stroke-linecap": "round", opacity: "0.75" }, svg);
    el("path", { d: "M25.5 21.0 C25.5 22.4, 30.8 21.8, 30.8 23.0", fill: "none", stroke: "#34A853", "stroke-width": "1.05", "stroke-linecap": "round", opacity: "0.75" }, svg);

    // Middle tier (2 cubes — Coral)
    drawMiniCube(12.5, 14.8, 4.4, "#feeeed", "#f0685a", "#d63b2d", "#c63326");
    drawMiniCube(25.5, 14.8, 4.4, "#feeeed", "#f0685a", "#d63b2d", "#c63326");

    // Branching paths Top -> Mid
    el("path", { d: "M19 10.6 C19 12.0, 12.5 11.4, 12.5 12.6", fill: "none", stroke: "#4285F4", "stroke-width": "1.05", "stroke-linecap": "round", opacity: "0.78" }, svg);
    el("path", { d: "M19 10.6 C19 12.0, 25.5 11.4, 25.5 12.6", fill: "none", stroke: "#4285F4", "stroke-width": "1.05", "stroke-linecap": "round", opacity: "0.78" }, svg);

    // Top Apex cube (Google Blue)
    drawMiniCube(19.0, 4.4, 4.6, "#eaf2ff", "#5c99ff", "#2e6ee0", "#2962cc");

    return { stop() {} };
  }

  function mount(node, opts) {
    if (!node) return { stop() {} };
    if (node.tagName && node.tagName.toLowerCase() === "canvas") {
      return mountCanvas(node, opts || {});
    }
    return mountMiniSvg(node);
  }

  root.AgentDMark = { mount };
})(typeof window !== "undefined" ? window : globalThis);
