/* Agent^d emblem: Refined Google DeepMind-inspired 3D layered optical glass architecture.
 * Compact jewel-proportioned canvas (324x264) featuring three rounded-corner translucent
 * frosted-glass decks (1x1 -> 2x2 -> 3x3), 14 uniform micro-chamfered optical crystal cubes
 * with true translucent Fresnel glass walls (zero opaque blockiness), interior-suspended crisp
 * official vector logos (Gemini, Claude, OpenAI), subtle real-time 3D camera parallax, and
 * razor-fine refracting branching light filaments (1 -> 2 -> 4 / 1 -> 1 -> 3). */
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

  // ── Compact Jewel-Proportioned Canvas & True 3D Perspective Camera ─────────
  const W = 324;
  const H = 264;

  const BASE_YAW_DEG = -28.0;
  const BASE_PITCH_DEG = 26.2;
  const CAM_DIST = 16.5;
  const FOV = 468.0;

  // Uniform physical 3D cube size across all 14 nodes (natural perspective depth!)
  const CUBE_R = 0.415;     // ~22..29px tall (~55..72 Retina px!)
  const DECK_TH = 0.078;    // sleek thin sapphire glass plate thickness
  const LIFT_MAX = 0.25;    // poised architectural levitation above glass deck

  // Three stepped rounded-corner frosted-glass platforms with generous architectural margins
  const DECK_SPECS = [
    { tier: 0, y: 0.00, half: 2.82, cornerR: 0.34, gridStep: 1.76 }, // Base 3x3 glass deck
    { tier: 1, y: 3.16, half: 1.86, cornerR: 0.28, gridStep: 0.98 }, // Mid  2x2 glass deck
    { tier: 2, y: 5.14, half: 1.02, cornerR: 0.22, gridStep: 0.00 }, // Top  1x1 glass deck
  ];

  // Refined DeepMind / Google crystal refraction hues (never opaque toy-block paint!)
  const TIER_ACCENT = [
    { light: [36, 158, 92],  dark: [76, 212, 136] }, // Tier 0 (Base): Emerald Crystal
    { light: [232, 86, 62],  dark: [250, 122, 98] }, // Tier 1 (Mid):  Coral Crystal
    { light: [54, 124, 246], dark: [112, 170, 255] }, // Tier 2 (Top):  Sapphire Blue
  ];

  // Dynamic camera helper (supports ultra-subtle 3D breathing + hover parallax!)
  function makeCamera(yawDeg, pitchDeg) {
    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (pitchDeg * Math.PI) / 180;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    const raw = (x, y, z) => {
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const dep = CAM_DIST - z2;
      const sc = FOV / dep;
      return { x: x1 * sc, y: -y2 * sc, dep, sc };
    };

    // Anchor scene center stably around world reference (0, 2.55, 0) so camera breathing never jitters!
    const ref = raw(0, 2.55, 0);
    const ox = W * 0.506 - ref.x;
    const oy = H * 0.515 - ref.y;

    return (x, y, z) => {
      const p = raw(x, y, z);
      return { x: ox + p.x, y: oy + p.y, dep: p.dep, sc: p.sc };
    };
  }

  // Build 14 uniform physical 3D crystal cubes on the 3 glass decks
  function buildCubes() {
    const baseFam = {
      "-1,-1": "openai", "0,-1": "claude", "1,-1": "gemini",
      "-1,0":  "gemini", "0,0":  "openai", "1,0":  "claude",
      "-1,1":  "claude", "0,1":  "gemini", "1,1":  "openai",
    };
    const midFam = {
      "-1,-1": "gemini", "1,-1": "openai",
      "-1,1":  "claude", "1,1":  "gemini",
    };

    const base = [];
    let bi = 0;
    for (const gx of [-1, 0, 1]) {
      for (const gz of [-1, 0, 1]) {
        const fam = baseFam[`${gx},${gz}`];
        base.push({
          id: `B_${gx}_${gz}`,
          tier: 0, gx, gz,
          wx: gx * DECK_SPECS[0].gridStep,
          wz: gz * DECK_SPECS[0].gridStep,
          wy: DECK_SPECS[0].y,
          fam, prevFam: fam, swapStart: -10,
          phase: bi * 0.68,
        });
        bi++;
      }
    }

    const mid = [];
    let mi = 0;
    for (const gx of [-1, 1]) {
      for (const gz of [-1, 1]) {
        const fam = midFam[`${gx},${gz}`];
        mid.push({
          id: `M_${gx}_${gz}`,
          tier: 1, gx, gz,
          wx: gx * DECK_SPECS[1].gridStep,
          wz: gz * DECK_SPECS[1].gridStep,
          wy: DECK_SPECS[1].y,
          fam, prevFam: fam, swapStart: -10,
          phase: 0.9 + mi * 1.15,
        });
        mi++;
      }
    }

    const top = [
      {
        id: "T_0_0",
        tier: 2, gx: 0, gz: 0,
        wx: 0, wz: 0, wy: DECK_SPECS[2].y,
        fam: "gemini", prevFam: "gemini", swapStart: -10,
        phase: 0.0,
      },
    ];

    const all = [...base, ...mid, ...top];
    return { base, mid, top, all, byId: new Map(all.map((c) => [c.id, c])) };
  }

  // Curated spatially natural 3D branching cascades (1 -> 2 -> 4 and 1 -> 1 -> 3!)
  const WAVE_SEQUENCE = [
    {
      seg1: [["T_0_0", "M_-1_1"], ["T_0_0", "M_1_-1"]],
      seg2: [
        ["M_-1_1", "B_-1_0"], ["M_-1_1", "B_-1_1"],
        ["M_1_-1", "B_1_-1"], ["M_1_-1", "B_1_0"],
      ],
    },
    {
      seg1: [["T_0_0", "M_1_1"]],
      seg2: [["M_1_1", "B_0_1"], ["M_1_1", "B_1_0"], ["M_1_1", "B_1_1"]],
    },
    {
      seg1: [["T_0_0", "M_-1_-1"], ["T_0_0", "M_1_1"]],
      seg2: [
        ["M_-1_-1", "B_-1_-1"], ["M_-1_-1", "B_0_-1"],
        ["M_1_1",   "B_0_1"],   ["M_1_1",   "B_1_1"],
      ],
    },
    {
      seg1: [["T_0_0", "M_-1_1"]],
      seg2: [["M_-1_1", "B_-1_0"], ["M_-1_1", "B_-1_1"], ["M_-1_1", "B_0_1"]],
    },
    {
      seg1: [["T_0_0", "M_-1_1"], ["T_0_0", "M_1_1"]],
      seg2: [
        ["M_-1_1", "B_-1_1"], ["M_-1_1", "B_0_1"],
        ["M_1_1",  "B_1_0"],  ["M_1_1",  "B_1_1"],
      ],
    },
  ];

  // ── Math & Color Utilities ─────────────────────────────────────────────────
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

  function tracePoly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  // Trace precision micro-chamfered rounded polygon for machined optical glass cubes!
  function traceRoundedProjPoly(ctx, pts, radius) {
    const n = pts.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      const v1x = prev.x - curr.x, v1y = prev.y - curr.y;
      const v2x = next.x - curr.x, v2y = next.y - curr.y;
      const d1 = Math.hypot(v1x, v1y) || 1;
      const d2 = Math.hypot(v2x, v2y) || 1;
      const r = Math.min(radius, d1 * 0.30, d2 * 0.30);
      const ax = curr.x + (v1x / d1) * r, ay = curr.y + (v1y / d1) * r;
      const bx = curr.x + (v2x / d2) * r, by = curr.y + (v2y / d2) * r;
      if (i === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
      ctx.quadraticCurveTo(curr.x, curr.y, bx, by);
    }
    ctx.closePath();
  }

  // Generate true 3D world-space rounded square perimeter points (smooth 3D curved glass corners!)
  function roundedSquare3D(half, r, y, steps) {
    const k = half - r;
    const corners = [
      { cx: -k, cz: -k, a0: Math.PI,       a1: Math.PI * 1.5 }, // back-left
      { cx:  k, cz: -k, a0: Math.PI * 1.5, a1: Math.PI * 2.0 }, // back-right
      { cx:  k, cz:  k, a0: 0,             a1: Math.PI * 0.5 }, // front-right
      { cx: -k, cz:  k, a0: Math.PI * 0.5, a1: Math.PI },       // front-left
    ];
    const pts = [];
    for (const c of corners) {
      for (let i = 0; i <= steps; i++) {
        const a = lerp(c.a0, c.a1, i / steps);
        pts.push([c.cx + Math.cos(a) * r, y, c.cz + Math.sin(a) * r]);
      }
    }
    return pts;
  }

  // ── Draw One Ultra-Refined Rounded-Corner DeepMind Optical Glass Deck ──────
  function drawGlassDeck(ctx, proj, spec, cubesOnDeck, activeMap, liftMap, piercePoints, dark) {
    const h = spec.half;
    const y = spec.y;
    const r = spec.cornerR;
    const acc = dark ? TIER_ACCENT[spec.tier].dark : TIER_ACCENT[spec.tier].light;

    const topWorld = roundedSquare3D(h, r, y, 5);
    const botWorld = roundedSquare3D(h, r, y - DECK_TH, 5);
    const topPts = topWorld.map((p) => proj(p[0], p[1], p[2]));
    const botPts = botWorld.map((p) => proj(p[0], p[1], p[2]));

    // Cardinal corners for subtle directional gradients
    const cBL = proj(-h, y, -h), cBR = proj(h, y, -h);
    const cFR = proj( h, y,  h), cFL = proj(-h, y,  h);

    let deckAct = 0;
    for (const c of cubesOnDeck) {
      const a = activeMap.get(c.id) || 0;
      if (a > deckAct) deckAct = a;
    }

    // 1. Silky studio ground ambient shadow beneath the Base glass deck
    if (spec.tier === 0) {
      ctx.save();
      ctx.filter = "blur(9px)";
      const shPts = roundedSquare3D(h * 1.02, r * 1.02, y - 0.30, 4).map((p) => proj(p[0], p[1], p[2]));
      tracePoly(ctx, shPts);
      ctx.fillStyle = dark ? "rgba(0,0,0,0.62)" : "rgba(24,23,20,0.085)";
      ctx.fill();
      ctx.restore();
    }

    // 2. Smooth 3D Curved Physical Glass Rim Thickness (all front-facing rim segments!)
    // Indices 6..23 cover back-right -> front-right -> front-left seamlessly around curved corners!
    ctx.save();
    for (let i = 6; i < topPts.length - 1; i++) {
      const p0 = topPts[i], p1 = topPts[i + 1];
      const b0 = botPts[i], b1 = botPts[i + 1];
      // Check front-facing horizontal orientation (screen cross product)
      if ((p1.x - p0.x) * (b0.y - p0.y) - (p1.y - p0.y) * (b0.x - p0.x) > 0) continue;

      // Smooth sunlit-to-shaded angular tint around the curved front-right glass corner
      const wMid = topWorld[i];
      const isRightSide = wMid[0] > h - r * 0.55 && wMid[2] < h - r * 0.55;
      const rimTint = isRightSide ? 0.72 : 1.0;

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.closePath();

      if (dark) {
        const baseC = isRightSide ? [82, 94, 122] : [164, 178, 212];
        ctx.fillStyle = rgba(mixRgb(baseC, acc, 0.28 + deckAct * 0.56), (0.14 + deckAct * 0.22) * rimTint);
      } else {
        const baseC = isRightSide ? [168, 174, 184] : [196, 202, 210];
        ctx.fillStyle = rgba(mixRgb(baseC, acc, 0.16 + deckAct * 0.48), 0.34 + deckAct * 0.18);
      }
      ctx.fill();
    }

    // 3. Gossamer Crystal-Clear Transparent Optical Glass Top Surface
    tracePoly(ctx, topPts);
    const surfG = ctx.createLinearGradient(cBL.x, cBL.y, cFR.x, cFR.y);
    if (dark) {
      surfG.addColorStop(0.00, rgba(mixRgb([110, 122, 152], acc, 0.10 + deckAct * 0.24), 0.12 + deckAct * 0.05));
      surfG.addColorStop(0.55, rgba(mixRgb([62, 68, 86],   acc, 0.08 + deckAct * 0.18), 0.055 + deckAct * 0.035));
      surfG.addColorStop(1.00, rgba(mixRgb([88, 98, 126],  acc, 0.12 + deckAct * 0.24), 0.11 + deckAct * 0.05));
    } else {
      surfG.addColorStop(0.00, rgba(mixRgb([255, 255, 255], acc, 0.04 + deckAct * 0.08), 0.32 + deckAct * 0.06));
      surfG.addColorStop(0.55, rgba(mixRgb([244, 246, 250], acc, 0.03 + deckAct * 0.07), 0.13 + deckAct * 0.05));
      surfG.addColorStop(1.00, rgba(mixRgb([232, 236, 242], acc, 0.05 + deckAct * 0.10), 0.22 + deckAct * 0.06));
    }
    ctx.fillStyle = surfG;
    ctx.fill();

    // 4. Inside-Clip Micro-Craft: Etched Architectural Hairline Grid, Specular Sweep, Piercing Caustics & Cube Shadows
    ctx.save();
    tracePoly(ctx, topPts);
    ctx.clip();

    const divs = spec.tier === 0 ? 3 : spec.tier === 1 ? 2 : 1;
    if (divs > 1) {
      ctx.strokeStyle = dark
        ? `rgba(255,255,255,${(0.060 + deckAct * 0.030).toFixed(3)})`
        : `rgba(28,34,46,${(0.055 + deckAct * 0.025).toFixed(3)})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let i = 1; i < divs; i++) {
        const u = lerp(-h, h, i / divs);
        const a1 = proj(u, y, -h), a2 = proj(u, y, h);
        const b1 = proj(-h, y, u), b2 = proj(h, y, u);
        ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y);
        ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y);
      }
      ctx.stroke();
    }

    // Silky subtle diagonal specular glass reflection glint
    const reflG = ctx.createLinearGradient(cFL.x, cBL.y, cBR.x, cFR.y);
    reflG.addColorStop(0.00, "rgba(255,255,255,0)");
    reflG.addColorStop(0.37, dark ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.28)");
    reflG.addColorStop(0.52, "rgba(255,255,255,0)");
    ctx.fillStyle = reflG;
    ctx.fillRect(0, 0, W, H);

    // Concentric optical refraction caustic rings where downward beams pierce THROUGH this glass deck!
    if (piercePoints && piercePoints.length) {
      for (const pp of piercePoints) {
        if (pp.alpha <= 0.01) continue;
        const cPt = proj(pp.wx, y, pp.wz);
        const rx = 9.5 * (pp.sc || 1);
        const ry = rx * 0.46;
        ctx.save();
        ctx.translate(cPt.x, cPt.y);
        ctx.scale(1, ry / rx);
        const pg = ctx.createRadialGradient(0, 0, 0.5, 0, 0, rx * 1.45);
        pg.addColorStop(0.00, rgba(mixRgb(pp.col, [255, 255, 255], 0.5), pp.alpha * (dark ? 0.62 : 0.42)));
        pg.addColorStop(0.42, rgba(pp.col, pp.alpha * (dark ? 0.28 : 0.18)));
        pg.addColorStop(1.00, rgba(pp.col, 0));
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.45, 0, PI2);
        ctx.fill();

        // Razor-fine refraction ring on the glass surface
        ctx.strokeStyle = rgba(mixRgb(pp.col, [255, 255, 255], 0.4), pp.alpha * (dark ? 0.45 : 0.30));
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 0.68, 0, PI2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Soft studio ambient occlusion contact shadows + luminous caustic pools beneath every cube
    for (const c of cubesOnDeck) {
      const act = activeMap.get(c.id) || 0;
      const lift = liftMap.get(c.id) || 0;
      const shR = CUBE_R * (1.04 + lift * 0.38);
      const scPts = [
        proj(c.wx - shR, y, c.wz - shR), proj(c.wx + shR, y, c.wz - shR),
        proj(c.wx + shR, y, c.wz + shR), proj(c.wx - shR, y, c.wz + shR),
      ];
      ctx.save();
      ctx.filter = `blur(${(2.4 + lift * 6.0).toFixed(1)}px)`;
      tracePoly(ctx, scPts);
      if (dark) {
        ctx.fillStyle = act > 0.02
          ? rgba(acc, 0.15 + act * 0.40)
          : "rgba(0,0,0,0.52)";
      } else {
        const baseA = Math.max(0.038, 0.135 - lift * 0.18);
        ctx.fillStyle = act > 0.02
          ? rgba(mixRgb([24, 28, 36], acc, act * 0.74), baseA + act * 0.15)
          : `rgba(22,24,30,${baseA.toFixed(4)})`;
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore(); // end top surface clip

    // 5. Ultra-Refined Optical Glass Hairline Rim (keeps crystal-clear panes crisp & unmistakable!)
    tracePoly(ctx, topPts);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.20 + deckAct * 0.52), 0.22 + deckAct * 0.26)
      : rgba(mixRgb([42, 48, 62], acc, 0.14 + deckAct * 0.42), 0.16 + deckAct * 0.20);
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // Crisp pure-white specular lip along the curved front-top glass edge (indices 8..21)
    ctx.beginPath();
    ctx.moveTo(topPts[8].x, topPts[8].y);
    for (let i = 9; i <= 21; i++) ctx.lineTo(topPts[i].x, topPts[i].y);
    ctx.strokeStyle = dark
      ? `rgba(255,255,255,${(0.28 + deckAct * 0.30).toFixed(3)})`
      : `rgba(255,255,255,${(0.84 + deckAct * 0.14).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.restore();
  }

  // ── Draw Crisp Official Vector Logo Physically Suspended Inside the 3D Glass Chamber ──
  function drawSuspendedCubeLogo(ctx, proj, fam, cx, y0, y1, cz, r, alpha, scaleMult, dark) {
    const paths = getPaths();
    if (!paths || alpha <= 0.01) return;

    // Physically suspended at z = cz + 0.30*r (genuinely INSIDE the front crystal pane -> real micro-parallax!)
    const zPlane = cz + r * 0.30;
    const pBL = proj(cx - r, y0, zPlane);
    const pBR = proj(cx + r, y0, zPlane);
    const pTR = proj(cx + r, y1, zPlane);
    const pTL = proj(cx - r, y1, zPlane);

    const mx = (pBL.x + pBR.x + pTR.x + pTL.x) * 0.25;
    const my = (pBL.y + pBR.y + pTR.y + pTL.y) * 0.25;
    const ux = (pBR.x + pTR.x) * 0.5 - (pBL.x + pTL.x) * 0.5;
    const uy = (pBR.y + pTR.y) * 0.5 - (pBL.y + pTL.y) * 0.5;
    const vx = (pBL.x + pBR.x) * 0.5 - (pTL.x + pTR.x) * 0.5;
    const vy = (pBL.y + pBR.y) * 0.5 - (pTL.y + pTR.y) * 0.5;

    const k = (0.64 * (scaleMult || 1)) / 24.0;

    ctx.save();
    ctx.transform(ux * k, uy * k, vx * k, vy * k, mx, my);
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
      ctx.fillStyle = dark ? "#F09470" : "#D97757";
      ctx.fill(paths.claude);
    } else {
      ctx.fillStyle = dark ? "#F3F6FC" : "#181A20";
      ctx.fill(paths.openai, "evenodd");
    }

    ctx.restore();
  }

  // ── Draw One Jewelry-Grade Translucent Liquid-Glass 3D Cube (Zero Opaque Toy-Block Feel!) ──
  function drawGlassCube(ctx, proj, cube, active, lift, roofPulse, focusDim, tSec, dark) {
    const acc = dark ? TIER_ACCENT[cube.tier].dark : TIER_ACCENT[cube.tier].light;
    const r = CUBE_R;
    const y0 = cube.wy + 0.018 + lift;
    const y1 = y0 + 2 * r;
    const cx = cube.wx, cz = cube.wz;

    const b0 = proj(cx - r, y0, cz - r), b1 = proj(cx + r, y0, cz - r);
    const b2 = proj(cx + r, y0, cz + r), b3 = proj(cx - r, y0, cz + r);
    const t0 = proj(cx - r, y1, cz - r), t1 = proj(cx + r, y1, cz - r);
    const t2 = proj(cx + r, y1, cz + r), t3 = proj(cx - r, y1, cz + r);

    const outerSil = [t0, t1, b1, b2, b3, t3];
    const chamR = 2.0; // precision Apple/DeepMind machined corner chamfer!

    ctx.save();
    // Clip internal facets cleanly to micro-chamfered 3D optical silhouette
    traceRoundedProjPoly(ctx, outerSil, chamR);
    ctx.clip();

    // 1. Translucent Optical Chamber Base & Luminous Interior Floor
    const bodyG = ctx.createLinearGradient(t3.x, t0.y, b2.x, b2.y);
    if (dark) {
      bodyG.addColorStop(0, rgba(mixRgb([38, 41, 50], acc, 0.04 + active * 0.14), 0.78));
      bodyG.addColorStop(1, rgba(mixRgb([18, 20, 26], acc, 0.05 + active * 0.16), 0.88));
    } else {
      bodyG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, active * 0.035), 0.84));
      bodyG.addColorStop(1, rgba(mixRgb([244, 243, 240], acc, 0.015 + active * 0.07), 0.86));
    }
    ctx.fillStyle = bodyG;
    ctx.fillRect(0, 0, W, H);

    // Translucent tinted interior floor refraction (b0 -> b1 -> b2 -> b3)
    tracePoly(ctx, [b0, b1, b2, b3]);
    const flG = ctx.createLinearGradient(b0.x, b0.y, b2.x, b2.y);
    flG.addColorStop(0, rgba(acc, dark ? (0.04 + active * 0.24) : (0.025 + active * 0.15)));
    flG.addColorStop(1, rgba(acc, dark ? (0.12 + active * 0.42) : (0.065 + active * 0.28)));
    ctx.fillStyle = flG;
    ctx.fill();

    // Whisper-subtle interior rear glass edges (instant solid-crystal transparency!)
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.20 + active * 0.48), 0.09 + active * 0.12)
      : rgba(mixRgb([42, 46, 58], acc, 0.14 + active * 0.44), 0.06 + active * 0.09);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y); ctx.lineTo(t0.x, t0.y);
    ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y);
    ctx.moveTo(b0.x, b0.y); ctx.lineTo(b3.x, b3.y);
    ctx.stroke();

    // 2. Clean Front Window Backdrop (keeps suspended logo crisp & luminous!)
    tracePoly(ctx, [b3, b2, t2, t3]);
    const fBaseG = ctx.createLinearGradient(t3.x, t3.y, b2.x, b2.y);
    if (dark) {
      fBaseG.addColorStop(0, rgba(mixRgb([34, 37, 46], acc, 0.03 + active * 0.14), 0.62));
      fBaseG.addColorStop(1, rgba(mixRgb([18, 20, 28], acc, 0.04 + active * 0.18), 0.72));
    } else {
      fBaseG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, active * 0.025), 0.78));
      fBaseG.addColorStop(1, rgba(mixRgb([247, 246, 243], acc, 0.01 + active * 0.065), 0.76));
    }
    ctx.fillStyle = fBaseG;
    ctx.fill();

    // 3. Suspended Official Vector Logo INSIDE the 3D Optical Chamber (with real micro-parallax!)
    const logoAlpha = lerp(1.0 - focusDim * 0.20, 1.0, active);
    const logoScale = 1.0 + active * 0.055;
    const rawSw = (tSec - cube.swapStart) / 0.62;
    if (rawSw > 0 && rawSw < 1 && cube.prevFam !== cube.fam) {
      const u = easeInOutCubic(rawSw);
      drawSuspendedCubeLogo(ctx, proj, cube.prevFam, cx, y0, y1, cz, r, logoAlpha * clamp01(1 - u * 1.15), logoScale * lerp(1.0, 0.82, u), dark);
      drawSuspendedCubeLogo(ctx, proj, cube.fam,     cx, y0, y1, cz, r, logoAlpha * clamp01((u - 0.08) / 0.92), logoScale * lerp(0.82, 1.0, u), dark);
    } else {
      drawSuspendedCubeLogo(ctx, proj, cube.fam, cx, y0, y1, cz, r, logoAlpha, logoScale, dark);
    }

    // 4. Translucent Front Crystal Glass Glaze + Fresnel Bottom Rim Glow (over suspended logo!)
    ctx.save();
    tracePoly(ctx, [b3, b2, t2, t3]);
    ctx.clip();
    const fSheen = ctx.createLinearGradient(t3.x, t3.y, b2.x, b2.y);
    fSheen.addColorStop(0.00, dark ? `rgba(255,255,255,${(0.11 + active * 0.08).toFixed(3)})` : `rgba(255,255,255,${(0.36 + active * 0.14).toFixed(3)})`);
    fSheen.addColorStop(0.38, "rgba(255,255,255,0)");
    fSheen.addColorStop(0.82, rgba(acc, 0));
    fSheen.addColorStop(1.00, rgba(acc, dark ? (active * 0.24) : (active * 0.16)));
    ctx.fillStyle = fSheen;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 5. TRUE TRANSLUCENT JEWEL-GLASS RIGHT SIDE WALL (b2 -> b1 -> t1 -> t2)
    // Soft translucent refraction instead of opaque toy-block paint!
    tracePoly(ctx, [b2, b1, t1, t2]);
    const rightG = ctx.createLinearGradient(t2.x, t2.y, b1.x, b1.y);
    if (dark) {
      rightG.addColorStop(0.0, rgba(mixRgb([48, 52, 66], acc, 0.12 + active * 0.56), 0.62 + active * 0.14));
      rightG.addColorStop(0.55, rgba(mixRgb([26, 29, 38], acc, 0.14 + active * 0.52), 0.72 + active * 0.10));
      rightG.addColorStop(1.0, rgba(mixRgb([18, 22, 32], acc, 0.18 + active * 0.68), 0.80 + active * 0.10));
    } else {
      rightG.addColorStop(0.0, rgba(mixRgb([228, 228, 225], acc, 0.07 + active * 0.46), 0.72 + active * 0.10));
      rightG.addColorStop(0.55, rgba(mixRgb([212, 212, 209], acc, 0.09 + active * 0.48), 0.76 + active * 0.10));
      rightG.addColorStop(1.0, rgba(mixRgb([196, 198, 196], acc, 0.12 + active * 0.58), 0.82 + active * 0.08));
    }
    ctx.fillStyle = rightG;
    ctx.fill();

    // Subtle internal glass edge light-bounce along far-right vertical edge (t1 -> b1)
    ctx.beginPath();
    ctx.moveTo(t1.x - 0.6, t1.y + 1);
    ctx.lineTo(b1.x - 0.6, b1.y - 1);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.4 + active * 0.4), 0.14 + active * 0.30)
      : rgba([255, 255, 255], 0.45 + active * 0.25);
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // 6. Pearlescent Studio-Lit Top Crystal Roof (t0 -> t1 -> t2 -> t3)
    tracePoly(ctx, [t0, t1, t2, t3]);
    const topG = ctx.createLinearGradient(t0.x, t0.y, t2.x, t2.y);
    if (dark) {
      topG.addColorStop(0, rgba(mixRgb([82, 88, 106], acc, 0.10 + active * 0.48), 0.64 + active * 0.14));
      topG.addColorStop(1, rgba(mixRgb([48, 52, 66], acc, 0.10 + active * 0.44), 0.58 + active * 0.14));
    } else {
      topG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, 0.03 + active * 0.14), 0.92));
      topG.addColorStop(1, rgba(mixRgb([246, 245, 242], acc, 0.04 + active * 0.22), 0.84));
    }
    ctx.fillStyle = topG;
    ctx.fill();

    // 7. Delicate Top Roof Touchdown Ripple Pulse
    if (roofPulse > 0.005 && roofPulse < 0.995) {
      const rp = easeOutQuart(roofPulse);
      const rEnv = (1 - rp) * smoothstep(0.0, 0.14, roofPulse);
      const s = lerp(0.18, 0.98, rp);
      const rPts = [
        proj(cx - r * s, y1, cz - r * s), proj(cx + r * s, y1, cz - r * s),
        proj(cx + r * s, y1, cz + r * s), proj(cx - r * s, y1, cz + r * s),
      ];
      tracePoly(ctx, rPts);
      ctx.strokeStyle = rgba(mixRgb(acc, [255, 255, 255], dark ? 0.60 : 0.35), rEnv * 0.92);
      ctx.lineWidth = lerp(1.8, 0.65, rp);
      ctx.stroke();
    }

    ctx.restore(); // end micro-chamfer clip

    // 8. Jewelry-Fine Specular Bevel Edges (ZERO heavy dark cartoon borders!)
    ctx.save();
    traceRoundedProjPoly(ctx, outerSil, chamR);
    ctx.strokeStyle = active > 0.02
      ? rgba(mixRgb(acc, [255, 255, 255], dark ? 0.36 : 0.14), lerp(0.16, dark ? 0.86 : 0.64, active))
      : (dark ? "rgba(255,255,255,0.16)" : "rgba(38,42,52,0.12)");
    ctx.lineWidth = lerp(0.68, 0.95, active);
    ctx.stroke();

    // Pure-white optical specular catchlight on front-top bevel ridge (t3 -> t2 -> t1 & t2 -> b2)
    ctx.beginPath();
    ctx.moveTo(t3.x + 0.6, t3.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t1.x - 0.6, t1.y);
    ctx.moveTo(t2.x, t2.y);
    ctx.lineTo(b2.x, b2.y - 0.6);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, active * 0.35), 0.32 + active * 0.44)
      : rgba([255, 255, 255], 0.82 + active * 0.16);
    ctx.lineWidth = 0.82;
    ctx.stroke();
    ctx.restore();
  }

  // ── Draw Razor-Fine Precision 3D Fiber-Optic Branching Beam ────────────────
  function bez3(p0, c1, c2, p3, t) {
    const u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [
      a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0],
      a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1],
      a * p0[2] + b * c1[2] + c * c2[2] + d * p3[2],
    ];
  }

  function draw3DBranchBeam(ctx, proj, parentCube, childCube, liftC, travelProg, holdAlpha, shimmerT, dark) {
    if (travelProg <= 0.002 && holdAlpha <= 0.002) return;

    const p0 = [parentCube.wx, parentCube.wy - DECK_TH, parentCube.wz];
    const p3 = [childCube.wx, childCube.wy + 0.018 + liftC + CUBE_R * 2, childCube.wz];
    const dy = p0[1] - p3[1];
    const c1 = [p0[0], p0[1] - dy * 0.48, p0[2]];
    const c2 = [p3[0], p3[1] + dy * 0.48, p3[2]];

    const colFrom = dark ? TIER_ACCENT[parentCube.tier].dark : TIER_ACCENT[parentCube.tier].light;
    const colTo = dark ? TIER_ACCENT[childCube.tier].dark : TIER_ACCENT[childCube.tier].light;

    const head = easeInOutCubic(clamp01(travelProg));
    const drawEnd = holdAlpha > 0.01 ? 1.0 : head;
    if (drawEnd <= 0.004) return;

    const N = 24;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const q = bez3(p0, c1, c2, p3, drawEnd * (i / N));
      pts.push(proj(q[0], q[1], q[2]));
    }
    const startPt = pts[0];
    const endPt = pts[pts.length - 1];
    const endCol = mixRgb(colFrom, colTo, drawEnd);

    const baseVis = Math.max(smoothstep(0.0, 0.16, travelProg) * 0.72, holdAlpha * 0.74);

    ctx.save();
    ctx.lineCap = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    // 1. Delicate airy optical glass bloom (clean & whisper-refined!)
    const haloG = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    haloG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.07 : 0.04)));
    haloG.addColorStop(0.18, rgba(colFrom, baseVis * (dark ? 0.24 : 0.11)));
    haloG.addColorStop(0.84, rgba(endCol,  baseVis * (dark ? 0.26 : 0.13)));
    haloG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.12 : 0.06)));
    ctx.strokeStyle = haloG;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 2. Razor-fine fiber-optic light filament
    const coreG = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    coreG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.38 : 0.32)));
    coreG.addColorStop(0.16, rgba(colFrom, baseVis * (dark ? 0.86 : 0.72)));
    coreG.addColorStop(0.86, rgba(endCol,  baseVis * (dark ? 0.90 : 0.78)));
    coreG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.56 : 0.48)));
    ctx.strokeStyle = coreG;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 3. Pinpoint specular photon pulse gliding smoothly downward
    const drawComet = (prog, strength) => {
      if (prog <= 0.01 || prog >= 0.995 || strength <= 0.01) return;
      const h = easeInOutCubic(prog);
      const t0 = Math.max(0, h - 0.40);
      const env = smoothstep(0.0, 0.10, prog) * smoothstep(1.0, 0.86, prog) * strength;
      const cPts = [];
      for (let i = 0; i <= 16; i++) {
        const q = bez3(p0, c1, c2, p3, lerp(t0, h, i / 16));
        cPts.push(proj(q[0], q[1], q[2]));
      }
      const cS = cPts[0], cE = cPts[cPts.length - 1];
      const cCol = mixRgb(colFrom, colTo, h);

      const cg = ctx.createLinearGradient(cS.x, cS.y, cE.x, cE.y);
      cg.addColorStop(0.0, rgba(cCol, 0));
      cg.addColorStop(0.60, rgba(mixRgb(cCol, [255, 255, 255], 0.55), env * 0.92));
      cg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cPts[0].x, cPts[0].y);
      for (let i = 1; i < cPts.length; i++) ctx.lineTo(cPts[i].x, cPts[i].y);
      ctx.stroke();

      const beadR = 3.8;
      const hiCol = mixRgb(cCol, [255, 255, 255], dark ? 0.55 : 0.42);
      const bg = ctx.createRadialGradient(cE.x, cE.y, 0, cE.x, cE.y, beadR);
      bg.addColorStop(0.00, `rgba(255,255,255,${(env * 0.96).toFixed(3)})`);
      bg.addColorStop(0.32, rgba(hiCol, env * (dark ? 0.72 : 0.48)));
      bg.addColorStop(0.68, rgba(cCol, env * (dark ? 0.24 : 0.14)));
      bg.addColorStop(1.00, rgba(cCol, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cE.x, cE.y, beadR, 0, PI2);
      ctx.fill();
    };

    if (travelProg > 0.01 && travelProg < 0.995) {
      drawComet(travelProg, 1.0);
    } else if (holdAlpha > 0.05 && shimmerT > 0 && shimmerT < 1) {
      drawComet(shimmerT, holdAlpha * 0.50);
    }

    ctx.restore();
  }

  // ── Mount Interactive 60 FPS DeepMind Layered Optical Glass Mark (#hero-mark) ──
  function mountCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return { stop() {} };

    let dpr = Math.min(3.0, window.devicePixelRatio || 2);
    function syncSize() {
      dpr = Math.min(3.0, window.devicePixelRatio || 2);
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
    }
    syncSize();

    const { base, mid, top, all, byId } = buildCubes();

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

    const CYCLE = 5.0;
    let waveCursor = 0;
    let lastCycleIdx = 0;
    let lastSwapCycle = -1;
    let timeOffset = 0;
    let simTime = 0;

    // Silky damped 3D hover parallax state
    let targetYawOff = 0, targetPitchOff = 0;
    let curYawOff = 0, curPitchOff = 0;

    canvas.style.cursor = "pointer";
    canvas.title = "Click for next delegation cascade";

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetYawOff = nx * 4.5;
      targetPitchOff = -ny * 2.2;
    };
    const onLeave = () => {
      targetYawOff = 0;
      targetPitchOff = 0;
    };
    const onClick = () => {
      waveCursor = (waveCursor + 1) % WAVE_SEQUENCE.length;
      const w = WAVE_SEQUENCE[waveCursor];
      const actIds = new Set(["T_0_0"]);
      w.seg1.forEach(([, to]) => actIds.add(to));
      w.seg2.forEach(([, to]) => actIds.add(to));
      swapInactive(simTime, actIds, 3);
      const cyc = Math.floor((simTime + timeOffset) / CYCLE);
      timeOffset = cyc * CYCLE - simTime + 0.05;
      lastCycleIdx = cyc;
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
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

      // Smooth damped pointer parallax + gentle Cinema4D orbital breath
      curYawOff += (targetYawOff - curYawOff) * 0.075;
      curPitchOff += (targetPitchOff - curPitchOff) * 0.075;
      const breathYaw = rm ? 0 : Math.sin(rawSec * 0.45) * 1.8;
      const breathPitch = rm ? 0 : Math.cos(rawSec * 0.34) * 0.8;
      const proj = makeCamera(BASE_YAW_DEG + breathYaw + curYawOff, BASE_PITCH_DEG + breathPitch + curPitchOff);

      const cycleIdx = Math.floor(tSec / CYCLE);
      const phaseT = tSec - cycleIdx * CYCLE;

      if (!rm && cycleIdx > lastCycleIdx) {
        lastCycleIdx = cycleIdx;
        waveCursor = (waveCursor + 1) % WAVE_SEQUENCE.length;
      }

      const wave = WAVE_SEQUENCE[waveCursor % WAVE_SEQUENCE.length];
      const activeMidIds = new Set(wave.seg1.map(([, to]) => to));
      const activeBaseIds = new Set(wave.seg2.map(([, to]) => to));
      const allActiveIds = new Set(["T_0_0", ...activeMidIds, ...activeBaseIds]);

      if (!rm && phaseT > 4.42 && lastSwapCycle !== cycleIdx) {
        lastSwapCycle = cycleIdx;
        swapInactive(rawSec, allActiveIds, 2);
      }

      // Strictly sequential top-down branching choreography
      const actApex  = smoothstep(0.04, 0.50, phaseT) * smoothstep(4.36, 3.68, phaseT);
      const ripApex  = clamp01((phaseT - 0.06) / 0.65);

      const seg1Hold = smoothstep(1.28, 1.44, phaseT) * smoothstep(4.26, 3.68, phaseT);
      const actMid   = smoothstep(1.30, 1.72, phaseT) * smoothstep(4.46, 3.80, phaseT);
      const ripMid   = clamp01((phaseT - 1.32) / 0.68);

      const seg2Hold = smoothstep(2.60, 2.76, phaseT) * smoothstep(4.42, 3.84, phaseT);
      const actBase  = smoothstep(2.64, 3.06, phaseT) * smoothstep(4.62, 3.94, phaseT);
      const ripBase  = clamp01((phaseT - 2.66) / 0.70);

      const shimmer1 = clamp01((phaseT - 2.90) / 0.72);
      const shimmer2 = clamp01((phaseT - 3.22) / 0.72);
      const focusDim = smoothstep(0.14, 0.62, phaseT) * smoothstep(4.48, 3.96, phaseT);

      const activeMap = new Map();
      const liftMap   = new Map();
      const pulseMap  = new Map();

      activeMap.set("T_0_0", actApex);
      pulseMap.set("T_0_0", ripApex);
      activeMidIds.forEach((id) => { activeMap.set(id, actMid); pulseMap.set(id, ripMid); });
      activeBaseIds.forEach((id) => { activeMap.set(id, actBase); pulseMap.set(id, ripBase); });

      for (const cube of all) {
        const act = activeMap.get(cube.id) || 0;
        const breathe = rm ? 0 : Math.sin(rawSec * 1.05 + cube.phase) * 0.022;
        liftMap.set(cube.id, easeOutCubic(act) * LIFT_MAX + breathe);
      }

      // Dynamic back-to-front sorting per deck under live camera angle
      const sortDepth = (arr) =>
        arr.slice().sort((a, b) => proj(b.wx, b.wy, b.wz).dep - proj(a.wx, a.wy, a.wz).dep);
      const baseSorted = sortDepth(base);
      const midSorted  = sortDepth(mid);

      const seg1Vis = Math.max(smoothstep(0.46, 0.70, phaseT) * smoothstep(4.26, 3.68, phaseT), seg1Hold);
      const seg2Vis = Math.max(smoothstep(1.76, 2.02, phaseT) * smoothstep(4.42, 3.84, phaseT), seg2Hold);
      const topPierces = seg1Vis > 0.01 ? [{
        wx: 0, wz: 0, alpha: seg1Vis,
        col: dark ? TIER_ACCENT[2].dark : TIER_ACCENT[2].light,
        sc: 1.0,
      }] : [];
      const midPierces = [];
      if (seg2Vis > 0.01) {
        activeMidIds.forEach((id) => {
          const mc = byId.get(id);
          midPierces.push({
            wx: mc.wx, wz: mc.wz, alpha: seg2Vis,
            col: dark ? TIER_ACCENT[1].dark : TIER_ACCENT[1].light,
            sc: 0.95,
          });
        });
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // ══ EXACT 8-PASS TRUE 3D PERSPECTIVE PAINTER'S ORDER ══
      drawGlassDeck(ctx, proj, DECK_SPECS[0], baseSorted, activeMap, liftMap, null, dark);
      for (const c of baseSorted) {
        drawGlassCube(ctx, proj, c, activeMap.get(c.id) || 0, liftMap.get(c.id) || 0, pulseMap.get(c.id) || 0, focusDim, rawSec, dark);
      }

      wave.seg2.forEach(([fromId, toId], i) => {
        const pC = byId.get(fromId), cC = byId.get(toId);
        const pProg = clamp01((phaseT - (1.78 + i * 0.025)) / 0.88);
        draw3DBranchBeam(ctx, proj, pC, cC, liftMap.get(toId) || 0, pProg, seg2Hold, shimmer2, dark);
      });

      drawGlassDeck(ctx, proj, DECK_SPECS[1], midSorted, activeMap, liftMap, midPierces, dark);
      for (const c of midSorted) {
        drawGlassCube(ctx, proj, c, activeMap.get(c.id) || 0, liftMap.get(c.id) || 0, pulseMap.get(c.id) || 0, focusDim, rawSec, dark);
      }

      wave.seg1.forEach(([fromId, toId], i) => {
        const pC = byId.get(fromId), cC = byId.get(toId);
        const pProg = clamp01((phaseT - (0.48 + i * 0.03)) / 0.86);
        draw3DBranchBeam(ctx, proj, pC, cC, liftMap.get(toId) || 0, pProg, seg1Hold, shimmer1, dark);
      });

      drawGlassDeck(ctx, proj, DECK_SPECS[2], top, activeMap, liftMap, topPierces, dark);
      drawGlassCube(ctx, proj, top[0], activeMap.get("T_0_0") || 0, liftMap.get("T_0_0") || 0, pulseMap.get("T_0_0") || 0, focusDim, rawSec, dark);

      ctx.restore();
    }

    if (rm) {
      renderFrame(3.05);
      return {
        stop() {
          canvas.removeEventListener("pointermove", onMove);
          canvas.removeEventListener("pointerleave", onLeave);
          canvas.removeEventListener("click", onClick);
        },
      };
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
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("click", onClick);
      },
    };
  }

  // ── Matching Refined 3-Tier Layered Glass-Deck & Cube Brand Mark (#brand-mark) ──
  function mountMiniSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 38 34");

    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    const drawDeck = (pts, fill, stroke) => {
      el("polygon", { points: pts, fill, stroke, "stroke-width": "0.65", "stroke-linejoin": "round" }, svg);
    };
    const drawFrontCube = (x, y, w, h, d, frontFill, rightFill, topFill, stroke) => {
      const g = el("g", {}, svg);
      el("polygon", { points: `${x + w},${y} ${x + w + d},${y - d * 0.55} ${x + w + d},${y + h - d * 0.55} ${x + w},${y + h}`, fill: rightFill }, g);
      el("polygon", { points: `${x},${y} ${x + d},${y - d * 0.55} ${x + w + d},${y - d * 0.55} ${x + w},${y}`, fill: topFill }, g);
      el("rect", { x, y, width: w, height: h, fill: frontFill }, g);
      el("polygon", {
        points: `${x},${y} ${x + d},${y - d * 0.55} ${x + w + d},${y - d * 0.55} ${x + w + d},${y + h - d * 0.55} ${x + w},${y + h} ${x},${y + h}`,
        fill: "none", stroke, "stroke-width": "0.65", "stroke-linejoin": "round",
      }, g);
    };

    drawDeck("3,27.5 14,23.5 35,26.8 24,31.2", "rgba(52,168,83,0.10)", "rgba(44,150,85,0.40)");
    drawFrontCube(8.2,  22.6, 5.2, 5.0, 2.3, "#f1fbf5", "#5ec484", "#ffffff", "rgba(36,134,65,0.55)");
    drawFrontCube(21.4, 24.0, 5.2, 5.0, 2.3, "#f1fbf5", "#5ec484", "#ffffff", "rgba(36,134,65,0.55)");

    drawDeck("7,18.2 16,15.0 31.5,17.4 22.5,20.8", "rgba(234,67,53,0.10)", "rgba(220,74,58,0.40)");
    drawFrontCube(11.4, 13.4, 5.0, 4.8, 2.2, "#fef4f2", "#ee7b6e", "#ffffff", "rgba(196,48,37,0.55)");
    drawFrontCube(20.6, 14.4, 5.0, 4.8, 2.2, "#fef4f2", "#ee7b6e", "#ffffff", "rgba(196,48,37,0.55)");

    drawDeck("13.2,9.2 18.8,7.2 26.2,8.4 20.6,10.5", "rgba(66,133,244,0.12)", "rgba(59,118,232,0.45)");
    drawFrontCube(16.0, 4.0, 5.4, 5.2, 2.4, "#f2f7ff", "#6da4fb", "#ffffff", "rgba(40,96,204,0.58)");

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
