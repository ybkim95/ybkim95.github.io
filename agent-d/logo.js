/* Agent^d emblem: Google DeepMind-inspired true 3D perspective layered glass architecture.
 * Three stepped translucent frosted-glass decks (1x1 Top -> 2x2 Mid -> 3x3 Base) rendered through
 * a genuine 3D perspective camera (3/4 architectural angle) holding 14 uniform-scale optical crystal
 * cubes with crisp, un-squashed official vector logos (Gemini, Claude, OpenAI) aligned flush to each
 * cube's front glass window. Branching 3D optical light streams (1 -> 2 -> 4 / 1 -> 1 -> 3) refract
 * cleanly down through the glass decks with glowing surface caustics and zero line/logo overlap. */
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

  // ── True 3D Perspective Camera & Layered Glass Architecture Constants ──────
  const W = 430;
  const H = 348;

  // Refined Cinema4D / DeepMind 3/4 architectural telephoto perspective camera!
  // Front cube faces are nearly 1:1 square (0.99 aspect ratio -> zero logo squashing!)
  // while right walls, top roofs, and converging glass decks read unmistakably 3D!
  const YAW = (-28.5 * Math.PI) / 180;
  const PITCH = (26.5 * Math.PI) / 180;
  const COS_Y = Math.cos(YAW), SIN_Y = Math.sin(YAW);
  const COS_P = Math.cos(PITCH), SIN_P = Math.sin(PITCH);
  const CAM_DIST = 16.0;
  const FOV = 570.0;

  // All 14 cubes have IDENTICAL physical 3D world size (natural perspective handles depth!)
  const CUBE_R = 0.425;     // cube edge = 0.85 world units (~30..38px tall!)
  const DECK_TH = 0.105;    // crisp physical optical glass slab thickness
  const LIFT_MAX = 0.32;    // smooth 3D vertical levitation above the glass deck

  // Three stepped square frosted-glass platforms (harmonious ~18px inter-tier floating gaps!)
  const DECK_SPECS = [
    { tier: 0, y: 0.00, half: 2.74, gridStep: 1.74 }, // Base 3x3 glass deck
    { tier: 1, y: 3.16, half: 1.76, gridStep: 0.96 }, // Mid  2x2 glass deck
    { tier: 2, y: 5.20, half: 0.92, gridStep: 0.00 }, // Top  1x1 glass deck
  ];

  // Refined Google / DeepMind crystal accents (edge refraction, caustics, optical streams)
  const TIER_ACCENT = [
    { light: [38, 156, 86],  dark: [78, 206, 130] }, // Tier 0 (Base): Google Green
    { light: [232, 82, 58],  dark: [248, 120, 98] }, // Tier 1 (Mid):  Google Coral-Red
    { light: [56, 126, 246], dark: [110, 168, 255] }, // Tier 2 (Top):  Google Blue
  ];

  // Auto-compute exact centering origin (OX, OY) once from the 3D scene bounds
  function rawProject(x, y, z) {
    const x1 = x * COS_Y + z * SIN_Y;
    const z1 = -x * SIN_Y + z * COS_Y;
    const y2 = y * COS_P - z1 * SIN_P;
    const z2 = y * SIN_P + z1 * COS_P;
    const dep = CAM_DIST - z2;
    const sc = FOV / dep;
    return { x: x1 * sc, y: -y2 * sc, dep, sc };
  }

  let OX = W * 0.5;
  let OY = H * 0.72;
  (function computeOrigin() {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const d of DECK_SPECS) {
      for (const sx of [-d.half, d.half]) {
        for (const sz of [-d.half, d.half]) {
          const p = rawProject(sx, d.y - DECK_TH, sz);
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
      }
      const pTop = rawProject(0, d.y + CUBE_R * 2 + LIFT_MAX, 0);
      if (pTop.y < minY) minY = pTop.y;
    }
    OX = W * 0.5 - (minX + maxX) * 0.5;
    OY = H * 0.5 - (minY + maxY) * 0.5 + 3;
  })();

  function proj(x, y, z) {
    const p = rawProject(x, y, z);
    return { x: OX + p.x, y: OY + p.y, dep: p.dep, sc: p.sc };
  }

  // Build all 14 uniform physical 3D cubes on the 3 glass decks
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
          tier: 0,
          gx, gz,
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
          tier: 1,
          gx, gz,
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
        tier: 2,
        gx: 0, gz: 0,
        wx: 0, wz: 0,
        wy: DECK_SPECS[2].y,
        fam: "gemini", prevFam: "gemini", swapStart: -10,
        phase: 0.0,
      },
    ];

    const all = [...base, ...mid, ...top];
    return { base, mid, top, all, byId: new Map(all.map((c) => [c.id, c])) };
  }

  // Curated spatially pure 3D branching cascades (expanding downward: 1 -> 2 -> 4 and 1 -> 1 -> 3!)
  // Every Mid cube exclusively oversees its own quadrant directly below it in 3D space (zero crossings!)
  const WAVE_SEQUENCE = [
    {
      // Opening Hero (1 -> 2 -> 4): Top Gemini -> Mid Front-Left (Claude) + Mid Back-Right (OpenAI) -> 4 Base cubes!
      seg1: [["T_0_0", "M_-1_1"], ["T_0_0", "M_1_-1"]],
      seg2: [
        ["M_-1_1", "B_-1_0"], ["M_-1_1", "B_-1_1"],
        ["M_1_-1", "B_1_-1"], ["M_1_-1", "B_1_0"],
      ],
    },
    {
      // Focused Right-Front Fan-Out (1 -> 1 -> 3): 1 strand splits simultaneously into 3 Base cubes!
      seg1: [["T_0_0", "M_1_1"]],
      seg2: [["M_1_1", "B_0_1"], ["M_1_1", "B_1_0"], ["M_1_1", "B_1_1"]],
    },
    {
      // Diagonal Cross-Quad (1 -> 2 -> 4): Back-Left + Front-Right -> 4 Base cubes!
      seg1: [["T_0_0", "M_-1_-1"], ["T_0_0", "M_1_1"]],
      seg2: [
        ["M_-1_-1", "B_-1_-1"], ["M_-1_-1", "B_0_-1"],
        ["M_1_1",   "B_0_1"],   ["M_1_1",   "B_1_1"],
      ],
    },
    {
      // Focused Left-Front Fan-Out (1 -> 1 -> 3): 1 strand splits simultaneously into 3 Base cubes!
      seg1: [["T_0_0", "M_-1_1"]],
      seg2: [["M_-1_1", "B_-1_0"], ["M_-1_1", "B_-1_1"], ["M_-1_1", "B_0_1"]],
    },
    {
      // Front Twin Fan-Out (1 -> 2 -> 4): Front-Left + Front-Right -> 4 outer/front Base cubes!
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

  // Trace subtly rounded 3D projected polygon (machined optical glass edges!)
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
      const r = Math.min(radius, d1 * 0.34, d2 * 0.34);
      const ax = curr.x + (v1x / d1) * r, ay = curr.y + (v1y / d1) * r;
      const bx = curr.x + (v2x / d2) * r, by = curr.y + (v2y / d2) * r;
      if (i === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
      ctx.quadraticCurveTo(curr.x, curr.y, bx, by);
    }
    ctx.closePath();
  }

  // ── Draw One Google DeepMind Translucent 3D Frosted-Glass Architectural Deck ──
  function drawGlassDeck(ctx, spec, cubesOnDeck, activeMap, liftMap, piercePoints, dark) {
    const h = spec.half;
    const y = spec.y;
    const acc = dark ? TIER_ACCENT[spec.tier].dark : TIER_ACCENT[spec.tier].light;

    // 4 top corners & 4 bottom corners in true 3D perspective:
    // 0: back-left (-h,-h), 1: back-right (+h,-h), 2: front-right (+h,+h), 3: front-left (-h,+h)
    const tC = [
      proj(-h, y, -h), proj( h, y, -h),
      proj( h, y,  h), proj(-h, y,  h),
    ];
    const bC = [
      proj(-h, y - DECK_TH, -h), proj( h, y - DECK_TH, -h),
      proj( h, y - DECK_TH,  h), proj(-h, y - DECK_TH,  h),
    ];

    // Check max activation on this deck so the glass deck subtly responds to activity!
    let deckAct = 0;
    for (const c of cubesOnDeck) {
      const a = activeMap.get(c.id) || 0;
      if (a > deckAct) deckAct = a;
    }

    // 1. Soft studio ambient shadow beneath the Base glass deck (grounds the entire 3D sculpture!)
    if (spec.tier === 0) {
      ctx.save();
      ctx.filter = "blur(11px)";
      const shC = [
        proj(-h * 1.03, y - 0.34, -h * 1.03), proj( h * 1.03, y - 0.34, -h * 1.03),
        proj( h * 1.03, y - 0.34,  h * 1.03), proj(-h * 1.03, y - 0.34,  h * 1.03),
      ];
      tracePoly(ctx, shC);
      ctx.fillStyle = dark ? "rgba(0,0,0,0.62)" : "rgba(24,23,20,0.095)";
      ctx.fill();
      ctx.restore();
    }

    // 2. Physical 3D Beveled Front-Left (3->2) & Front-Right (1->2) Glass Thickness Edges!
    // Front edge (z = +h: t3 -> t2 -> b2 -> b3) — sunlit optical glass edge
    ctx.save();
    tracePoly(ctx, [tC[3], tC[2], bC[2], bC[3]]);
    const edgeFrontG = ctx.createLinearGradient(tC[3].x, tC[3].y, tC[2].x, tC[2].y);
    if (dark) {
      edgeFrontG.addColorStop(0, rgba(mixRgb([170, 185, 215], acc, 0.25 + deckAct * 0.55), 0.22 + deckAct * 0.24));
      edgeFrontG.addColorStop(1, rgba(mixRgb([120, 136, 168], acc, 0.25 + deckAct * 0.55), 0.16 + deckAct * 0.22));
    } else {
      edgeFrontG.addColorStop(0, rgba(mixRgb([205, 206, 202], acc, 0.16 + deckAct * 0.52), 0.72));
      edgeFrontG.addColorStop(1, rgba(mixRgb([178, 180, 176], acc, 0.18 + deckAct * 0.55), 0.80));
    }
    ctx.fillStyle = edgeFrontG;
    ctx.fill();

    // Right edge (x = +h: t2 -> t1 -> b1 -> b2) — cool shaded optical glass edge
    tracePoly(ctx, [tC[2], tC[1], bC[1], bC[2]]);
    ctx.fillStyle = dark
      ? rgba(mixRgb([70, 82, 108], acc, 0.20 + deckAct * 0.50), 0.24 + deckAct * 0.20)
      : rgba(mixRgb([154, 156, 154], acc, 0.14 + deckAct * 0.48), 0.76);
    ctx.fill();

    // 3. Translucent Frosted Optical Glass Top Surface
    tracePoly(ctx, tC);
    const surfG = ctx.createLinearGradient(tC[0].x, tC[0].y, tC[2].x, tC[2].y);
    if (dark) {
      surfG.addColorStop(0.0, rgba(mixRgb([62, 66, 78], acc, 0.08 + deckAct * 0.18), 0.28 + deckAct * 0.08));
      surfG.addColorStop(0.55, rgba(mixRgb([38, 41, 50], acc, 0.06 + deckAct * 0.14), 0.22 + deckAct * 0.06));
      surfG.addColorStop(1.0, rgba(mixRgb([26, 28, 36], acc, 0.08 + deckAct * 0.18), 0.30 + deckAct * 0.08));
    } else {
      surfG.addColorStop(0.0, rgba(mixRgb([255, 255, 255], acc, deckAct * 0.05), 0.78));
      surfG.addColorStop(0.55, rgba(mixRgb([247, 246, 242], acc, 0.015 + deckAct * 0.05), 0.64));
      surfG.addColorStop(1.0, rgba(mixRgb([238, 237, 233], acc, 0.03 + deckAct * 0.08), 0.74));
    }
    ctx.fillStyle = surfG;
    ctx.fill();

    // 4. Subtle DeepMind Architectural Etched Micro-Grid inside the Glass Deck (grounds 3D perspective!)
    ctx.save();
    tracePoly(ctx, tC);
    ctx.clip();
    const divs = spec.tier === 0 ? 3 : spec.tier === 1 ? 2 : 1;
    if (divs > 1) {
      ctx.strokeStyle = dark
        ? `rgba(255,255,255,${(0.065 + deckAct * 0.035).toFixed(3)})`
        : `rgba(28,30,36,${(0.055 + deckAct * 0.03).toFixed(3)})`;
      ctx.lineWidth = 0.75;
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

    // 5. Diagonal studio glass reflection band across the deck surface
    const reflG = ctx.createLinearGradient(tC[3].x, tC[0].y, tC[1].x, tC[2].y);
    reflG.addColorStop(0.0, "rgba(255,255,255,0)");
    reflG.addColorStop(0.38, dark ? "rgba(255,255,255,0.045)" : "rgba(255,255,255,0.34)");
    reflG.addColorStop(0.54, "rgba(255,255,255,0)");
    ctx.fillStyle = reflG;
    ctx.fillRect(0, 0, W, H);

    // 6. Luminous Optical Refraction Caustic Rings where downward beams pierce THROUGH this glass deck!
    if (piercePoints && piercePoints.length) {
      for (const pp of piercePoints) {
        if (pp.alpha <= 0.01) continue;
        const cPt = proj(pp.wx, y, pp.wz);
        const rx = 12.5 * (pp.sc || 1);
        const ry = rx * 0.48;
        const pg = ctx.createRadialGradient(cPt.x, cPt.y, 0.5, cPt.x, cPt.y, rx * 1.45);
        pg.addColorStop(0.0, rgba(mixRgb(pp.col, [255, 255, 255], 0.45), pp.alpha * (dark ? 0.65 : 0.48)));
        pg.addColorStop(0.45, rgba(pp.col, pp.alpha * (dark ? 0.30 : 0.22)));
        pg.addColorStop(1.0, rgba(pp.col, 0));
        ctx.save();
        ctx.translate(cPt.x, cPt.y);
        ctx.scale(1, ry / rx);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.45, 0, PI2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 7. Physical Contact Shadows & Colored Caustic Pools Directly Beneath Every Cube on This Deck!
    for (const c of cubesOnDeck) {
      const act = activeMap.get(c.id) || 0;
      const lift = liftMap.get(c.id) || 0;
      const shR = CUBE_R * (1.06 + lift * 0.32);
      const scPts = [
        proj(c.wx - shR, y, c.wz - shR), proj(c.wx + shR, y, c.wz - shR),
        proj(c.wx + shR, y, c.wz + shR), proj(c.wx - shR, y, c.wz + shR),
      ];
      ctx.save();
      ctx.filter = `blur(${(2.6 + lift * 6.5).toFixed(1)}px)`;
      tracePoly(ctx, scPts);
      if (dark) {
        ctx.fillStyle = act > 0.02
          ? rgba(acc, 0.16 + act * 0.38)
          : "rgba(0,0,0,0.52)";
      } else {
        const baseA = Math.max(0.045, 0.155 - lift * 0.16);
        ctx.fillStyle = act > 0.02
          ? rgba(mixRgb([24, 26, 32], acc, act * 0.72), baseA + act * 0.16)
          : `rgba(22,24,28,${baseA.toFixed(4)})`;
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore(); // end top-face clip

    // 8. Precision-Machined Outer Optical Glass Deck Border & Crisp Front Specular Lip
    tracePoly(ctx, tC);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.18 + deckAct * 0.50), 0.18 + deckAct * 0.28)
      : rgba(mixRgb([38, 42, 52], acc, 0.14 + deckAct * 0.45), 0.16 + deckAct * 0.24);
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Specular white catchlight along the sunlit front-top glass rim (t3 -> t2 -> t1)
    ctx.beginPath();
    ctx.moveTo(tC[3].x, tC[3].y);
    ctx.lineTo(tC[2].x, tC[2].y);
    ctx.lineTo(tC[1].x, tC[1].y);
    ctx.strokeStyle = dark
      ? `rgba(255,255,255,${(0.24 + deckAct * 0.26).toFixed(3)})`
      : `rgba(255,255,255,${(0.82 + deckAct * 0.16).toFixed(3)})`;
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.restore();
  }

  // ── Draw Crisp Official Vector Logo Aligned Flush to Cube's 3D Front Crystal Face ──
  // Because the 3/4 camera views the front face almost head-on (aspect 0.99:1!),
  // aligning the logo to the front face basis gives TRUE 3D orientation with ZERO vertical squashing!
  function drawCubeFrontLogo(ctx, fam, b3, b2, t2, t3, alpha, scaleMult, dark) {
    const paths = getPaths();
    if (!paths || alpha <= 0.01) return;

    // Exact center & tangent vectors of the cube's front glass window
    const cx = (b3.x + b2.x + t2.x + t3.x) * 0.25;
    const cy = (b3.y + b2.y + t2.y + t3.y) * 0.25;
    const ux = ((b2.x + t2.x) * 0.5 - (b3.x + t3.x) * 0.5); // full face width vector
    const uy = ((b2.y + t2.y) * 0.5 - (b3.y + t3.y) * 0.5);
    const vx = ((b3.x + b2.x) * 0.5 - (t3.x + t2.x) * 0.5); // full face height vector (downward)
    const vy = ((b3.y + b2.y) * 0.5 - (t3.y + t2.y) * 0.5);

    // Fill 64% of the front crystal window cleanly with generous optical margin on all 4 sides
    const k = (0.64 * (scaleMult || 1)) / 24.0;

    ctx.save();
    ctx.transform(ux * k, uy * k, vx * k, vy * k, cx, cy);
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
      ctx.fillStyle = dark ? "#EF926E" : "#D97757";
      ctx.fill(paths.claude);
    } else {
      ctx.fillStyle = dark ? "#F3F6FC" : "#181A20";
      ctx.fill(paths.openai, "evenodd");
    }

    ctx.restore();
  }

  // ── Draw One True 3D Perspective Translucent Optical Crystal Cube ──────────
  function drawPerspectiveCube(ctx, cube, active, lift, roofPulse, focusDim, tSec, dark) {
    const acc = dark ? TIER_ACCENT[cube.tier].dark : TIER_ACCENT[cube.tier].light;
    const r = CUBE_R;
    const y0 = cube.wy + 0.02 + lift;
    const y1 = y0 + 2 * r;
    const cx = cube.wx, cz = cube.wz;

    // Exact 8 perspective-projected 3D corners of this physical cube:
    // 0: back-left (-,-), 1: back-right (+,-), 2: front-right (+,+), 3: front-left (-,+)
    const b0 = proj(cx - r, y0, cz - r), b1 = proj(cx + r, y0, cz - r);
    const b2 = proj(cx + r, y0, cz + r), b3 = proj(cx - r, y0, cz + r);
    const t0 = proj(cx - r, y1, cz - r), t1 = proj(cx + r, y1, cz - r);
    const t2 = proj(cx + r, y1, cz + r), t3 = proj(cx - r, y1, cz + r);

    // Outer 6-vertex silhouette of the 3D perspective cube (with YAW < 0: front=+z, right=+x, top=+y)
    const outerSil = [t0, t1, b1, b2, b3, t3];

    ctx.save();

    // 1. Subtle interior back-chamber & floor plane (drawn BEHIND suspended logo for real glass depth!)
    tracePoly(ctx, outerSil);
    const bodyG = ctx.createLinearGradient(t3.x, t0.y, b2.x, b2.y);
    if (dark) {
      bodyG.addColorStop(0, rgba(mixRgb([38, 40, 46], acc, 0.05 + active * 0.16), 0.86));
      bodyG.addColorStop(1, rgba(mixRgb([18, 20, 25], acc, 0.06 + active * 0.18), 0.92));
    } else {
      bodyG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, active * 0.05), 0.86));
      bodyG.addColorStop(1, rgba(mixRgb([242, 240, 235], acc, 0.02 + active * 0.10), 0.90));
    }
    ctx.fillStyle = bodyG;
    ctx.fill();

    // Interior translucent base floor (b0 -> b1 -> b2 -> b3)
    tracePoly(ctx, [b0, b1, b2, b3]);
    ctx.fillStyle = rgba(acc, dark ? (0.08 + active * 0.34) : (0.05 + active * 0.24));
    ctx.fill();

    // Whisper interior rear cube edges (b0 -> t0, b0 -> b1, b0 -> b3)
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, 0.25 + active * 0.55), 0.11 + active * 0.14)
      : rgba(mixRgb([42, 46, 56], acc, 0.18 + active * 0.55), 0.08 + active * 0.12);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y); ctx.lineTo(t0.x, t0.y);
    ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y);
    ctx.moveTo(b0.x, b0.y); ctx.lineTo(b3.x, b3.y);
    ctx.stroke();

    // 2. Front Translucent Crystal Window Base (clean optical clarity behind logo!)
    tracePoly(ctx, [b3, b2, t2, t3]);
    const frontBaseG = ctx.createLinearGradient(t3.x, t3.y, b2.x, b2.y);
    if (dark) {
      frontBaseG.addColorStop(0, rgba(mixRgb([34, 36, 44], acc, 0.04 + active * 0.16), 0.72));
      frontBaseG.addColorStop(1, rgba(mixRgb([18, 20, 26], acc, 0.05 + active * 0.20), 0.80));
    } else {
      frontBaseG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, active * 0.045), 0.88));
      frontBaseG.addColorStop(1, rgba(mixRgb([246, 245, 241], acc, 0.015 + active * 0.095), 0.86));
    }
    ctx.fillStyle = frontBaseG;
    ctx.fill();

    // 3. Crisp Official Vector Logo Aligned Flush Inside the Front Crystal Window!
    // ZERO line crossing over the logo, ZERO squashing (0.99:1 true aspect!)
    const logoAlpha = lerp(1.0 - focusDim * 0.22, 1.0, active);
    const logoScale = 1.0 + active * 0.055;
    const rawSw = (tSec - cube.swapStart) / 0.62;
    if (rawSw > 0 && rawSw < 1 && cube.prevFam !== cube.fam) {
      const u = easeInOutCubic(rawSw);
      drawCubeFrontLogo(ctx, cube.prevFam, b3, b2, t2, t3, logoAlpha * clamp01(1 - u * 1.15), logoScale * lerp(1.0, 0.82, u), dark);
      drawCubeFrontLogo(ctx, cube.fam,     b3, b2, t2, t3, logoAlpha * clamp01((u - 0.08) / 0.92), logoScale * lerp(0.82, 1.0, u), dark);
    } else {
      drawCubeFrontLogo(ctx, cube.fam, b3, b2, t2, t3, logoAlpha, logoScale, dark);
    }

    // 4. Delicate Front Glass Anti-Reflective Diagonal Sheen (drawn over front crystal window!)
    ctx.save();
    tracePoly(ctx, [b3, b2, t2, t3]);
    ctx.clip();
    const fSheen = ctx.createLinearGradient(t3.x, t3.y, b2.x, b2.y);
    fSheen.addColorStop(0.00, dark ? `rgba(255,255,255,${(0.11 + active * 0.08).toFixed(3)})` : `rgba(255,255,255,${(0.36 + active * 0.14).toFixed(3)})`);
    fSheen.addColorStop(0.42, "rgba(255,255,255,0)");
    fSheen.addColorStop(1.00, rgba(acc, dark ? (active * 0.16) : (active * 0.10)));
    ctx.fillStyle = fSheen;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 5. Cool Shaded Right Crystal Side Wall (b2 -> b1 -> t1 -> t2) — unmistakable Cinema4D 3D volume!
    tracePoly(ctx, [b2, b1, t1, t2]);
    const rightG = ctx.createLinearGradient(t2.x, t2.y, b1.x, b1.y);
    if (dark) {
      rightG.addColorStop(0, rgba(mixRgb([38, 42, 54], acc, 0.16 + active * 0.72), 0.78));
      rightG.addColorStop(1, rgba(mixRgb([18, 20, 28], acc, 0.18 + active * 0.76), 0.88));
    } else {
      rightG.addColorStop(0, rgba(mixRgb([214, 214, 210], acc, 0.12 + active * 0.78), 0.88));
      rightG.addColorStop(1, rgba(mixRgb([188, 188, 184], acc, 0.16 + active * 0.84), 0.92));
    }
    ctx.fillStyle = rightG;
    ctx.fill();

    // 6. Bright Studio-Lit Top Crystal Roof (t0 -> t1 -> t2 -> t3)
    tracePoly(ctx, [t0, t1, t2, t3]);
    const topG = ctx.createLinearGradient(t0.x, t0.y, t2.x, t2.y);
    if (dark) {
      topG.addColorStop(0, rgba(mixRgb([76, 80, 92], acc, 0.14 + active * 0.62), 0.76));
      topG.addColorStop(1, rgba(mixRgb([48, 52, 64], acc, 0.12 + active * 0.56), 0.72));
    } else {
      topG.addColorStop(0, rgba(mixRgb([255, 255, 255], acc, 0.05 + active * 0.24), 0.94));
      topG.addColorStop(1, rgba(mixRgb([244, 243, 239], acc, 0.06 + active * 0.34), 0.90));
    }
    ctx.fillStyle = topG;
    ctx.fill();

    // 7. Top Roof Optical Touchdown Pulse (blooms right on the cube's roof when beam lands!)
    if (roofPulse > 0.005 && roofPulse < 0.995) {
      const rp = easeOutQuart(roofPulse);
      const rEnv = (1 - rp) * smoothstep(0.0, 0.14, roofPulse);
      const s = lerp(0.18, 1.0, rp);
      const rPts = [
        proj(cx - r * s, y1, cz - r * s), proj(cx + r * s, y1, cz - r * s),
        proj(cx + r * s, y1, cz + r * s), proj(cx - r * s, y1, cz + r * s),
      ];
      tracePoly(ctx, rPts);
      ctx.strokeStyle = rgba(mixRgb(acc, [255, 255, 255], dark ? 0.55 : 0.35), rEnv * 0.95);
      ctx.lineWidth = lerp(2.2, 0.75, rp);
      ctx.stroke();
    }

    // 8. Precision-Machined 3D Cube Edge Bevels & Specular Rim Catchlights!
    // Outer silhouette stroke
    tracePoly(ctx, outerSil);
    ctx.strokeStyle = active > 0.02
      ? rgba(mixRgb(acc, [255, 255, 255], dark ? 0.26 : 0.05), lerp(0.24, dark ? 0.96 : 0.88, active))
      : (dark ? "rgba(255,255,255,0.19)" : "rgba(32,34,42,0.17)");
    ctx.lineWidth = lerp(0.85, 1.35, active);
    ctx.stroke();

    // Inner front Y-bevel edges (t3 -> t2, t1 -> t2, b2 -> t2) — completely off the logo!
    ctx.beginPath();
    ctx.moveTo(t3.x, t3.y); ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.moveTo(t2.x, t2.y); ctx.lineTo(b2.x, b2.y);
    ctx.strokeStyle = dark
      ? rgba(mixRgb([255, 255, 255], acc, active * 0.45), 0.30 + active * 0.45)
      : rgba(mixRgb([255, 255, 255], acc, active * 0.18), 0.76 + active * 0.20);
    ctx.lineWidth = 0.95;
    ctx.stroke();

    ctx.restore();
  }

  // ── Draw True 3D Cubic Bézier Branching Light Beam (Parent Deck Underside -> Child Cube Roof!) ──
  function bez3(p0, c1, c2, p3, t) {
    const u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [
      a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0],
      a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1],
      a * p0[2] + b * c1[2] + c * c2[2] + d * p3[2],
    ];
  }

  function draw3DBranchBeam(ctx, parentCube, childCube, liftP, liftC, travelProg, holdAlpha, shimmerT, dark) {
    if (travelProg <= 0.002 && holdAlpha <= 0.002) return;

    // Exact 3D coordinates:
    // Start cleanly at the underside of Parent's glass deck directly under Parent Cube;
    // Land cleanly on the exact 3D top roof center of Child Cube (NEVER crossing front face!)
    const p0 = [parentCube.wx, parentCube.wy - DECK_TH, parentCube.wz];
    const p3 = [childCube.wx, childCube.wy + 0.02 + liftC + CUBE_R * 2, childCube.wz];
    const dy = p0[1] - p3[1];
    const c1 = [p0[0], p0[1] - dy * 0.48, p0[2]];
    const c2 = [p3[0], p3[1] + dy * 0.48, p3[2]];

    const colFrom = dark ? TIER_ACCENT[parentCube.tier].dark : TIER_ACCENT[parentCube.tier].light;
    const colTo = dark ? TIER_ACCENT[childCube.tier].dark : TIER_ACCENT[childCube.tier].light;

    const head = easeInOutCubic(clamp01(travelProg));
    const drawEnd = holdAlpha > 0.01 ? 1.0 : head;
    if (drawEnd <= 0.004) return;

    const N = 26;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const q = bez3(p0, c1, c2, p3, drawEnd * (i / N));
      pts.push(proj(q[0], q[1], q[2]));
    }
    const startPt = pts[0];
    const endPt = pts[pts.length - 1];
    const endCol = mixRgb(colFrom, colTo, drawEnd);

    const baseVis = Math.max(smoothstep(0.0, 0.16, travelProg) * 0.74, holdAlpha * 0.78);

    ctx.save();
    ctx.lineCap = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    // 1. Airy soft DeepMind optical light ribbon
    const haloG = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    haloG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.10 : 0.06)));
    haloG.addColorStop(0.18, rgba(colFrom, baseVis * (dark ? 0.28 : 0.16)));
    haloG.addColorStop(0.84, rgba(endCol,  baseVis * (dark ? 0.32 : 0.18)));
    haloG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.16 : 0.09)));
    ctx.strokeStyle = haloG;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 2. Razor-clean precision glass fiber filament
    const coreG = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    coreG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.44 : 0.36)));
    coreG.addColorStop(0.16, rgba(colFrom, baseVis * (dark ? 0.88 : 0.78)));
    coreG.addColorStop(0.86, rgba(endCol,  baseVis * (dark ? 0.92 : 0.84)));
    coreG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.62 : 0.56)));
    ctx.strokeStyle = coreG;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 3. Traveling specular light comet + crisp photon bead
    const drawComet = (prog, strength) => {
      if (prog <= 0.01 || prog >= 0.995 || strength <= 0.01) return;
      const h = easeInOutCubic(prog);
      const t0 = Math.max(0, h - 0.42);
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
      cg.addColorStop(0.60, rgba(mixRgb(cCol, [255, 255, 255], 0.52), env * 0.94));
      cg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.moveTo(cPts[0].x, cPts[0].y);
      for (let i = 1; i < cPts.length; i++) ctx.lineTo(cPts[i].x, cPts[i].y);
      ctx.stroke();

      const beadR = 6.2;
      const bg = ctx.createRadialGradient(cE.x, cE.y, 0, cE.x, cE.y, beadR);
      bg.addColorStop(0.00, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      bg.addColorStop(0.32, rgba(cCol, env * (dark ? 0.88 : 0.74)));
      bg.addColorStop(1.00, rgba(cCol, 0));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cE.x, cE.y, beadR, 0, PI2);
      ctx.fill();
    };

    if (travelProg > 0.01 && travelProg < 0.995) {
      drawComet(travelProg, 1.0);
    } else if (holdAlpha > 0.05 && shimmerT > 0 && shimmerT < 1) {
      drawComet(shimmerT, holdAlpha * 0.52);
    }

    ctx.restore();
  }

  // ── Mount Interactive 60 FPS DeepMind 3D Layered Glass Architecture (#hero-mark) ──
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

    const { base, mid, top, all, byId } = buildCubes();

    // Sort cubes within each deck strictly back-to-front by true 3D camera depth!
    const sortBackToFront = (arr) =>
      arr.slice().sort((a, b) => proj(b.wx, b.wy, b.wz).dep - proj(a.wx, a.wy, a.wz).dep);
    const baseSorted = sortBackToFront(base);
    const midSorted  = sortBackToFront(mid);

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

    canvas.style.cursor = "pointer";
    canvas.title = "Click for next delegation cascade";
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
      const allActiveIds = new Set(["T_0_0", ...activeMidIds, ...activeBaseIds]);

      if (!rm && phaseT > 4.42 && lastSwapCycle !== cycleIdx) {
        lastSwapCycle = cycleIdx;
        swapInactive(rawSec, allActiveIds, 2);
      }

      // ── Strictly Sequential Top-Down Multi-Strand Branching Choreography ──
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
        const breathe = rm ? 0 : Math.sin(rawSec * 1.1 + cube.phase) * 0.025;
        liftMap.set(cube.id, easeOutCubic(act) * LIFT_MAX + breathe);
      }

      // Compute glowing glass-refraction rings where active beams pierce down through the Top & Mid glass decks!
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
      // Pass 0: Base 3x3 Frosted Glass Deck + studio ground shadow + cube contact shadows
      drawGlassDeck(ctx, DECK_SPECS[0], baseSorted, activeMap, liftMap, null, dark);

      // Pass 1: Base 3x3 3D Optical Crystal Cubes (sorted strictly back-to-front by camera depth!)
      for (const c of baseSorted) {
        drawPerspectiveCube(ctx, c, activeMap.get(c.id) || 0, liftMap.get(c.id) || 0, pulseMap.get(c.id) || 0, focusDim, rawSec, dark);
      }

      // Pass 2: Segment 2 Branching 3D Beams (piercing from underneath Mid Deck -> Base Cube roofs!)
      wave.seg2.forEach(([fromId, toId], i) => {
        const pC = byId.get(fromId), cC = byId.get(toId);
        const pProg = clamp01((phaseT - (1.78 + i * 0.025)) / 0.88);
        draw3DBranchBeam(ctx, pC, cC, liftMap.get(fromId) || 0, liftMap.get(toId) || 0, pProg, seg2Hold, shimmer2, dark);
      });

      // Pass 3: Mid 2x2 Frosted Glass Deck + glowing beam-pierce caustics + cube contact shadows
      drawGlassDeck(ctx, DECK_SPECS[1], midSorted, activeMap, liftMap, midPierces, dark);

      // Pass 4: Mid 2x2 3D Optical Crystal Cubes (sorted strictly back-to-front by camera depth!)
      for (const c of midSorted) {
        drawPerspectiveCube(ctx, c, activeMap.get(c.id) || 0, liftMap.get(c.id) || 0, pulseMap.get(c.id) || 0, focusDim, rawSec, dark);
      }

      // Pass 5: Segment 1 Branching 3D Beams (piercing from underneath Top Deck -> Mid Cube roofs!)
      wave.seg1.forEach(([fromId, toId], i) => {
        const pC = byId.get(fromId), cC = byId.get(toId);
        const pProg = clamp01((phaseT - (0.48 + i * 0.03)) / 0.86);
        draw3DBranchBeam(ctx, pC, cC, liftMap.get(fromId) || 0, liftMap.get(toId) || 0, pProg, seg1Hold, shimmer1, dark);
      });

      // Pass 6: Top 1x1 Frosted Glass Deck + beam-pierce caustic + cube contact shadow
      drawGlassDeck(ctx, DECK_SPECS[2], top, activeMap, liftMap, topPierces, dark);

      // Pass 7: Top 1x1 Apex 3D Optical Crystal Cube
      drawPerspectiveCube(ctx, top[0], activeMap.get("T_0_0") || 0, liftMap.get("T_0_0") || 0, pulseMap.get("T_0_0") || 0, focusDim, rawSec, dark);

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

  // ── Matching 3D Perspective Layered Glass-Deck & Cube Brand Mark (#brand-mark) ──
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
      el("polygon", { points: pts, fill, stroke, "stroke-width": "0.75", "stroke-linejoin": "round" }, svg);
    };
    const drawFrontCube = (x, y, w, h, d, frontFill, rightFill, topFill, stroke) => {
      const g = el("g", {}, svg);
      // Right side wall
      el("polygon", { points: `${x + w},${y} ${x + w + d},${y - d * 0.55} ${x + w + d},${y + h - d * 0.55} ${x + w},${y + h}`, fill: rightFill }, g);
      // Top roof
      el("polygon", { points: `${x},${y} ${x + d},${y - d * 0.55} ${x + w + d},${y - d * 0.55} ${x + w},${y}`, fill: topFill }, g);
      // Front face
      el("rect", { x, y, width: w, height: h, fill: frontFill }, g);
      // Outer silhouette
      el("polygon", {
        points: `${x},${y} ${x + d},${y - d * 0.55} ${x + w + d},${y - d * 0.55} ${x + w + d},${y + h - d * 0.55} ${x + w},${y + h} ${x},${y + h}`,
        fill: "none", stroke, "stroke-width": "0.7", "stroke-linejoin": "round",
      }, g);
    };

    // Base frosted glass deck + 2 Emerald cubes
    drawDeck("3,27.5 14,23.5 35,26.8 24,31.2", "rgba(52,168,83,0.12)", "rgba(44,150,85,0.45)");
    drawFrontCube(8.2,  22.6, 5.2, 5.0, 2.3, "#eaf8ef", "#2e9c56", "#ffffff", "#248641");
    drawFrontCube(21.4, 24.0, 5.2, 5.0, 2.3, "#eaf8ef", "#2e9c56", "#ffffff", "#248641");

    // Mid frosted glass deck + 2 Coral cubes
    drawDeck("7,18.2 16,15.0 31.5,17.4 22.5,20.8", "rgba(234,67,53,0.12)", "rgba(220,74,58,0.45)");
    drawFrontCube(11.4, 13.4, 5.0, 4.8, 2.2, "#fef0ee", "#d94335", "#ffffff", "#c43025");
    drawFrontCube(20.6, 14.4, 5.0, 4.8, 2.2, "#fef0ee", "#d94335", "#ffffff", "#c43025");

    // Top frosted glass deck + 1 Blue Apex cube
    drawDeck("13.2,9.2 18.8,7.2 26.2,8.4 20.6,10.5", "rgba(66,133,244,0.14)", "rgba(59,118,232,0.52)");
    drawFrontCube(16.0, 4.0, 5.4, 5.2, 2.4, "#ecf3ff", "#3474e6", "#ffffff", "#2860cc");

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
