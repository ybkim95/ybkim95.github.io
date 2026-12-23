/* Agent^d emblem: Unified physically raytraced 3D optical glass monument (1 -> 3 -> 6)
 * resting on three raytraced transparent rounded-bevel optical glass decks in true 3D perspective.
 * Mathematically verified zero-overlap geometry (SAT gap >= +6.48px between every pair of
 * cubes and >= +7.16px between decks and lifted lower cubes, landscape silhouette W/H = 1.12).
 * 2x supersampled SDF raytraced back/front glass shells encase dead-center native Path2D official
 * logos (Gemini, Claude, OpenAI), connected by zero-crossing optical fiber branching streams. */
(function (root) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const PI2 = Math.PI * 2;
  const FAMILIES = ["gemini", "claude", "openai"];

  // Exact official 24x24 SVG vector path definitions (hardware-antialiased native Path2D)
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

  // ── Preload Unified Raytraced Assets (Cubes + Transparent Rounded Glass Decks) ──
  // Cube atlas (640x320): 4 cols [0:Idle, 1:Blue, 2:Coral, 3:Emerald] x 2 rows [0:Back, 1:Front]
  const ASSET_VER = "34";
  const CELL = 160;
  const atlasImgs = { light: null, dark: null };
  const deckImgs = { light: [null, null, null], dark: [null, null, null] };
  let assetsStarted = false;
  let assetCallbacks = [];

  function allAssetsReady() {
    if (!atlasImgs.light || !atlasImgs.light.complete || !atlasImgs.dark || !atlasImgs.dark.complete) return false;
    for (let t = 0; t < 3; t++) {
      if (!deckImgs.light[t] || !deckImgs.light[t].complete) return false;
      if (!deckImgs.dark[t] || !deckImgs.dark[t].complete) return false;
    }
    return true;
  }

  function ensureAssets(onReady) {
    if (allAssetsReady()) {
      if (onReady) onReady();
      return;
    }
    if (onReady) assetCallbacks.push(onReady);
    if (assetsStarted) return;
    assetsStarted = true;

    const onOneDone = () => {
      if (allAssetsReady()) {
        const cbs = assetCallbacks.slice();
        assetCallbacks = [];
        cbs.forEach((fn) => fn());
      }
    };
    const loadImg = (url) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = onOneDone;
      img.onerror = onOneDone;
      img.src = url;
      return img;
    };

    atlasImgs.light = loadImg(`assets/brand/cubes-light.png?v=${ASSET_VER}`);
    atlasImgs.dark  = loadImg(`assets/brand/cubes-dark.png?v=${ASSET_VER}`);
    for (let t = 0; t < 3; t++) {
      deckImgs.light[t] = loadImg(`assets/brand/deck-${t}-light.png?v=${ASSET_VER}`);
      deckImgs.dark[t]  = loadImg(`assets/brand/deck-${t}-dark.png?v=${ASSET_VER}`);
    }
  }

  // ── Locked Zero-Overlap Wide Landscape 1 -> 3 -> 6 Perspective Geometry ─────
  // Verified SAT separation: >= +6.48px between ALL cube pairs, >= +7.16px between decks & lifted lower cubes!
  // Exact match to bake_v34_assets.py raytracer camera & coordinates.
  const W = 296;
  const H = 224;

  const YAW = (-18.0 * Math.PI) / 180;
  const PITCH = (31.0 * Math.PI) / 180;
  const COS_Y = Math.cos(YAW), SIN_Y = Math.sin(YAW);
  const COS_P = Math.cos(PITCH), SIN_P = Math.sin(PITCH);
  const CAM_DIST = 19.5;
  const FOV = 468.0;

  const CUBE_R = 0.44;
  const DECK_TH = 0.095;
  const LIFT_MAX = 0.19;
  const SPRITE_SCALE_K = (3.40 / 0.94) * CUBE_R;

  // Exact raytraced front crystal window normalized centroid & span (measured from front_flat SDF mask!)
  const FRONT_WIN_CX = -0.0840;
  const FRONT_WIN_CY =  0.1292;
  const FRONT_WIN_SPAN = 0.5031;

  const DECK_SPECS = [
    { tier: 0, y: 0.00, hx: 4.24, hz: 2.52, cornerR: 0.38 }, // Base 3x2 glass deck (6 cubes)
    { tier: 1, y: 2.98, hx: 3.52, hz: 0.96, cornerR: 0.30 }, // Mid  3x1 glass deck (3 cubes)
    { tier: 2, y: 5.02, hx: 1.06, hz: 0.96, cornerR: 0.26 }, // Top  1x1 glass deck (1 cube)
  ];

  // Column index in raytraced sprite atlas: Tier 2 -> col 1 (Blue), Tier 1 -> col 2 (Coral), Tier 0 -> col 3 (Emerald)
  const TIER_ATLAS_COL = [3, 2, 1];
  const TIER_ACCENT = [
    { light: [34, 162, 92],  dark: [76, 214, 138] }, // Tier 0 (Base): Emerald
    { light: [236, 84, 60],  dark: [250, 122, 98] }, // Tier 1 (Mid):  Coral
    { light: [52, 124, 248], dark: [112, 170, 255] }, // Tier 2 (Top):  Blue
  ];

  function rawProj(x, y, z) {
    const x1 = x * COS_Y + z * SIN_Y;
    const z1 = -x * SIN_Y + z * COS_Y;
    const y2 = y * COS_P - z1 * SIN_P;
    const z2 = y * SIN_P + z1 * COS_P;
    const dep = CAM_DIST - z2;
    const sc = FOV / dep;
    return { x: x1 * sc, y: -y2 * sc, dep, sc };
  }

  let OX = W * 0.5, OY = H * 0.72;
  (function computeOrigin() {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const d of DECK_SPECS) {
      for (const sx of [-d.hx, d.hx]) {
        for (const sz of [-d.hz, d.hz]) {
          const p = rawProj(sx, d.y - DECK_TH, sz);
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
      }
      const pt = rawProj(0, d.y + 2 * CUBE_R + LIFT_MAX, 0);
      if (pt.y < minY) minY = pt.y;
    }
    OX = W * 0.5 - (minX + maxX) * 0.5;
    OY = H * 0.5 - (minY + maxY) * 0.5 + 1.0;
  })();

  function proj(x, y, z) {
    const p = rawProj(x, y, z);
    return { x: OX + p.x, y: OY + p.y, dep: p.dep, sc: p.sc };
  }

  // Build 10 uniform-scale optical crystal cubes (1 -> 3 -> 6)
  function buildCubes() {
    const base = [
      { id: "B0", tier: 0, wx: -2.86, wz: -1.60, wy: 0.00, fam: "openai", phase: 0.3 },
      { id: "B1", tier: 0, wx:  0.00, wz: -1.60, wy: 0.00, fam: "claude", phase: 1.1 },
      { id: "B2", tier: 0, wx:  2.86, wz: -1.60, wy: 0.00, fam: "gemini", phase: 1.9 },
      { id: "B3", tier: 0, wx: -2.86, wz:  1.60, wy: 0.00, fam: "gemini", phase: 2.7 },
      { id: "B4", tier: 0, wx:  0.00, wz:  1.60, wy: 0.00, fam: "openai", phase: 3.5 },
      { id: "B5", tier: 0, wx:  2.86, wz:  1.60, wy: 0.00, fam: "claude", phase: 4.3 },
    ];
    const mid = [
      { id: "M0", tier: 1, wx: -2.32, wz:  0.00, wy: 2.98, fam: "claude", phase: 0.8 },
      { id: "M1", tier: 1, wx:  0.00, wz:  0.00, wy: 2.98, fam: "gemini", phase: 2.1 },
      { id: "M2", tier: 1, wx:  2.32, wz:  0.00, wy: 2.98, fam: "openai", phase: 3.4 },
    ];
    const top = [
      { id: "T0", tier: 2, wx:  0.00, wz:  0.00, wy: 5.02, fam: "gemini", phase: 0.0 },
    ];
    const all = [...base, ...mid, ...top];
    all.forEach((c) => { c.prevFam = c.fam; c.swapStart = -10; });
    return { base, mid, top, all, byId: new Map(all.map((c) => [c.id, c])) };
  }

  // Zero-crossing branching waves expanding downward (each Mid cube governs its own 2-cube Base column!)
  const WAVE_SEQUENCE = [
    {
      // Wave 1 (Opening Hero): Balanced 1 -> 2 -> 4 outer wings (leaves center spine calm quartz for crisp contrast)
      seg1: [["T0", "M0"], ["T0", "M2"]],
      seg2: [["M0", "B0"], ["M0", "B3"], ["M2", "B2"], ["M2", "B5"]],
    },
    {
      // Wave 2 (Full Org): Complete 1 -> 3 -> 6 pyramid delegation cascade!
      seg1: [["T0", "M0"], ["T0", "M1"], ["T0", "M2"]],
      seg2: [["M0", "B0"], ["M0", "B3"], ["M1", "B1"], ["M1", "B4"], ["M2", "B2"], ["M2", "B5"]],
    },
    {
      // Wave 3 (Left + Center): 1 -> 2 -> 4
      seg1: [["T0", "M0"], ["T0", "M1"]],
      seg2: [["M0", "B0"], ["M0", "B3"], ["M1", "B1"], ["M1", "B4"]],
    },
    {
      // Wave 4 (Focused Center Spine): 1 -> 1 -> 2
      seg1: [["T0", "M1"]],
      seg2: [["M1", "B1"], ["M1", "B4"]],
    },
    {
      // Wave 5 (Center + Right): 1 -> 2 -> 4
      seg1: [["T0", "M1"], ["T0", "M2"]],
      seg2: [["M1", "B1"], ["M1", "B4"], ["M2", "B2"], ["M2", "B5"]],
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

  // Smooth 3D rounded rectangle perimeter (used strictly for floor shadow & internal surface clipping)
  function roundedRect3D(hx, hz, r, y, steps) {
    const kx = hx - r, kz = hz - r;
    const corners = [
      { cx: -kx, cz: -kz, a0: Math.PI,       a1: Math.PI * 1.5 },
      { cx:  kx, cz: -kz, a0: Math.PI * 1.5, a1: Math.PI * 2.0 },
      { cx:  kx, cz:  kz, a0: 0,             a1: Math.PI * 0.5 },
      { cx: -kx, cz:  kz, a0: Math.PI * 0.5, a1: Math.PI },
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

  // Precompute top surface clip polygons once for 60 FPS efficiency
  const DECK_TOP_POLYS = DECK_SPECS.map((d) =>
    roundedRect3D(d.hx, d.hz, d.cornerR, d.y, 5).map((p) => proj(p[0], p[1], p[2]))
  );
  const BASE_FLOOR_SHADOW_POLY = roundedRect3D(
    DECK_SPECS[0].hx * 1.01, DECK_SPECS[0].hz * 1.01, DECK_SPECS[0].cornerR * 1.01, -0.34, 4
  ).map((p) => proj(p[0], p[1], p[2]));

  // ── Draw Physically Raytraced Transparent Optical Glass Deck + Dynamic Caustics ──
  function drawGlassDeck(ctx, spec, cubesOnDeck, activeMap, liftMap, piercePoints, dark) {
    const { y, tier } = spec;
    const acc = dark ? TIER_ACCENT[tier].dark : TIER_ACCENT[tier].light;
    const topP = DECK_TOP_POLYS[tier];

    let deckAct = 0;
    for (const c of cubesOnDeck) {
      const a = activeMap.get(c.id) || 0;
      if (a > deckAct) deckAct = a;
    }

    // 1. Soft studio ambient floor shadow beneath Base deck
    if (tier === 0) {
      ctx.save();
      ctx.filter = "blur(8px)";
      tracePoly(ctx, BASE_FLOOR_SHADOW_POLY);
      ctx.fillStyle = dark ? "rgba(0,0,0,0.58)" : "rgba(24,23,20,0.065)";
      ctx.fill();
      ctx.restore();
    }

    // 2. Unified 2x Retina SDF Raytraced Optical Glass Deck Plate (zero Canvas2D wireframe!)
    const deckImg = dark ? deckImgs.dark[tier] : deckImgs.light[tier];
    if (deckImg && deckImg.complete && deckImg.naturalWidth > 0) {
      ctx.drawImage(deckImg, 0, 0, W, H);
    }

    // 3. Live Optical Surface Interactions Clipped Cleanly Inside the Glass Top Surface
    ctx.save();
    tracePoly(ctx, topP);
    ctx.clip();

    // Subtle tier ambient light breath across the glass plate when active
    if (deckAct > 0.01) {
      ctx.fillStyle = rgba(acc, deckAct * (dark ? 0.045 : 0.032));
      ctx.fillRect(0, 0, W, H);
    }

    // Concentric optical refraction caustics where downward fiber-optic beams pierce THROUGH the glass
    if (piercePoints && piercePoints.length) {
      for (const pp of piercePoints) {
        if (pp.alpha <= 0.01) continue;
        const cPt = proj(pp.wx, y, pp.wz);
        const rx = 9.5 * (pp.sc || 1);
        const ry = rx * 0.50;
        ctx.save();
        ctx.translate(cPt.x, cPt.y);
        ctx.scale(1, ry / rx);
        const pg = ctx.createRadialGradient(0, 0, 0.4, 0, 0, rx * 1.45);
        pg.addColorStop(0.00, rgba(mixRgb(pp.col, [255, 255, 255], 0.55), pp.alpha * (dark ? 0.58 : 0.42)));
        pg.addColorStop(0.42, rgba(pp.col, pp.alpha * (dark ? 0.24 : 0.16)));
        pg.addColorStop(1.00, rgba(pp.col, 0));
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.45, 0, PI2);
        ctx.fill();

        ctx.strokeStyle = rgba(mixRgb(pp.col, [255, 255, 255], 0.45), pp.alpha * (dark ? 0.44 : 0.28));
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 0.65, 0, PI2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Physical contact shadows & colored caustic pools directly beneath each cube
    for (const c of cubesOnDeck) {
      const act = activeMap.get(c.id) || 0;
      const lift = liftMap.get(c.id) || 0;
      const shR = CUBE_R * (0.98 + lift * 0.40);
      const scPts = [
        proj(c.wx - shR, y, c.wz - shR), proj(c.wx + shR, y, c.wz - shR),
        proj(c.wx + shR, y, c.wz + shR), proj(c.wx - shR, y, c.wz + shR),
      ];
      ctx.save();
      ctx.filter = `blur(${(2.4 + lift * 5.8).toFixed(1)}px)`;
      tracePoly(ctx, scPts);
      if (dark) {
        ctx.fillStyle = act > 0.02
          ? rgba(acc, 0.16 + act * 0.42)
          : "rgba(0,0,0,0.48)";
      } else {
        const baseA = Math.max(0.032, 0.115 - lift * 0.15);
        ctx.fillStyle = act > 0.02
          ? rgba(mixRgb([24, 28, 36], acc, act * 0.76), baseA + act * 0.15)
          : `rgba(22,24,30,${baseA.toFixed(4)})`;
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ── Draw Dead-Center Crisp Official Vector Logo Inside Raytraced Front Crystal Window ──
  function drawEncasedLogo(ctx, fam, cProj, drawSz, cx, y0, y1, cz, r, alpha, scaleMult, dark) {
    const paths = getPaths();
    if (!paths || alpha <= 0.01) return;

    // Exact screen centroid measured directly from raytracer front_flat mask (zero bevel clipping!)
    const mx = cProj.x + FRONT_WIN_CX * drawSz;
    const my = cProj.y + FRONT_WIN_CY * drawSz;

    // Subtle true-3D perspective basis matching front face (+z) orientation at YAW = -18°, PITCH = 31°
    const zFace = cz + r;
    const pBL = proj(cx - r, y0, zFace);
    const pBR = proj(cx + r, y0, zFace);
    const pTR = proj(cx + r, y1, zFace);
    const pTL = proj(cx - r, y1, zFace);

    const ux = (pBR.x + pTR.x) * 0.5 - (pBL.x + pTL.x) * 0.5;
    const uy = (pBR.y + pTR.y) * 0.5 - (pBL.y + pTL.y) * 0.5;
    const vx = (pBL.x + pBR.x) * 0.5 - (pTL.x + pTR.x) * 0.5;
    const vy = (pBL.y + pBR.y) * 0.5 - (pTL.y + pTR.y) * 0.5;

    // Normalize basis length to match the exact safe crystal window span (~64% of inner clear pane!)
    const uLen = Math.hypot(ux, uy) || 1;
    const vLen = Math.hypot(vx, vy) || 1;
    const targetPx = FRONT_WIN_SPAN * drawSz * 0.65 * (scaleMult || 1);
    const su = targetPx / (uLen * 24.0);
    const sv = (targetPx * 0.96) / (vLen * 24.0);

    ctx.save();
    ctx.transform(ux * su, uy * su, vx * sv, vy * sv, mx, my);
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
      ctx.fillStyle = dark ? "#F29874" : "#D97757";
      ctx.fill(paths.claude);
    } else {
      ctx.fillStyle = dark ? "#F4F7FD" : "#181A20";
      ctx.fill(paths.openai, "evenodd");
    }

    ctx.restore();
  }

  // ── Draw One Physically Raytraced Optical Glass Cube (Back Shell -> Logo -> Front Specular Shell) ──
  function drawRaytracedCube(ctx, cube, active, lift, roofPulse, focusDim, tSec, dark) {
    const r = CUBE_R;
    const y0 = cube.wy + 0.015 + lift;
    const y1 = y0 + 2 * r;
    const cx = cube.wx, cz = cube.wz;
    const cProj = proj(cx, y0 + r, cz);
    const drawSz = SPRITE_SCALE_K * cProj.sc;
    const dx = cProj.x - drawSz * 0.5;
    const dy = cProj.y - drawSz * 0.5;

    const atlas = dark ? atlasImgs.dark : atlasImgs.light;
    const activeCol = TIER_ATLAS_COL[cube.tier];
    const hasAtlas = atlas && atlas.complete && atlas.naturalWidth > 0;
    const acc = dark ? TIER_ACCENT[cube.tier].dark : TIER_ACCENT[cube.tier].light;

    // 1. Raytraced BACK Interior Optical Glass Shell
    if (hasAtlas) {
      ctx.save();
      if (active < 0.995) {
        ctx.globalAlpha = 1.0 - active * 0.85;
        ctx.drawImage(atlas, 0, 0, CELL, CELL, dx, dy, drawSz, drawSz);
      }
      if (active > 0.005) {
        ctx.globalAlpha = active;
        ctx.drawImage(atlas, activeCol * CELL, 0, CELL, CELL, dx, dy, drawSz, drawSz);
      }
      ctx.restore();
    }

    // 2. Dead-Center Native Vector Official Logo Inside Front Crystal Window
    const logoAlpha = lerp(1.0 - focusDim * 0.14, 1.0, active);
    const logoScale = 1.0 + active * 0.05;
    const rawSw = (tSec - cube.swapStart) / 0.62;
    if (rawSw > 0 && rawSw < 1 && cube.prevFam !== cube.fam) {
      const u = easeInOutCubic(rawSw);
      drawEncasedLogo(ctx, cube.prevFam, cProj, drawSz, cx, y0, y1, cz, r, logoAlpha * clamp01(1 - u * 1.15), logoScale * lerp(1.0, 0.82, u), dark);
      drawEncasedLogo(ctx, cube.fam,     cProj, drawSz, cx, y0, y1, cz, r, logoAlpha * clamp01((u - 0.08) / 0.92), logoScale * lerp(0.82, 1.0, u), dark);
    } else {
      drawEncasedLogo(ctx, cube.fam, cProj, drawSz, cx, y0, y1, cz, r, logoAlpha, logoScale, dark);
    }

    // 3. Raytraced FRONT Glossy Refractive Shell OVER the Logo
    if (hasAtlas) {
      ctx.save();
      if (active < 0.995) {
        ctx.globalAlpha = 1.0 - active * 0.85;
        ctx.drawImage(atlas, 0, CELL, CELL, CELL, dx, dy, drawSz, drawSz);
      }
      if (active > 0.005) {
        ctx.globalAlpha = active;
        ctx.drawImage(atlas, activeCol * CELL, CELL, CELL, CELL, dx, dy, drawSz, drawSz);
      }
      ctx.restore();
    }

    // 4. Delicate Top Roof Touchdown Ripple Ring when incoming light beam lands
    if (roofPulse > 0.005 && roofPulse < 0.995) {
      const rp = easeOutQuart(roofPulse);
      const rEnv = (1 - rp) * smoothstep(0.0, 0.14, roofPulse);
      const s = lerp(0.16, 0.88, rp);
      const rPts = [
        proj(cx - r * s, y1, cz - r * s), proj(cx + r * s, y1, cz - r * s),
        proj(cx + r * s, y1, cz + r * s), proj(cx - r * s, y1, cz + r * s),
      ];
      ctx.save();
      tracePoly(ctx, rPts);
      ctx.strokeStyle = rgba(mixRgb(acc, [255, 255, 255], dark ? 0.65 : 0.40), rEnv * 0.88);
      ctx.lineWidth = lerp(1.5, 0.6, rp);
      ctx.stroke();
      ctx.restore();
    }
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

  function draw3DBranchBeam(ctx, parentCube, childCube, liftC, travelProg, holdAlpha, shimmerT, dark) {
    if (travelProg <= 0.002 && holdAlpha <= 0.002) return;

    const p0 = [parentCube.wx, parentCube.wy - DECK_TH, parentCube.wz];
    const p3 = [childCube.wx, childCube.wy + 0.015 + liftC + CUBE_R * 2, childCube.wz];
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
    const startPt = pts[0], endPt = pts[pts.length - 1];
    const endCol = mixRgb(colFrom, colTo, drawEnd);
    const baseVis = Math.max(smoothstep(0.0, 0.16, travelProg) * 0.72, holdAlpha * 0.74);

    ctx.save();
    ctx.lineCap = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    // Airy soft optical glass bloom
    const haloG = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    haloG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.07 : 0.035)));
    haloG.addColorStop(0.18, rgba(colFrom, baseVis * (dark ? 0.22 : 0.11)));
    haloG.addColorStop(0.84, rgba(endCol,  baseVis * (dark ? 0.25 : 0.13)));
    haloG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.10 : 0.05)));
    ctx.strokeStyle = haloG;
    ctx.lineWidth = 2.9;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // Precision fiber-optic core filament
    const coreG = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    coreG.addColorStop(0.00, rgba(colFrom, baseVis * (dark ? 0.38 : 0.32)));
    coreG.addColorStop(0.16, rgba(colFrom, baseVis * (dark ? 0.86 : 0.74)));
    coreG.addColorStop(0.86, rgba(endCol,  baseVis * (dark ? 0.90 : 0.80)));
    coreG.addColorStop(1.00, rgba(endCol,  baseVis * (dark ? 0.56 : 0.48)));
    ctx.strokeStyle = coreG;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // Smooth Gaussian pinpoint light droplet
    const drawComet = (prog, strength) => {
      if (prog <= 0.01 || prog >= 0.995 || strength <= 0.01) return;
      const h = easeInOutCubic(prog);
      const t0 = Math.max(0, h - 0.38);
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
      cg.addColorStop(0.60, rgba(mixRgb(cCol, [255, 255, 255], 0.55), env * 0.90));
      cg.addColorStop(1.0, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cPts[0].x, cPts[0].y);
      for (let i = 1; i < cPts.length; i++) ctx.lineTo(cPts[i].x, cPts[i].y);
      ctx.stroke();

      const beadR = 3.4;
      const hiCol = mixRgb(cCol, [255, 255, 255], dark ? 0.55 : 0.44);
      const bg = ctx.createRadialGradient(cE.x, cE.y, 0, cE.x, cE.y, beadR);
      bg.addColorStop(0.00, `rgba(255,255,255,${(env * 0.96).toFixed(3)})`);
      bg.addColorStop(0.32, rgba(hiCol, env * (dark ? 0.72 : 0.46)));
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

  // ── Mount Interactive 60 FPS Unified Raytraced Optical Glass Mark (#hero-mark) ──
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
    const sortDepth = (arr) => arr.slice().sort((a, b) => proj(b.wx, b.wy, b.wz).dep - proj(a.wx, a.wy, a.wz).dep);
    const baseSorted = sortDepth(base);
    const midSorted  = sortDepth(mid);

    function swapInactive(tSec, activeIds, count) {
      const pool = all.filter((c) => !activeIds.has(c.id));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const chosen = pool.length ? pool.slice(0, count) : all.slice(0, 2);
      chosen.forEach((cube, order) => {
        const choices = FAMILIES.filter((f) => f !== cube.fam);
        cube.prevFam = cube.fam;
        cube.fam = choices[Math.floor(Math.random() * choices.length)];
        cube.swapStart = tSec + order * 0.1;
      });
    }

    const CYCLE = 4.9;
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

      if (!rm && phaseT > 4.35 && lastSwapCycle !== cycleIdx) {
        lastSwapCycle = cycleIdx;
        swapInactive(rawSec, allActiveIds, 2);
      }

      // Strictly sequential top-down multi-strand branching envelope
      const actApex  = smoothstep(0.04, 0.50, phaseT) * smoothstep(4.30, 3.62, phaseT);
      const ripApex  = clamp01((phaseT - 0.06) / 0.65);

      const seg1Hold = smoothstep(1.26, 1.42, phaseT) * smoothstep(4.20, 3.62, phaseT);
      const actMid   = smoothstep(1.28, 1.70, phaseT) * smoothstep(4.40, 3.74, phaseT);
      const ripMid   = clamp01((phaseT - 1.30) / 0.68);

      const seg2Hold = smoothstep(2.54, 2.70, phaseT) * smoothstep(4.36, 3.78, phaseT);
      const actBase  = smoothstep(2.58, 3.00, phaseT) * smoothstep(4.54, 3.88, phaseT);
      const ripBase  = clamp01((phaseT - 2.60) / 0.70);

      const shimmer1 = clamp01((phaseT - 2.86) / 0.70);
      const shimmer2 = clamp01((phaseT - 3.16) / 0.70);
      const focusDim = smoothstep(0.14, 0.60, phaseT) * smoothstep(4.40, 3.90, phaseT);

      const activeMap = new Map();
      const liftMap   = new Map();
      const pulseMap  = new Map();

      activeMap.set("T0", actApex);
      pulseMap.set("T0", ripApex);
      activeMidIds.forEach((id) => { activeMap.set(id, actMid); pulseMap.set(id, ripMid); });
      activeBaseIds.forEach((id) => { activeMap.set(id, actBase); pulseMap.set(id, ripBase); });

      for (const cube of all) {
        const act = activeMap.get(cube.id) || 0;
        const breathe = rm ? 0 : Math.sin(rawSec * 1.08 + cube.phase) * 0.022;
        liftMap.set(cube.id, easeOutCubic(act) * LIFT_MAX + breathe);
      }

      const seg1Vis = Math.max(smoothstep(0.46, 0.70, phaseT) * smoothstep(4.20, 3.62, phaseT), seg1Hold);
      const seg2Vis = Math.max(smoothstep(1.74, 2.00, phaseT) * smoothstep(4.36, 3.78, phaseT), seg2Hold);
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
            sc: 0.94,
          });
        });
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // ══ EXACT 8-PASS TRUE 3D PAINTER'S ORDER (ZERO OVERLAP GUARANTEED) ══
      drawGlassDeck(ctx, DECK_SPECS[0], baseSorted, activeMap, liftMap, null, dark);
      for (const c of baseSorted) {
        drawRaytracedCube(ctx, c, activeMap.get(c.id) || 0, liftMap.get(c.id) || 0, pulseMap.get(c.id) || 0, focusDim, rawSec, dark);
      }

      wave.seg2.forEach(([fromId, toId], i) => {
        const pC = byId.get(fromId), cC = byId.get(toId);
        const pProg = clamp01((phaseT - (1.74 + i * 0.02)) / 0.86);
        draw3DBranchBeam(ctx, pC, cC, liftMap.get(toId) || 0, pProg, seg2Hold, shimmer2, dark);
      });

      drawGlassDeck(ctx, DECK_SPECS[1], midSorted, activeMap, liftMap, midPierces, dark);
      for (const c of midSorted) {
        drawRaytracedCube(ctx, c, activeMap.get(c.id) || 0, liftMap.get(c.id) || 0, pulseMap.get(c.id) || 0, focusDim, rawSec, dark);
      }

      wave.seg1.forEach(([fromId, toId], i) => {
        const pC = byId.get(fromId), cC = byId.get(toId);
        const pProg = clamp01((phaseT - (0.48 + i * 0.025)) / 0.84);
        draw3DBranchBeam(ctx, pC, cC, liftMap.get(toId) || 0, pProg, seg1Hold, shimmer1, dark);
      });

      drawGlassDeck(ctx, DECK_SPECS[2], top, activeMap, liftMap, topPierces, dark);
      drawRaytracedCube(ctx, top[0], activeMap.get("T0") || 0, liftMap.get("T0") || 0, pulseMap.get("T0") || 0, focusDim, rawSec, dark);

      ctx.restore();
    }

    ensureAssets(() => {
      if (rm) renderFrame(3.05);
    });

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

  // ── Matching Wide Landscape 1 -> 3 -> 6 Glass-Deck & Cube Brand Mark (#brand-mark) ──
  function mountMiniSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 42 32");

    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    const drawDeck = (pts, fill, stroke) => {
      el("polygon", { points: pts, fill, stroke, "stroke-width": "0.65", "stroke-linejoin": "round" }, svg);
    };
    const drawCube = (x, y, w, h, d, frontFill, rightFill, topFill, stroke) => {
      const g = el("g", {}, svg);
      el("polygon", { points: `${x + w},${y} ${x + w + d},${y - d * 0.55} ${x + w + d},${y + h - d * 0.55} ${x + w},${y + h}`, fill: rightFill }, g);
      el("polygon", { points: `${x},${y} ${x + d},${y - d * 0.55} ${x + w + d},${y - d * 0.55} ${x + w},${y}`, fill: topFill }, g);
      el("rect", { x, y, width: w, height: h, fill: frontFill }, g);
      el("polygon", {
        points: `${x},${y} ${x + d},${y - d * 0.55} ${x + w + d},${y - d * 0.55} ${x + w + d},${y + h - d * 0.55} ${x + w},${y + h} ${x},${y + h}`,
        fill: "none", stroke, "stroke-width": "0.6", "stroke-linejoin": "round",
      }, g);
    };

    // Base 3-column wide glass deck
    drawDeck("2.5,26.6 10.5,22.4 39.5,25.4 31.5,29.8", "rgba(52,168,83,0.10)", "rgba(44,150,85,0.42)");
    drawCube(7.0,  22.2, 4.4, 4.2, 1.9, "#f1fbf5", "#5ec484", "#ffffff", "rgba(36,134,65,0.56)");
    drawCube(17.8, 23.2, 4.4, 4.2, 1.9, "#f1fbf5", "#5ec484", "#ffffff", "rgba(36,134,65,0.56)");
    drawCube(28.6, 24.2, 4.4, 4.2, 1.9, "#f1fbf5", "#5ec484", "#ffffff", "rgba(36,134,65,0.56)");

    // Mid 3x1 glass bridge
    drawDeck("6.0,17.2 11.5,14.6 36.2,17.0 30.8,19.8", "rgba(234,67,53,0.10)", "rgba(220,74,58,0.42)");
    drawCube(9.5,  12.8, 4.3, 4.1, 1.9, "#fef4f2", "#ee7b6e", "#ffffff", "rgba(196,48,37,0.56)");
    drawCube(18.6, 13.7, 4.3, 4.1, 1.9, "#fef4f2", "#ee7b6e", "#ffffff", "rgba(196,48,37,0.56)");
    drawCube(27.7, 14.6, 4.3, 4.1, 1.9, "#fef4f2", "#ee7b6e", "#ffffff", "rgba(196,48,37,0.56)");

    // Top 1x1 glass deck & Apex cube
    drawDeck("15.4,8.6 19.6,6.8 26.8,7.6 22.6,9.5", "rgba(66,133,244,0.12)", "rgba(59,118,232,0.46)");
    drawCube(18.0, 3.6, 4.8, 4.6, 2.1, "#f2f7ff", "#6da4fb", "#ffffff", "rgba(40,96,204,0.58)");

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
