/* Agent^d emblem: Architectural 3D isometric frosted-glass delegation stack (1 -> 4 -> 9).
 * Crisp, untouched official vector logos (Gemini, Claude, OpenAI) inlaid flush onto precision-machined
 * rounded 3D crystal slabs with exact 5-pass 3D occlusion, rim-docked single-path optical light cascade
 * (zero line obstruction over logos), symmetric 3D glass-rim perimeter traces, and gentle levitation. */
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

  // ── Tighter, Sculptural 3D Isometric Geometry (Verified Zero-Overlap Across All 3 Tiers!) ──
  const W = 328;
  const H = 274;
  const OX = 164;
  const OY = 199;

  const DX = 35.5;      // generous architectural tile width
  const DY = 18.0;      // clean ~30.5 deg elevation (dy/dx = 0.507)
  const HALF_T = 0.422; // crisp breathing channels between slabs
  const CORNER = 0.102; // Apple/Google rounded-square corner inset (~24% of half-side)
  const THICK = 7.0;    // tangible physical 3D glass slab side thickness
  const LIFT_MAX = 5.6; // smooth upward levitation along the active single path

  // Sculptural balanced elevations (verified +10.4px Top->Mid and +8.4px Mid->Base air gaps!)
  const TIER_H = [0.0, 100.0, 164.0]; // 0: Base 3x3, 1: Mid 2x2, 2: Top 1x1

  // Refined Google crystal-accent colors per tier (luminous 3D glass bevel rim & active conduit)
  const TIER_ACCENT = [
    { light: [42, 157, 86],  dark: [78, 202, 128] }, // Tier 0 (Base): Google Green
    { light: [232, 82, 58],  dark: [246, 118, 96] }, // Tier 1 (Mid):  Google Coral-Red
    { light: [58, 126, 246], dark: [110, 165, 255] }, // Tier 2 (Top):  Google Blue
  ];

  // Explicit initial family assignment by (u, v) so the opening hero path immediately showcases
  // ALL THREE frontier model families in ONE chain: Gemini (Top) -> Claude (Mid) -> OpenAI (Base)!
  const BASE_FAM_MAP = {
    "-1,-1": "claude",
    "-1,0":  "gemini",
    "-1,1":  "openai",
    "0,-1":  "openai",
    "0,0":   "claude",
    "0,1":   "gemini",
    "1,-1":  "openai",  // opening Base target!
    "1,0":   "gemini",
    "1,1":   "claude",
  };
  const MID_FAM_MAP = {
    "-0.5,-0.5": "openai",
    "0.5,-0.5":  "claude",  // opening Mid target!
    "-0.5,0.5":  "gemini",
    "0.5,0.5":   "openai",
  };

  function buildTiles() {
    const base = [];
    let bi = 0;
    for (const u of [-1, 0, 1]) {
      for (const v of [-1, 0, 1]) {
        const fam = BASE_FAM_MAP[`${u},${v}`] || FAMILIES[bi % 3];
        base.push({
          id: "b" + bi,
          tier: 0,
          u,
          v,
          fam,
          prevFam: fam,
          swapStart: -10,
          phase: bi * 0.72,
        });
        bi++;
      }
    }
    base.sort((a, b) => (a.u + a.v) - (b.u + b.v) || a.u - b.u);

    const mid = [];
    let mi = 0;
    for (const u of [-0.5, 0.5]) {
      for (const v of [-0.5, 0.5]) {
        const fam = MID_FAM_MAP[`${u},${v}`] || FAMILIES[mi % 3];
        mid.push({
          id: "m" + mi,
          tier: 1,
          u,
          v,
          fam,
          prevFam: fam,
          swapStart: -10,
          phase: 1.1 + mi * 1.15,
        });
        mi++;
      }
    }
    mid.sort((a, b) => (a.u + a.v) - (b.u + b.v) || a.u - b.u);

    const top = [
      {
        id: "t0",
        tier: 2,
        u: 0,
        v: 0,
        fam: "gemini",
        prevFam: "gemini",
        swapStart: -10,
        phase: 0.0,
      },
    ];

    return { base, mid, top };
  }

  // Curated 100% graceful diagonal single 3-hop paths (dx = +-35.5px on every Mid -> Base hop!):
  // ZERO rigid vertical sticks, ZERO bisection through inactive logos!
  const PATH_SEQUENCE = [
    { mu:  0.5, mv: -0.5, bu:  1, bv: -1 }, // Right mid -> Far-right base  (opening Gemini -> Claude -> OpenAI!)
    { mu: -0.5, mv:  0.5, bu: -1, bv:  1 }, // Left mid  -> Far-left base
    { mu:  0.5, mv:  0.5, bu:  1, bv:  0 }, // Front mid -> Front-right base
    { mu: -0.5, mv: -0.5, bu: -1, bv:  0 }, // Back mid  -> Back-left base
    { mu:  0.5, mv: -0.5, bu:  0, bv:  0 }, // Right mid -> Center base
    { mu:  0.5, mv:  0.5, bu:  0, bv:  1 }, // Front mid -> Front-left base
    { mu: -0.5, mv: -0.5, bu:  0, bv: -1 }, // Back mid  -> Back-right base
    { mu: -0.5, mv:  0.5, bu:  0, bv:  0 }, // Left mid  -> Center base
  ];

  // ── Math & Color Helpers ───────────────────────────────────────────────────
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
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

  function tileCenter(u, v, height) {
    return {
      x: OX + (u - v) * DX,
      y: OY + (u + v) * DY - height,
    };
  }

  // Exact 2D isometric rounded-square geometry with de Casteljau subdivision
  function isoRectGeom(cx, cy, h, r) {
    const pt = (du, dv) => [cx + (du - dv) * DX, cy + (du + dv) * DY];
    const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
    const quadMid = (a, c, b) => [
      0.25 * a[0] + 0.5 * c[0] + 0.25 * b[0],
      0.25 * a[1] + 0.5 * c[1] + 0.25 * b[1],
    ];

    const N  = pt(-h, -h);
    const E  = pt( h, -h);
    const S  = pt( h,  h);
    const Wp = pt(-h,  h);

    const NW_n = pt(-h, -h + r);
    const NE_n = pt(-h + r, -h);
    const NE_e = pt( h - r, -h);
    const SE_e = pt( h, -h + r);
    const SE_s = pt( h,  h - r);
    const SW_s = pt( h - r,  h);
    const SW_w = pt(-h + r,  h);
    const NW_w = pt(-h,  h - r);

    const N_mid = quadMid(NW_n, N, NE_n);
    const N_cL  = mid(NW_n, N);
    const N_cR  = mid(NE_n, N);

    const W_mid = quadMid(SW_w, Wp, NW_w);
    const W_c1  = mid(SW_w, Wp);
    const W_c2  = mid(NW_w, Wp);

    const S_mid = quadMid(SE_s, S, SW_s);
    const S_cL  = mid(SW_s, S);
    const S_cR  = mid(SE_s, S);

    const E_mid = quadMid(NE_e, E, SE_e);
    const E_c1  = mid(NE_e, E);
    const E_c2  = mid(SE_e, E);

    return {
      N, E, S, Wp,
      NW_n, NE_n, NE_e, SE_e, SE_s, SW_s, SW_w, NW_w,
      N_mid, N_cL, N_cR,
      W_mid, W_c1, W_c2,
      S_mid, S_cL, S_cR,
      E_mid, E_c1, E_c2,
    };
  }

  function traceRoundedDiamond(ctx, g, dyShift) {
    const s = dyShift || 0;
    ctx.beginPath();
    ctx.moveTo(g.NE_n[0], g.NE_n[1] + s);
    ctx.lineTo(g.NE_e[0], g.NE_e[1] + s);
    ctx.quadraticCurveTo(g.E[0], g.E[1] + s, g.SE_e[0], g.SE_e[1] + s);
    ctx.lineTo(g.SE_s[0], g.SE_s[1] + s);
    ctx.quadraticCurveTo(g.S[0], g.S[1] + s, g.SW_s[0], g.SW_s[1] + s);
    ctx.lineTo(g.SW_w[0], g.SW_w[1] + s);
    ctx.quadraticCurveTo(g.Wp[0], g.Wp[1] + s, g.NW_w[0], g.NW_w[1] + s);
    ctx.lineTo(g.NW_n[0], g.NW_n[1] + s);
    ctx.quadraticCurveTo(g.N[0], g.N[1] + s, g.NE_n[0], g.NE_n[1] + s);
    ctx.closePath();
  }

  function traceLeftWall(ctx, g, th) {
    ctx.beginPath();
    ctx.moveTo(g.W_mid[0], g.W_mid[1]);
    ctx.quadraticCurveTo(g.W_c1[0], g.W_c1[1], g.SW_w[0], g.SW_w[1]);
    ctx.lineTo(g.SW_s[0], g.SW_s[1]);
    ctx.quadraticCurveTo(g.S_cL[0], g.S_cL[1], g.S_mid[0], g.S_mid[1]);
    ctx.lineTo(g.S_mid[0], g.S_mid[1] + th);
    ctx.quadraticCurveTo(g.S_cL[0], g.S_cL[1] + th, g.SW_s[0], g.SW_s[1] + th);
    ctx.lineTo(g.SW_w[0], g.SW_w[1] + th);
    ctx.quadraticCurveTo(g.W_c1[0], g.W_c1[1] + th, g.W_mid[0], g.W_mid[1] + th);
    ctx.closePath();
  }

  function traceRightWall(ctx, g, th) {
    ctx.beginPath();
    ctx.moveTo(g.S_mid[0], g.S_mid[1]);
    ctx.quadraticCurveTo(g.S_cR[0], g.S_cR[1], g.SE_s[0], g.SE_s[1]);
    ctx.lineTo(g.SE_e[0], g.SE_e[1]);
    ctx.quadraticCurveTo(g.E_c2[0], g.E_c2[1], g.E_mid[0], g.E_mid[1]);
    ctx.lineTo(g.E_mid[0], g.E_mid[1] + th);
    ctx.quadraticCurveTo(g.E_c2[0], g.E_c2[1] + th, g.SE_e[0], g.SE_e[1] + th);
    ctx.lineTo(g.SE_s[0], g.SE_s[1] + th);
    ctx.quadraticCurveTo(g.S_cR[0], g.S_cR[1] + th, g.S_mid[0], g.S_mid[1] + th);
    ctx.closePath();
  }

  // Sample symmetric perimeter arms (N_mid -> W_mid -> S_mid AND N_mid -> E_mid -> S_mid)
  // so when the single optical beam docks into the top-back glass rim N_mid, dual luminous
  // ribbons glide smoothly around both crystal sides of the slab!
  function sampleHalfPerimeter(g, side, t0, t1, steps) {
    const q = (a, c, b, u) => {
      const m = 1 - u;
      return [m * m * a[0] + 2 * m * u * c[0] + u * u * b[0], m * m * a[1] + 2 * m * u * c[1] + u * u * b[1]];
    };
    const l = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

    // Piecewise parameter s in [0, 1] across the 5 sub-segments of one half-perimeter
    const evalArm = (s) => {
      const p = clamp01(s);
      if (side === "L") {
        if (p < 0.12) return q(g.N_mid, g.N_cL, g.NW_n, p / 0.12);
        if (p < 0.44) return l(g.NW_n, g.NW_w, (p - 0.12) / 0.32);
        if (p < 0.56) return q(g.NW_w, g.Wp, g.SW_w, (p - 0.44) / 0.12);
        if (p < 0.88) return l(g.SW_w, g.SW_s, (p - 0.56) / 0.32);
        return q(g.SW_s, g.S_cL, g.S_mid, (p - 0.88) / 0.12);
      } else {
        if (p < 0.12) return q(g.N_mid, g.N_cR, g.NE_n, p / 0.12);
        if (p < 0.44) return l(g.NE_n, g.NE_e, (p - 0.12) / 0.32);
        if (p < 0.56) return q(g.NE_e, g.E, g.SE_e, (p - 0.44) / 0.12);
        if (p < 0.88) return l(g.SE_e, g.SE_s, (p - 0.56) / 0.32);
        return q(g.SE_s, g.S_cR, g.S_mid, (p - 0.88) / 0.12);
      }
    };

    const out = [];
    for (let i = 0; i <= steps; i++) {
      out.push(evalArm(lerp(t0, t1, i / steps)));
    }
    return out;
  }

  // ── Draw Untouched Official Vector Logo Flush on the 3D Isometric Top Glass Plane ──
  function drawInlaidLogo(ctx, fam, cx, cy, alpha, scaleMult, dark) {
    const paths = getPaths();
    if (!paths || alpha <= 0.01) return;

    const logoW = 30.5 * (scaleMult || 1);
    const s = logoW / 24.0;
    const tiltY = DY / DX;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, tiltY);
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
      ctx.fillStyle = dark ? "#E48665" : "#D97757";
      ctx.fill(paths.claude);
    } else {
      ctx.fillStyle = dark ? "#EEF2F9" : "#1A1C22";
      ctx.fill(paths.openai, "evenodd");
    }

    ctx.restore();
  }

  // ── Draw Soft Studio Floor Contact Shadows Beneath Base 3x3 ────────────────
  function drawFloorShadows(ctx, baseTiles, activeMap, liftMap, dark) {
    ctx.save();
    for (const tile of baseTiles) {
      const act = activeMap.get(tile.id) || 0;
      const lift = liftMap.get(tile.id) || 0;
      const c = tileCenter(tile.u, tile.v, 0);
      const drop = THICK + 7.5;
      const spread = 1.0 + lift * 0.02;
      const g = isoRectGeom(c.x, c.y + drop, HALF_T * spread, CORNER * spread);

      ctx.save();
      ctx.filter = "blur(6px)";
      traceRoundedDiamond(ctx, g, 0);
      if (dark) {
        const acc = TIER_ACCENT[0].dark;
        ctx.fillStyle = act > 0.02
          ? rgba(acc, 0.14 + act * 0.24)
          : "rgba(0,0,0,0.50)";
      } else {
        const baseAlpha = Math.max(0.032, 0.105 - lift * 0.006);
        ctx.fillStyle = act > 0.02
          ? rgba(mixRgb([22, 22, 20], TIER_ACCENT[0].light, act * 0.58), baseAlpha + act * 0.06)
          : `rgba(22,21,18,${baseAlpha.toFixed(4)})`;
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ── Draw One Precision-Machined 3D Frosted-Glass Tile Slab ─────────────────
  function drawGlassSlab(ctx, tile, active, lift, rimChase, focusDim, tSec, dark) {
    const acc = dark ? TIER_ACCENT[tile.tier].dark : TIER_ACCENT[tile.tier].light;
    const basePos = tileCenter(tile.u, tile.v, TIER_H[tile.tier]);
    const cx = basePos.x;
    const cy = basePos.y - lift;
    const g = isoRectGeom(cx, cy, HALF_T, CORNER);

    // 1. Subtle architectural floating shadow / luminous underglow directly beneath slab
    if (active > 0.015) {
      ctx.save();
      const glowW = 2 * HALF_T * DX * 1.15;
      const glowH = 2 * HALF_T * DY * 1.18;
      ctx.translate(cx, cy + THICK + 4.5);
      ctx.scale(1, glowH / glowW);
      const ug = ctx.createRadialGradient(0, 0, 2, 0, 0, glowW);
      ug.addColorStop(0.0, rgba(acc, active * (dark ? 0.36 : 0.22)));
      ug.addColorStop(0.55, rgba(acc, active * (dark ? 0.14 : 0.07)));
      ug.addColorStop(1.0, rgba(acc, 0));
      ctx.fillStyle = ug;
      ctx.beginPath();
      ctx.arc(0, 0, glowW, 0, PI2);
      ctx.fill();
      ctx.restore();
    } else if (tile.tier > 0) {
      ctx.save();
      ctx.filter = "blur(4.5px)";
      traceRoundedDiamond(ctx, isoRectGeom(cx, cy + THICK + 4.2, HALF_T * 0.94, CORNER * 0.94), 0);
      ctx.fillStyle = dark ? "rgba(0,0,0,0.38)" : "rgba(24,23,20,0.068)";
      ctx.fill();
      ctx.restore();
    }

    // 2. Precision 3D Extruded Left & Right Optical Glass Side Walls
    const idleTint = dark ? 0.14 : 0.09;
    const tintAmt = lerp(idleTint, dark ? 0.88 : 0.84, active);

    // Sunlit left bevel wall
    const leftBase = dark ? [50, 51, 55] : [236, 234, 228];
    const leftTopCol = mixRgb(leftBase, mixRgb(acc, [255, 255, 255], dark ? 0.22 : 0.30), tintAmt);
    const leftBotCol = mixRgb(dark ? [30, 31, 35] : [214, 211, 203], acc, lerp(idleTint * 1.35, 0.94, active));
    const lgLeft = ctx.createLinearGradient(g.W_mid[0], g.W_mid[1], g.S_mid[0], g.S_mid[1] + THICK);
    lgLeft.addColorStop(0, rgba(leftTopCol, dark ? 0.96 : 0.98));
    lgLeft.addColorStop(1, rgba(leftBotCol, dark ? 0.97 : 0.99));
    traceLeftWall(ctx, g, THICK);
    ctx.fillStyle = lgLeft;
    ctx.fill();

    // Cool shaded right bevel wall (creates crisp architectural 3D form!)
    const rightBase = dark ? [32, 33, 36] : [215, 212, 204];
    const rightTopCol = mixRgb(rightBase, mixRgb(acc, dark ? [16, 18, 26] : [30, 38, 56], 0.14), tintAmt);
    const rightBotCol = mixRgb(dark ? [19, 20, 23] : [193, 189, 181], mixRgb(acc, [12, 16, 28], 0.30), lerp(idleTint * 1.4, 0.95, active));
    const lgRight = ctx.createLinearGradient(g.S_mid[0], g.S_mid[1], g.E_mid[0], g.E_mid[1] + THICK);
    lgRight.addColorStop(0, rgba(rightTopCol, dark ? 0.97 : 0.98));
    lgRight.addColorStop(1, rgba(rightBotCol, dark ? 0.98 : 0.99));
    traceRightWall(ctx, g, THICK);
    ctx.fillStyle = lgRight;
    ctx.fill();

    // Subtle machined lower glass refraction edge along bottom silhouette
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(g.W_mid[0], g.W_mid[1] + THICK - 0.4);
    ctx.quadraticCurveTo(g.W_c1[0], g.W_c1[1] + THICK - 0.4, g.SW_w[0], g.SW_w[1] + THICK - 0.4);
    ctx.lineTo(g.SW_s[0], g.SW_s[1] + THICK - 0.4);
    ctx.quadraticCurveTo(g.S_cL[0], g.S_cL[1] + THICK - 0.4, g.S_mid[0], g.S_mid[1] + THICK - 0.4);
    ctx.quadraticCurveTo(g.S_cR[0], g.S_cR[1] + THICK - 0.4, g.SE_s[0], g.SE_s[1] + THICK - 0.4);
    ctx.lineTo(g.SE_e[0], g.SE_e[1] + THICK - 0.4);
    ctx.quadraticCurveTo(g.E_c2[0], g.E_c2[1] + THICK - 0.4, g.E_mid[0], g.E_mid[1] + THICK - 0.4);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.35 + active * 0.5), 0.14 + active * 0.25)
      : rgba(mixRgb([255, 255, 255], acc, 0.2 + active * 0.5), 0.32 + active * 0.22);
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // Crisp vertical light-break bevel crease along front-bottom corner ridge
    ctx.beginPath();
    ctx.moveTo(g.S_mid[0], g.S_mid[1] + 0.5);
    ctx.lineTo(g.S_mid[0], g.S_mid[1] + THICK - 0.6);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, active * 0.5), 0.22 + active * 0.34)
      : rgba(mixRgb([255, 255, 255], acc, active * 0.3), 0.62 + active * 0.30);
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();

    // 3. Satin Frosted Optical Glass Top Face (spotless alabaster / smoked obsidian for logo contrast!)
    traceRoundedDiamond(ctx, g, 0);
    const tg = ctx.createLinearGradient(g.NW_w[0], g.N[1], g.SE_s[0], g.S[1]);
    if (dark) {
      const topHi = mixRgb([49, 49, 47], acc, 0.04 + active * 0.18);
      const topLo = mixRgb([30, 30, 28], acc, 0.03 + active * 0.10);
      tg.addColorStop(0, rgba(topHi, 0.96));
      tg.addColorStop(1, rgba(topLo, 0.97));
    } else {
      const topHi = mixRgb([255, 255, 254], acc, active * 0.07);
      const topLo = mixRgb([243, 241, 236], acc, 0.015 + active * 0.105);
      tg.addColorStop(0, rgba(topHi, 0.97));
      tg.addColorStop(1, rgba(topLo, 0.98));
    }
    ctx.fillStyle = tg;
    ctx.fill();

    // 4. Crisp Untouched Official Vector Logo Inlaid Flush onto the 3D Glass Plane (100% unobstructed!)
    const baseLogoAlpha = lerp(1.0 - focusDim * 0.26, 1.0, active);
    const logoScale = 1.0 + active * 0.055;
    const rawSw = (tSec - tile.swapStart) / 0.62;
    if (rawSw > 0 && rawSw < 1 && tile.prevFam !== tile.fam) {
      const u = easeInOutCubic(rawSw);
      drawInlaidLogo(ctx, tile.prevFam, cx, cy, baseLogoAlpha * clamp01(1 - u * 1.15), logoScale * lerp(1.0, 0.84, u), dark);
      drawInlaidLogo(ctx, tile.fam, cx, cy, baseLogoAlpha * clamp01((u - 0.08) / 0.92), logoScale * lerp(0.84, 1.0, u), dark);
    } else {
      drawInlaidLogo(ctx, tile.fam, cx, cy, baseLogoAlpha, logoScale, dark);
    }

    // 5. Microscopic Anti-Reflective Glass Specular Glaze Across Top-Left Corner
    ctx.save();
    traceRoundedDiamond(ctx, g, 0);
    ctx.clip();
    const sheen = ctx.createLinearGradient(g.W_mid[0], g.N[1], cx + 10, cy + 10);
    sheen.addColorStop(0.0, dark ? `rgba(255,255,255,${(0.12 + active * 0.09).toFixed(3)})` : `rgba(255,255,255,${(0.44 + active * 0.18).toFixed(3)})`);
    sheen.addColorStop(0.52, dark ? "rgba(255,255,255,0.018)" : "rgba(255,255,255,0.06)");
    sheen.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - 42, cy - 28, 84, 56);
    ctx.restore();

    // 6. Precision-Machined Top Bevel Rim Stroke
    ctx.save();
    traceRoundedDiamond(ctx, g, 0);
    if (active > 0.02) {
      ctx.strokeStyle = rgba(mixRgb(acc, [255, 255, 255], dark ? 0.25 : 0.04), lerp(0.20, dark ? 0.94 : 0.88, active));
      ctx.lineWidth = lerp(0.85, 1.35, active);
    } else {
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(32,30,26,0.11)";
      ctx.lineWidth = 0.85;
    }
    ctx.stroke();

    // Crisp sunlit top-front specular catchlight along left-front bevel lip
    if (!dark) {
      ctx.beginPath();
      ctx.moveTo(g.W_mid[0], g.W_mid[1]);
      ctx.quadraticCurveTo(g.W_c1[0], g.W_c1[1], g.SW_w[0], g.SW_w[1]);
      ctx.lineTo(g.SW_s[0], g.SW_s[1]);
      ctx.quadraticCurveTo(g.S_cL[0], g.S_cL[1], g.S_mid[0], g.S_mid[1]);
      ctx.strokeStyle = `rgba(255,255,255,${(0.58 + active * 0.32).toFixed(3)})`;
      ctx.lineWidth = 0.82;
      ctx.stroke();
    }

    // 7. Symmetric Dual-Arm Glass-Rim Light Chase (glides smoothly around N -> W/E -> S when beam docks!)
    if (rimChase > 0.005 && rimChase < 0.995) {
      const head = easeOutCubic(rimChase);
      const tail = Math.max(0, head - 0.52);
      const env = smoothstep(0.0, 0.12, rimChase) * smoothstep(1.0, 0.72, rimChase);
      const hiCol = mixRgb(acc, [255, 255, 255], dark ? 0.58 : 0.45);
      if (dark) ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (const side of ["L", "R"]) {
        const pts = sampleHalfPerimeter(g, side, tail, head, 18);
        if (pts.length < 2) continue;
        const pStart = pts[0];
        const pEnd = pts[pts.length - 1];

        // Soft optical rim bloom
        const rg = ctx.createLinearGradient(pStart[0], pStart[1], pEnd[0], pEnd[1]);
        rg.addColorStop(0.0, rgba(acc, 0));
        rg.addColorStop(0.7, rgba(hiCol, env * (dark ? 0.78 : 0.65)));
        rg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.96).toFixed(3)})`);
        ctx.strokeStyle = rg;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ── Draw ONE Single Rim-Docked Optical Light Conduit (Parent Underside -> Child Top-Back Rim N!) ──
  function bezPt(p0, c1, c2, p3, t) {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ];
  }

  function drawSinglePathSegment(ctx, parentTile, childTile, liftParent, liftChild, travelProg, holdAlpha, shimmerT, dark) {
    if (travelProg <= 0.002 && holdAlpha <= 0.002) return;

    const pFrom = tileCenter(parentTile.u, parentTile.v, TIER_H[parentTile.tier]);
    const pTo = tileCenter(childTile.u, childTile.v, TIER_H[childTile.tier]);

    // Exits cleanly from underside front crystal lip of Parent;
    // Docks cleanly into the top-back rounded crystal rim (N_mid) of Child — NEVER crosses any logo!
    const gFrom = isoRectGeom(pFrom.x, pFrom.y - liftParent, HALF_T, CORNER);
    const gTo   = isoRectGeom(pTo.x,   pTo.y   - liftChild,  HALF_T, CORNER);

    const p0 = [gFrom.S_mid[0], gFrom.S_mid[1] + THICK - 0.5];
    const p3 = [gTo.N_mid[0],   gTo.N_mid[1] + 0.5];

    const spanY = Math.max(24, p3[1] - p0[1]);
    // Pure vertical exit & vertical arrival S-curve — engineered, poised, architectural!
    const c1 = [p0[0], p0[1] + spanY * 0.48];
    const c2 = [p3[0], p3[1] - spanY * 0.48];

    const colFrom = dark ? TIER_ACCENT[parentTile.tier].dark : TIER_ACCENT[parentTile.tier].light;
    const colTo = dark ? TIER_ACCENT[childTile.tier].dark : TIER_ACCENT[childTile.tier].light;

    const head = easeInOutCubic(clamp01(travelProg));
    const drawEnd = holdAlpha > 0.01 ? 1.0 : head;
    if (drawEnd <= 0.004) return;

    ctx.save();
    ctx.lineCap = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    const N = 30;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      pts.push(bezPt(p0, c1, c2, p3, drawEnd * (i / N)));
    }
    const endPt = pts[pts.length - 1];
    const endCol = mixRgb(colFrom, colTo, drawEnd);

    // Subtle luxury translucency — refined optical glass fiber rather than a heavy opaque wire!
    const baseVis = Math.max(smoothstep(0.0, 0.16, travelProg) * 0.72, holdAlpha * 0.78);

    // 1. Airy soft glass-light aura (fades softly at terminal entry/exit!)
    const haloG = ctx.createLinearGradient(p0[0], p0[1], endPt[0], endPt[1]);
    haloG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.06 : 0.04)));
    haloG.addColorStop(0.18, rgba(colFrom, baseVis * (dark ? 0.24 : 0.14)));
    haloG.addColorStop(0.84, rgba(endCol,  baseVis * (dark ? 0.28 : 0.16)));
    haloG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.14 : 0.08)));
    ctx.strokeStyle = haloG;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // 2. Razor-clean translucent optical fiber filament
    const coreG = ctx.createLinearGradient(p0[0], p0[1], endPt[0], endPt[1]);
    coreG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.35 : 0.32)));
    coreG.addColorStop(0.14, rgba(colFrom, baseVis * (dark ? 0.86 : 0.76)));
    coreG.addColorStop(0.88, rgba(endCol,  baseVis * (dark ? 0.90 : 0.82)));
    coreG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.55 : 0.50)));
    ctx.strokeStyle = coreG;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // 3. Traveling specular light comet + pinpoint prism head during active cascade
    const drawComet = (prog, strength) => {
      if (prog <= 0.01 || prog >= 0.995 || strength <= 0.01) return;
      const h = easeInOutCubic(prog);
      const t0 = Math.max(0, h - 0.40);
      const env = smoothstep(0.0, 0.10, prog) * smoothstep(1.0, 0.86, prog) * strength;
      const cPts = [];
      for (let i = 0; i <= 18; i++) {
        cPts.push(bezPt(p0, c1, c2, p3, lerp(t0, h, i / 18)));
      }
      const cS = cPts[0];
      const cE = cPts[cPts.length - 1];
      const cCol = mixRgb(colFrom, colTo, h);

      const cg = ctx.createLinearGradient(cS[0], cS[1], cE[0], cE[1]);
      cg.addColorStop(0.0, rgba(cCol, 0));
      cg.addColorStop(0.62, rgba(mixRgb(cCol, [255, 255, 255], 0.48), env * 0.92));
      cg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(cPts[0][0], cPts[0][1]);
      for (let i = 1; i < cPts.length; i++) ctx.lineTo(cPts[i][0], cPts[i][1]);
      ctx.stroke();

      // Delicate optical pinpoint specular bead
      const beadR = 6.2;
      const bg = ctx.createRadialGradient(cE[0], cE[1], 0, cE[0], cE[1], beadR);
      bg.addColorStop(0.00, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      bg.addColorStop(0.30, rgba(cCol, env * (dark ? 0.85 : 0.72)));
      bg.addColorStop(1.00, rgba(cCol, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cE[0], cE[1], beadR, 0, PI2);
      ctx.fill();
    };

    if (travelProg > 0.01 && travelProg < 0.995) {
      drawComet(travelProg, 1.0);
    } else if (holdAlpha > 0.05 && shimmerT > 0 && shimmerT < 1) {
      // Quiet living micro-shimmer pulsing along the held single path!
      drawComet(shimmerT, holdAlpha * 0.52);
    }

    ctx.restore();
  }

  // ── Mount Interactive 60 FPS Single-Path 3D Frosted-Glass Emblem (#hero-mark) ──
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

    const { base, mid, top } = buildTiles();
    const allTiles = [...base, ...mid, ...top];

    function findTile(arr, u, v) {
      return arr.find((t) => Math.abs(t.u - u) < 0.01 && Math.abs(t.v - v) < 0.01) || arr[0];
    }

    function swapInactive(tSec, activeIds, count) {
      const pool = allTiles.filter((t) => !activeIds.has(t.id));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.slice(0, count).forEach((tile, order) => {
        const choices = FAMILIES.filter((f) => f !== tile.fam);
        tile.prevFam = tile.fam;
        tile.fam = choices[Math.floor(Math.random() * choices.length)];
        tile.swapStart = tSec + order * 0.1;
      });
    }

    const CYCLE = 4.8;
    let pathCursor = 0;
    let lastCycleIdx = 0;
    let lastSwapCycle = -1;
    let timeOffset = 0;
    let simTime = 0;

    canvas.style.cursor = "pointer";
    canvas.title = "Click for next delegation path";
    const onClick = () => {
      pathCursor = (pathCursor + 1) % PATH_SEQUENCE.length;
      const pSpec = PATH_SEQUENCE[pathCursor];
      const mT = findTile(mid, pSpec.mu, pSpec.mv);
      const bT = findTile(base, pSpec.bu, pSpec.bv);
      swapInactive(simTime, new Set([top[0].id, mT.id, bT.id]), 3);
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
        pathCursor = (pathCursor + 1) % PATH_SEQUENCE.length;
      }

      // Select THE ONE SINGLE 3-HOP PATH for this cycle (Top -> 1 Mid -> 1 Base)
      const pSpec = PATH_SEQUENCE[pathCursor % PATH_SEQUENCE.length];
      const apexTile = top[0];
      const midTile = findTile(mid, pSpec.mu, pSpec.mv);
      const baseTile = findTile(base, pSpec.bu, pSpec.bv);

      // Quietly refresh 2 inactive tiles during the calm breath between waves
      if (!rm && phaseT > 4.25 && lastSwapCycle !== cycleIdx) {
        lastSwapCycle = cycleIdx;
        swapInactive(rawSec, new Set([apexTile.id, midTile.id, baseTile.id]), 2);
      }

      // ── Single-Path Top-Down Choreography Envelope (Strictly Sequential!) ──
      // 0.04..0.55s : Apex levitates + glass rim lights up Blue
      // 0.48..1.38s : Single optical beam glides Apex underside -> Chosen Mid top-back rim
      // 1.32..1.98s : Dual rim-chase wraps around Chosen Mid crystal edge as it levitates Coral
      // 1.78..2.68s : Single optical beam continues Chosen Mid underside -> Chosen Base top-back rim
      // 2.62..3.32s : Dual rim-chase wraps around Chosen Base crystal edge as it levitates Green
      // 2.75..3.65s : Entire 3-tier single chain holds in serene 3D harmony (subtle living shimmer!)
      // 3.65..4.45s : Single path dissolves gracefully top-to-bottom & slabs settle
      const actApex  = smoothstep(0.04, 0.52, phaseT) * smoothstep(4.22, 3.55, phaseT);
      const rimApex  = clamp01((phaseT - 0.06) / 0.68);

      const seg1Prog = clamp01((phaseT - 0.48) / 0.88);
      const seg1Hold = smoothstep(1.28, 1.44, phaseT) * smoothstep(4.12, 3.55, phaseT);

      const actMid   = smoothstep(1.30, 1.72, phaseT) * smoothstep(4.32, 3.68, phaseT);
      const rimMid   = clamp01((phaseT - 1.32) / 0.68);

      const seg2Prog = clamp01((phaseT - 1.76) / 0.88);
      const seg2Hold = smoothstep(2.56, 2.72, phaseT) * smoothstep(4.28, 3.70, phaseT);

      const actBase  = smoothstep(2.60, 3.02, phaseT) * smoothstep(4.46, 3.80, phaseT);
      const rimBase  = clamp01((phaseT - 2.62) / 0.70);

      // Gentle living micro-shimmer along the held chain before release
      const shimmer1 = clamp01((phaseT - 2.80) / 0.70);
      const shimmer2 = clamp01((phaseT - 3.10) / 0.70);

      const focusDim = smoothstep(0.14, 0.62, phaseT) * smoothstep(4.35, 3.85, phaseT);

      const activeMap = new Map();
      const liftMap   = new Map();
      const rimMap    = new Map();

      activeMap.set(apexTile.id, actApex);
      activeMap.set(midTile.id,  actMid);
      activeMap.set(baseTile.id, actBase);

      rimMap.set(apexTile.id, rimApex);
      rimMap.set(midTile.id,  rimMid);
      rimMap.set(baseTile.id, rimBase);

      for (const tile of allTiles) {
        const act = activeMap.get(tile.id) || 0;
        const breathe = rm ? 0 : Math.sin(rawSec * 1.12 + tile.phase) * 0.8;
        liftMap.set(tile.id, easeOutCubic(act) * LIFT_MAX + breathe);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // ══ EXACT 5-PASS 3D PAINTER'S ORDER (100% PHYSICALLY EXACT OCCLUSION!) ══
      // Pass 0: Soft studio floor contact shadows beneath Base 3x3
      drawFloorShadows(ctx, base, activeMap, liftMap, dark);

      // Pass 1: Base Deck (3x3, Tier 0) back-to-front
      for (const tile of base) {
        drawGlassSlab(
          ctx, tile,
          activeMap.get(tile.id) || 0,
          liftMap.get(tile.id) || 0,
          rimMap.get(tile.id) || 0,
          focusDim, rawSec, dark
        );
      }

      // Pass 2: Segment 2 Single Optical Conduit (Chosen Mid underside -> Chosen Base top-back rim)
      drawSinglePathSegment(
        ctx, midTile, baseTile,
        liftMap.get(midTile.id) || 0,
        liftMap.get(baseTile.id) || 0,
        seg2Prog, seg2Hold, shimmer2, dark
      );

      // Pass 3: Middle Deck (2x2, Tier 1) back-to-front
      for (const tile of mid) {
        drawGlassSlab(
          ctx, tile,
          activeMap.get(tile.id) || 0,
          liftMap.get(tile.id) || 0,
          rimMap.get(tile.id) || 0,
          focusDim, rawSec, dark
        );
      }

      // Pass 4: Segment 1 Single Optical Conduit (Apex underside -> Chosen Mid top-back rim)
      drawSinglePathSegment(
        ctx, apexTile, midTile,
        liftMap.get(apexTile.id) || 0,
        liftMap.get(midTile.id) || 0,
        seg1Prog, seg1Hold, shimmer1, dark
      );

      // Pass 5: Top Apex Slab (1x1, Tier 2)
      drawGlassSlab(
        ctx, apexTile,
        activeMap.get(apexTile.id) || 0,
        liftMap.get(apexTile.id) || 0,
        rimMap.get(apexTile.id) || 0,
        focusDim, rawSec, dark
      );

      ctx.restore();
    }

    if (rm) {
      renderFrame(2.98);
      return { stop() { canvas.removeEventListener("click", onClick); } };
    }

    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
      io.observe(canvas);
    }

    // Start gently at 0.25s so initial viewport immediately sees Apex launching the cascade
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

  // ── Matching 3D Isometric 3-Tier Glass Stack Brand Mark for Sticky Navbar (#brand-mark) ──
  function mountMiniSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 36 32");

    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    const drawMiniSlab = (cx, cy, rx, ry, th, topFill, leftFill, rightFill, stroke) => {
      const g = el("g", {}, svg);
      el("polygon", {
        points: `${cx - rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + th} ${cx - rx},${cy + th}`,
        fill: leftFill,
      }, g);
      el("polygon", {
        points: `${cx},${cy + ry} ${cx + rx},${cy} ${cx + rx},${cy + th} ${cx},${cy + ry + th}`,
        fill: rightFill,
      }, g);
      el("polygon", {
        points: `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`,
        fill: topFill,
        stroke: stroke,
        "stroke-width": "0.65",
        "stroke-linejoin": "round",
      }, g);
    };

    // Base tier (3 slabs, front-right highlighted in Google Green)
    drawMiniSlab(11, 22.8, 5.2, 2.7, 2.2, "#eef0ed", "#d8dad6", "#c6c8c3", "rgba(20,20,19,0.16)");
    drawMiniSlab(25, 22.8, 5.2, 2.7, 2.2, "#eef0ed", "#d8dad6", "#c6c8c3", "rgba(20,20,19,0.16)");
    drawMiniSlab(18, 25.5, 5.4, 2.8, 2.4, "#e8f7ee", "#34A853", "#248641", "#2c9655");

    // Middle tier (2 slabs, right highlighted in Google Coral)
    drawMiniSlab(13.2, 15.6, 5.2, 2.7, 2.2, "#f3f2ee", "#dcdad3", "#cac7be", "rgba(20,20,19,0.16)");
    drawMiniSlab(22.8, 15.6, 5.4, 2.8, 2.4, "#fdeceb", "#EA4335", "#c83226", "#dc4a3a");

    // Single luminous rim-docked path highlight
    el("path", {
      d: "M18 11.4 C18 12.6, 22.8 11.8, 22.8 13.0",
      fill: "none",
      stroke: "#4285F4",
      "stroke-width": "1.2",
      "stroke-linecap": "round",
      opacity: "0.78",
    }, svg);

    // Top Apex slab (Google Blue)
    drawMiniSlab(18, 6.2, 5.6, 2.9, 2.5, "#e9f1fe", "#4285F4", "#2b68d6", "#3b76e8");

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
