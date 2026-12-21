/* Agent^d emblem: 4-tier 3D isometric pyramid (1 -> 4 -> 9 -> 16 = 30 uniform crystal orbs)
 * in translucent Google glass tints (Blue -> Red -> Yellow -> Green).
 * Each crystal orb independently houses Gemini, OpenAI, or Claude marks that asynchronously
 * morph over time, linked across tiers by restrained, futuristic photonic-electric threads. */
(function (root) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const PI2 = Math.PI * 2;
  const FAMILIES = ["gemini", "openai", "claude"];

  // Exact official 24x24 vector marks rasterized at 192x192 for razor-sharp Retina optics.
  const LOGO_SVGS = {
    gemini: `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="#2563EB"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g0)"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g1)"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g2)"/><defs><linearGradient gradientUnits="userSpaceOnUse" id="g0" x1="7" x2="11" y1="15.5" y2="12"><stop stop-color="#08B962"/><stop offset="1" stop-color="#08B962" stop-opacity="0"/></linearGradient><linearGradient gradientUnits="userSpaceOnUse" id="g1" x1="8" x2="11.5" y1="5.5" y2="11"><stop stop-color="#F94543"/><stop offset="1" stop-color="#F94543" stop-opacity="0"/></linearGradient><linearGradient gradientUnits="userSpaceOnUse" id="g2" x1="3.5" x2="17.5" y1="13.5" y2="12"><stop stop-color="#FABC12"/><stop offset=".46" stop-color="#FABC12" stop-opacity="0"/></linearGradient></defs></svg>`,
    claude: `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="#D97757" fill-rule="nonzero"/></svg>`,
    openai_light: `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24"><path fill="#18191d" fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>`,
    openai_dark: `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24"><path fill="#f3f5fc" fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>`,
  };

  // Exact iconic 4-tier Google pastel crystal palette (matching the 4-tier pyramid layout):
  // d = 0 (4x4 = 16 orbs): Translucent Google Green  (#34A853)
  // d = 1 (3x3 =  9 orbs): Translucent Google Yellow (#FBBC04)
  // d = 2 (2x2 =  4 orbs): Translucent Google Red    (#EA4335)
  // d = 3 (1x1 =  1 orb ): Translucent Google Blue   (#4285F4)
  const TIER_SPECS = [
    {
      d: 0, n: 4, span: 0.94, gap: 0.044, baseH: 0.14,
      rgb: [52, 168, 83],
      deep: [24, 118, 54],
      caustic: [176, 240, 194],
      sigLight: [32, 146, 72],
      sigDark: [84, 214, 128],
      sigBright: [204, 250, 218],
    },
    {
      d: 1, n: 3, span: 0.69, gap: 0.050, baseH: 0.60,
      rgb: [248, 186, 12],
      deep: [184, 126, 0],
      caustic: [255, 236, 168],
      sigLight: [204, 134, 4],
      sigDark: [252, 206, 68],
      sigBright: [255, 245, 200],
    },
    {
      d: 2, n: 2, span: 0.44, gap: 0.058, baseH: 1.06,
      rgb: [234, 67, 53],
      deep: [174, 38, 30],
      caustic: [255, 198, 192],
      sigLight: [212, 62, 52],
      sigDark: [248, 112, 102],
      sigBright: [255, 216, 212],
    },
    {
      d: 3, n: 1, span: 0.21, gap: 0.000, baseH: 1.52,
      rgb: [66, 133, 244],
      deep: [32, 86, 196],
      caustic: [192, 222, 255],
      sigLight: [52, 120, 238],
      sigDark: [110, 174, 255],
      sigBright: [216, 236, 255],
    },
  ];

  // Uniform 3D isometric coordinate space (324 x 298) with a 7-deg architectural 3/4 yaw
  // so ALL 30 uniform crystal orbs have 0 overlap across every pair while keeping the exact 4-tier pyramid silhouette!
  const W = 324;
  const H = 298;
  const CX = W / 2;
  const OY = 240;
  const SCALE = 142;
  const CY = 0.36;
  const ORB_R = 10.6; // Identical sphere radius across ALL 30 orbs!
  const YAW = ((45 + 7) * Math.PI) / 180;
  const CA = Math.cos(YAW);
  const SA = Math.sin(YAW);
  const SQRT2 = Math.SQRT2;

  const proj = (x, y, h) => {
    const u = x - 0.5;
    const v = y - 0.5;
    const rx = (u * CA + v * SA) * SQRT2;
    const ry = (u * SA - v * CA) * SQRT2;
    return [CX + rx * SCALE, OY + (ry * CY - h) * SCALE];
  };

  function buildTopology() {
    const layers = [];
    const allOrbs = [];

    TIER_SPECS.forEach((T, li) => {
      const n = T.n;
      const start = 0.5 - T.span / 2;
      const cell = (T.span - (n - 1) * T.gap) / n;
      const arr = [];
      for (let j = n - 1; j >= 0; j--) {
        for (let i = 0; i < n; i++) {
          const cx = start + i * (cell + T.gap) + cell / 2;
          const cy = start + j * (cell + T.gap) + cell / 2;
          arr.push({
            li, d: T.d, T, i, j, cx, cy,
            order: (cx - 0.5) * SA - (cy - 0.5) * CA, // strict rotated 3D painter's order (back -> front)
            phase: (cx * 3.1 + cy * 2.4 + li * 1.15) % PI2,
          });
        }
      }
      arr.sort((a, b) => a.order - b.order);
      arr.forEach((nd, idx) => {
        nd.idx = idx;
        nd.gid = allOrbs.length;
        // Balanced heterogeneous initial mix of Gemini / OpenAI / Claude within every tier
        nd.fam = FAMILIES[(iMix(li, idx)) % 3];
        nd.prevFam = nd.fam;
        nd.swapStart = -10;
        allOrbs.push(nd);
      });
      layers.push(arr);
    });

    // Nearest-parent connections between adjacent tiers (d+1 <-> d)
    const edgesByGap = [];
    for (let li = 0; li < layers.length - 1; li++) {
      const children = layers[li];
      const parents = layers[li + 1];
      const segs = [];
      children.forEach((ch) => {
        let best = parents[0];
        let bestD = Infinity;
        parents.forEach((pa) => {
          const dist = (ch.cx - pa.cx) ** 2 + (ch.cy - pa.cy) ** 2;
          if (dist < bestD) { bestD = dist; best = pa; }
        });
        segs.push({ gap: li, parent: best, child: ch });
      });
      edgesByGap.push(segs);
    }

    return { layers, allOrbs, edgesByGap };
  }

  function iMix(li, idx) {
    // Organic non-repeating pattern so neighbors across rows/tiers show diverse LLM families
    return (idx * 2 + li + (idx > 5 ? 1 : 0)) % 3;
  }

  const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(4)})`;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeInOut = (u) => {
    const x = clamp01(u);
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  };
  const lerp = (a, b, u) => a + (b - a) * u;
  const mixRgb = (a, b, u) => [
    Math.round(lerp(a[0], b[0], u)),
    Math.round(lerp(a[1], b[1], u)),
    Math.round(lerp(a[2], b[2], u)),
  ];

  // Preload official provider marks from inline high-res SVGs (zero network race).
  let spriteCache = null;
  function getSprites(onLoad) {
    if (spriteCache) return spriteCache;
    spriteCache = {};
    Object.entries(LOGO_SVGS).forEach(([key, svg]) => {
      const img = new Image();
      img.onload = () => { if (onLoad) onLoad(); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      spriteCache[key] = img;
    });
    return spriteCache;
  }

  function isDarkMode() {
    if (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark") return true;
    return !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  // ── Subtle 3D Isometric Architectural Floor Plane ─────────────────────────
  function drawIsometricFloor(ctx, dark) {
    const m = 6;
    ctx.save();
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.085)" : "rgba(20,20,19,0.085)";
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let k = 0; k <= m; k++) {
      const u = k / m;
      const a = proj(u, 0, 0), b = proj(u, 1, 0);
      const c = proj(0, u, 0), d = proj(1, u, 0);
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.moveTo(c[0], c[1]);
      ctx.lineTo(d[0], d[1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  // ── Render Soft Translucent Caustic Shadows on the Floor for Base Layer ───
  function drawBaseShadows(ctx, baseOrbs, posMap, excite, dark) {
    const st = TIER_SPECS[0];
    baseOrbs.forEach((nd) => {
      const fl = proj(nd.cx, nd.cy, 0);
      const ex = clamp01(excite[nd.gid]);
      ctx.save();
      ctx.translate(fl[0], fl[1]);
      ctx.scale(1.18, 0.50);
      const r = ORB_R * 1.05;
      const sg = ctx.createRadialGradient(0, 0, 0.5, 0, 0, r);
      if (dark) {
        sg.addColorStop(0, rgba(st.rgb, 0.16 + ex * 0.16));
        sg.addColorStop(1, rgba(st.rgb, 0));
      } else {
        sg.addColorStop(0, rgba(st.caustic, 0.30 + ex * 0.14));
        sg.addColorStop(0.45, rgba(st.deep, 0.14 + ex * 0.06));
        sg.addColorStop(1, rgba(st.rgb, 0));
      }
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, PI2);
      ctx.fill();
      ctx.restore();
    });
  }

  // ── Render One Uniform Translucent Google-Tinted Crystal Glass Orb ────────
  function drawCrystalOrb(ctx, nd, pos, tSec, excite, dark) {
    const { x, y } = pos;
    const r = ORB_R;
    const st = nd.T;
    const ex = clamp01(excite);

    // 1. Subtle ambient sphere drop shadow (light mode 3D volume separation between overlapping tiers)
    if (!dark) {
      const ds = ctx.createRadialGradient(x + 1.1, y + 2.4, r * 0.32, x + 1.1, y + 2.4, r * 1.16);
      ds.addColorStop(0, rgba(st.deep, 0.12));
      ds.addColorStop(0.68, rgba(st.deep, 0.045));
      ds.addColorStop(1, rgba(st.deep, 0));
      ctx.fillStyle = ds;
      ctx.beginPath();
      ctx.arc(x + 1.1, y + 2.4, r * 1.16, 0, PI2);
      ctx.fill();
    }

    // 2. Whisper luminescence halo when excited by an incoming/outgoing photonic signal
    if (ex > 0.02 || dark) {
      const auraR = r * (1.28 + ex * 0.32);
      const ag = ctx.createRadialGradient(x, y, r * 0.55, x, y, auraR);
      if (dark) {
        ag.addColorStop(0, rgba(st.rgb, 0.14 + ex * 0.28));
        ag.addColorStop(1, rgba(st.rgb, 0));
      } else {
        ag.addColorStop(0, rgba(st.rgb, ex * 0.24));
        ag.addColorStop(1, rgba(st.rgb, 0));
      }
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(x, y, auraR, 0, PI2);
      ctx.fill();
    }

    // 3. Translucent Borosilicate Crystal Sphere (clear optical core -> pastel Google rim meniscus)
    const bodyGrad = ctx.createRadialGradient(
      x - r * 0.24, y - r * 0.26, r * 0.06,
      x, y, r
    );
    if (dark) {
      bodyGrad.addColorStop(0.00, `rgba(255,255,255,${(0.18 + ex * 0.06).toFixed(3)})`);
      bodyGrad.addColorStop(0.42, rgba(st.rgb, 0.15 + ex * 0.07));
      bodyGrad.addColorStop(0.78, rgba(st.rgb, 0.30 + ex * 0.10));
      bodyGrad.addColorStop(0.95, rgba(st.caustic, 0.46 + ex * 0.14));
      bodyGrad.addColorStop(1.00, rgba(st.rgb, 0.20));
    } else {
      // Crystal clear luminous core keeps every embedded logo crisp, while edge carries rich pastel Google hue
      bodyGrad.addColorStop(0.00, "rgba(255,255,255,0.92)");
      bodyGrad.addColorStop(0.48, "rgba(255,255,255,0.74)");
      bodyGrad.addColorStop(0.74, rgba(st.caustic, 0.50 + ex * 0.10));
      bodyGrad.addColorStop(0.90, rgba(st.rgb, 0.40 + ex * 0.14));
      bodyGrad.addColorStop(0.98, rgba(st.deep, 0.26 + ex * 0.12));
      bodyGrad.addColorStop(1.00, rgba(st.rgb, 0.10));
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PI2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.97, 0, PI2);
    ctx.clip();

    // 4. Subtle internal spherical bottom shading + lower-right refracted caustic bounce
    if (!dark) {
      const rimSh = ctx.createRadialGradient(x - r * 0.18, y - r * 0.28, r * 0.48, x, y, r * 1.04);
      rimSh.addColorStop(0, "rgba(0,0,0,0)");
      rimSh.addColorStop(0.74, "rgba(0,0,0,0)");
      rimSh.addColorStop(0.94, rgba(st.deep, 0.18));
      rimSh.addColorStop(1.00, rgba(st.deep, 0.25));
      ctx.fillStyle = rimSh;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, PI2);
      ctx.fill();
    }

    const caustGrad = ctx.createRadialGradient(
      x + r * 0.30, y + r * 0.40, 0.5,
      x + r * 0.26, y + r * 0.36, r * 0.68
    );
    caustGrad.addColorStop(0, rgba(st.caustic, dark ? 0.36 + ex * 0.18 : 0.78 + ex * 0.14));
    caustGrad.addColorStop(0.55, rgba(st.rgb, dark ? 0.14 : 0.22));
    caustGrad.addColorStop(1, rgba(st.rgb, 0));
    ctx.fillStyle = caustGrad;
    ctx.beginPath();
    ctx.arc(x + r * 0.26, y + r * 0.36, r * 0.68, 0, PI2);
    ctx.fill();

    // 5. Embedded Official LLM Family Mark suspended INSIDE the glass orb (independent per orb!)
    const sprites = getSprites();
    const logoSize = r * 1.12;
    const drawMark = (fam, alpha, scale) => {
      if (alpha <= 0.01) return;
      const key = fam === "openai" ? (dark ? "openai_dark" : "openai_light") : fam;
      const img = sprites[key];
      if (!img || !img.complete || !img.naturalWidth) return;
      const s = logoSize * scale;
      ctx.save();
      ctx.globalAlpha = alpha * (dark ? 0.94 : 0.94);
      ctx.shadowColor = dark ? rgba(st.sigBright, 0.30) : rgba(st.deep, 0.18);
      ctx.shadowBlur = dark ? 4.5 : 2.2;
      ctx.shadowOffsetY = dark ? 0 : 0.6;
      ctx.drawImage(img, x - s / 2, y - s / 2 + 0.2, s, s);
      ctx.restore();
    };

    const rawSwap = (tSec - nd.swapStart) / 0.62;
    if (rawSwap > 0 && rawSwap < 1 && nd.prevFam !== nd.fam) {
      const u = easeInOut(rawSwap);
      drawMark(nd.prevFam, clamp01(1 - u * 1.15), lerp(1.0, 0.84, u));
      drawMark(nd.fam, clamp01((u - 0.08) / 0.92), lerp(0.84, 1.0, u));
      const gleam = Math.pow(Math.sin(Math.PI * rawSwap), 2.0);
      const fg = ctx.createRadialGradient(x, y, 0, x, y, r * 0.78);
      fg.addColorStop(0, `rgba(255,255,255,${(gleam * 0.36).toFixed(3)})`);
      fg.addColorStop(1, rgba(st.caustic, 0));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.78, 0, PI2);
      ctx.fill();
    } else {
      drawMark(nd.fam, 1, 1 + ex * 0.03);
    }

    // 6. Front curved glass dome specular glaze
    const glaze = ctx.createLinearGradient(x - r * 0.65, y - r * 0.9, x + r * 0.55, y + r * 0.8);
    glaze.addColorStop(0.00, `rgba(255,255,255,${dark ? 0.22 : 0.42})`);
    glaze.addColorStop(0.28, `rgba(255,255,255,${dark ? 0.03 : 0.05})`);
    glaze.addColorStop(0.72, "rgba(255,255,255,0)");
    glaze.addColorStop(1.00, rgba(st.caustic, dark ? 0.14 : 0.26));
    ctx.fillStyle = glaze;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PI2);
    ctx.fill();

    // 7. Crisp curved studio window specular crescent + subtle lower bounce arc
    ctx.strokeStyle = `rgba(255,255,255,${dark ? 0.76 : 0.96})`;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.76, -2.50, -1.76);
    ctx.stroke();

    ctx.strokeStyle = rgba(st.caustic, dark ? 0.46 + ex * 0.24 : 0.84 + ex * 0.10);
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.82, 0.52, 1.30);
    ctx.stroke();

    // Tiny pinpoint specular glint
    ctx.fillStyle = `rgba(255,255,255,${dark ? 0.72 : 0.95})`;
    ctx.beginPath();
    ctx.arc(x - r * 0.52, y - r * 0.14, 0.95, 0, PI2);
    ctx.fill();

    ctx.restore();

    // 8. Whisper-thin optical Fresnel glass edge (brightens softly when signal passes through)
    const rimGrad = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    if (dark) {
      rimGrad.addColorStop(0.00, `rgba(255,255,255,${(0.54 + ex * 0.34).toFixed(3)})`);
      rimGrad.addColorStop(0.50, rgba(st.caustic, 0.36 + ex * 0.34));
      rimGrad.addColorStop(1.00, rgba(st.rgb, 0.48 + ex * 0.34));
    } else {
      rimGrad.addColorStop(0.00, "rgba(255,255,255,0.92)");
      rimGrad.addColorStop(0.48, rgba(st.rgb, 0.30 + ex * 0.34));
      rimGrad.addColorStop(1.00, rgba(st.deep, 0.26 + ex * 0.30));
    }
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = (dark ? 0.95 : 0.80) + ex * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, r - 0.3, 0, PI2);
    ctx.stroke();
  }

  // ── Subtle, Sleek Futuristic Photonic-Electric Signal Thread ──────────────
  function drawFuturisticSignal(ctx, pFrom, pTo, tierFrom, tierTo, u, seed, time, dark) {
    // Serene fade-in and fade-out envelope
    const env = clamp01(u / 0.18) * clamp01((1 - u) / 0.26);
    if (env <= 0.01) return;

    const dx = pTo.x - pFrom.x;
    const dy = pTo.y - pFrom.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;

    const sx = pFrom.x + ux * (ORB_R * 0.92);
    const sy = pFrom.y + uy * (ORB_R * 0.92);
    const ex = pTo.x - ux * (ORB_R * 0.92);
    const ey = pTo.y - uy * (ORB_R * 0.92);

    // Sleek minimal curve bowing gently outward (architectural fiber-optic elegance)
    const midX = (sx + ex) * 0.5;
    const bowSign = Math.abs(midX - CX) < 5 ? (Math.sin(seed * 3.7) >= 0 ? 1 : -1) : (midX > CX ? 1 : -1);
    const bowAmp = Math.min(11, dist * 0.13);
    const ctrlX = midX + bowSign * bowAmp;
    const ctrlY = (sy + ey) * 0.5;

    const cFrom = dark ? TIER_SPECS[tierFrom].sigDark : TIER_SPECS[tierFrom].sigLight;
    const cTo = dark ? TIER_SPECS[tierTo].sigDark : TIER_SPECS[tierTo].sigLight;
    const cMid = mixRgb(cFrom, cTo, 0.5);
    const cBright = mixRgb(TIER_SPECS[tierFrom].sigBright, TIER_SPECS[tierTo].sigBright, 0.5);

    // Ultra-fine high-frequency harmonic shimmer (<= 0.75px — sleek futuristic energy, NOT jagged lightning!)
    const steps = 22;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const omt = 1 - s;
      const bx = omt * omt * sx + 2 * omt * s * ctrlX + s * s * ex;
      const by = omt * omt * sy + 2 * omt * s * ctrlY + s * s * ey;
      const taper = Math.sin(Math.PI * s);
      const micro = taper * (Math.sin(s * 16.0 - time * 9.0 + seed * 6.1) * 0.68 + Math.sin(s * 31.0 + time * 12.0 + seed) * 0.28);
      pts.push([bx + nx * micro, by + ny * micro]);
    }

    const grad = ctx.createLinearGradient(sx, sy, ex, ey);
    grad.addColorStop(0, rgba(cFrom, 1));
    grad.addColorStop(0.5, rgba(cMid, 1));
    grad.addColorStop(1, rgba(cTo, 1));

    const strokeCurve = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    // Pass 1: Whisper-soft diffused photonic glow
    ctx.strokeStyle = grad;
    ctx.globalAlpha = env * (dark ? 0.24 : 0.21);
    ctx.lineWidth = 3.2;
    strokeCurve();

    // Pass 2: Razor-fine sleek energy filament
    ctx.strokeStyle = grad;
    ctx.globalAlpha = env * (dark ? 0.58 : 0.64);
    ctx.lineWidth = 1.1;
    strokeCurve();

    // Pass 3: Hairline luminous core
    ctx.strokeStyle = dark ? rgba(cBright, 0.9) : "rgba(255,255,255,0.86)";
    ctx.globalAlpha = env * (dark ? 0.65 : 0.60);
    ctx.lineWidth = 0.55;
    strokeCurve();

    // Pass 4: Sleek glowing photonic data-pulse gliding along the thread with delicate tapered tail
    const pulseS = easeInOut(clamp01((u - 0.08) / 0.80));
    if (pulseS > 0.02 && pulseS < 0.98) {
      const pEnv = Math.sin(Math.PI * pulseS) * env;
      // Short glowing tail segment behind the pulse head
      const tailStart = Math.max(0, pulseS - 0.22);
      const iStart = Math.floor(tailStart * steps);
      const iEnd = Math.min(steps, Math.ceil(pulseS * steps));
      if (iEnd > iStart) {
        const tailGrad = ctx.createLinearGradient(pts[iStart][0], pts[iStart][1], pts[iEnd][0], pts[iEnd][1]);
        tailGrad.addColorStop(0, rgba(cMid, 0));
        tailGrad.addColorStop(1, rgba(dark ? cBright : cMid, pEnv * 0.88));
        ctx.strokeStyle = tailGrad;
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(pts[iStart][0], pts[iStart][1]);
        for (let k = iStart + 1; k <= iEnd; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.stroke();
      }

      const fIdx = pulseS * steps;
      const i0 = Math.min(steps - 1, Math.floor(fIdx));
      const frac = fIdx - i0;
      const px = lerp(pts[i0][0], pts[i0 + 1][0], frac);
      const py = lerp(pts[i0][1], pts[i0 + 1][1], frac);

      const pg = ctx.createRadialGradient(px, py, 0, px, py, 6.2);
      pg.addColorStop(0.00, `rgba(255,255,255,${(pEnv * 0.98).toFixed(3)})`);
      pg.addColorStop(0.35, rgba(dark ? cBright : cMid, pEnv * 0.82));
      pg.addColorStop(1.00, rgba(cMid, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 6.2, 0, PI2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ── Mount 60 FPS Canvas Emblem (#hero-mark) ───────────────────────────────
  function mountCanvas(canvas) {
    const topo = buildTopology();
    const ctx = canvas.getContext("2d");
    if (!ctx) return { stop() {} };

    let dpr = Math.min(3, window.devicePixelRatio || 2);
    function syncSize() {
      dpr = Math.min(3, window.devicePixelRatio || 2);
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
    }
    syncSize();

    // 4 serene asynchronous photonic channels across the 3 inter-tier gaps (d3<->d2, d2<->d1, d1<->d0)
    function makeChannel(gapIdx, period, offset, dir, seed) {
      const pool = topo.edgesByGap[gapIdx];
      const seg = pool[Math.floor(Math.random() * pool.length)];
      return {
        gapIdx, pool, period,
        t0: -offset,
        from: dir === "down" ? seg.parent : seg.child,
        to: dir === "down" ? seg.child : seg.parent,
        dir, seed,
      };
    }

    const channels = [
      makeChannel(2, 3.6, 0.5, "down", 1.3), // Blue <-> Red
      makeChannel(1, 3.1, 1.5, "down", 2.9), // Red <-> Yellow
      makeChannel(0, 2.8, 0.9, "down", 4.7), // Yellow <-> Green
      makeChannel(0, 3.4, 2.2, "up",   6.5), // Green -> Yellow report
    ];

    // Individual asynchronous random orb morphing (orbs across any tier can swap independently!)
    let nextOrbSwap = 1.6;
    function morphRandomOrbs(tSec, count) {
      for (let c = 0; c < count; c++) {
        const nd = topo.allOrbs[Math.floor(Math.random() * topo.allOrbs.length)];
        // Skip orbs currently mid-swap
        if (tSec - nd.swapStart < 0.75) continue;
        const choices = FAMILIES.filter((f) => f !== nd.fam);
        nd.prevFam = nd.fam;
        nd.fam = choices[Math.floor(Math.random() * choices.length)];
        nd.swapStart = tSec + c * 0.08;
      }
    }

    canvas.style.cursor = "pointer";
    canvas.title = "Click to shuffle models";
    let simTime = 0;
    const onClick = () => {
      // Gentle wave reshuffling ~10 random orbs across all 4 tiers on click
      topo.allOrbs.forEach((nd) => {
        if (Math.random() < 0.48) {
          const choices = FAMILIES.filter((f) => f !== nd.fam);
          nd.prevFam = nd.fam;
          nd.fam = choices[Math.floor(Math.random() * choices.length)];
          nd.swapStart = simTime + (3 - nd.li) * 0.09 + Math.random() * 0.12;
        }
      });
    };
    canvas.addEventListener("click", onClick);

    const rm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let visible = true;
    let rafId = 0;
    let startTs = 0;

    function renderFrame(tSec) {
      simTime = tSec;
      syncSize();
      const dark = isDarkMode();

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Asynchronously morph 2-4 individual orbs to new random LLM families every ~1.2-2.0s
      if (!rm && tSec >= nextOrbSwap) {
        morphRandomOrbs(tSec, 2 + Math.floor(Math.random() * 3));
        nextOrbSwap = tSec + 1.2 + Math.random() * 0.85;
      }

      // Compute gentle, calm 3D floating positions (preserving uniform isometric lattice!)
      const posMap = new Array(topo.allOrbs.length);
      topo.allOrbs.forEach((nd) => {
        const idleH = 0.011 * Math.sin(tSec * 1.15 - nd.d * 0.75 - nd.phase);
        const p = proj(nd.cx, nd.cy, nd.T.baseH + idleH);
        posMap[nd.gid] = { x: p[0], y: p[1] };
      });

      // Advance quiet futuristic photonic signals & per-orb gentle rim excitation
      const excite = new Float32Array(topo.allOrbs.length);
      const arcsByGap = [[], [], []];

      channels.forEach((ch) => {
        if (!rm && tSec - ch.t0 >= ch.period) {
          const seg = ch.pool[Math.floor(Math.random() * ch.pool.length)];
          const dir = Math.random() < 0.70 ? "down" : "up";
          ch.from = dir === "down" ? seg.parent : seg.child;
          ch.to = dir === "down" ? seg.child : seg.parent;
          ch.dir = dir;
          ch.t0 = tSec + 0.15 + Math.random() * 0.45;
          ch.seed = (ch.seed + 1.618) % 100;
        }
        const elapsed = tSec - ch.t0;
        const activeDur = ch.period * 0.66;
        if (elapsed >= 0 && elapsed <= activeDur) {
          const u = elapsed / activeDur;
          const sendP = Math.exp(-Math.pow((u - 0.16) / 0.16, 2));
          const recvP = Math.exp(-Math.pow((u - 0.80) / 0.18, 2));
          excite[ch.from.gid] = Math.max(excite[ch.from.gid], sendP * 0.72);
          excite[ch.to.gid] = Math.max(excite[ch.to.gid], recvP * 0.88);
          arcsByGap[ch.gapIdx].push({ ch, u });
        }
      });

      // 1. Subtle isometric architectural floor grid + base orb caustic shadows
      drawIsometricFloor(ctx, dark);
      drawBaseShadows(ctx, topo.layers[0], posMap, excite, dark);

      // 2. Render tier-by-tier bottom -> top (Green -> Yellow -> Red -> Blue),
      // interleaving subtle futuristic photonic signals cleanly in the 3D gap between tiers!
      for (let li = 0; li < topo.layers.length; li++) {
        const arr = topo.layers[li];
        for (let k = 0; k < arr.length; k++) {
          const nd = arr[k];
          drawCrystalOrb(ctx, nd, posMap[nd.gid], tSec, excite[nd.gid], dark);
        }
        if (li < arcsByGap.length) {
          arcsByGap[li].forEach(({ ch, u }) => {
            drawFuturisticSignal(
              ctx,
              posMap[ch.from.gid],
              posMap[ch.to.gid],
              ch.from.li,
              ch.to.li,
              u,
              ch.seed,
              tSec,
              dark
            );
          });
        }
      }

      ctx.restore();
    }

    getSprites(() => {
      if (rm) renderFrame(1.4);
    });

    if (rm) {
      renderFrame(1.4);
      return { stop() { canvas.removeEventListener("click", onClick); } };
    }

    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
      io.observe(canvas);
    }

    function loop(ts) {
      if (!startTs) startTs = ts;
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

  // ── Matching 4-Tier Google Crystal Orb Mini Mark for Navbar (#brand-mark) ─
  function mountMiniSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 42 38");

    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    const defs = el("defs", null, svg);
    const cols = [
      { id: "gm-g", hi: "#dcfce7", mid: "#5ac878", rim: "#34A853" }, // Google Green
      { id: "gm-y", hi: "#fef3c7", mid: "#fbd048", rim: "#E2A600" }, // Google Yellow
      { id: "gm-r", hi: "#fee2e2", mid: "#f2786e", rim: "#EA4335" }, // Google Red
      { id: "gm-b", hi: "#dbeafe", mid: "#6ca4f8", rim: "#4285F4" }, // Google Blue
    ];
    cols.forEach((p) => {
      const g = el("radialGradient", { id: p.id, cx: "34%", cy: "30%", r: "70%" }, defs);
      el("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "0.96" }, g);
      el("stop", { offset: "48%", "stop-color": p.hi, "stop-opacity": "0.86" }, g);
      el("stop", { offset: "86%", "stop-color": p.mid, "stop-opacity": "0.80" }, g);
      el("stop", { offset: "100%", "stop-color": p.rim, "stop-opacity": "0.92" }, g);
    });

    // Uniform radius (r = 3.2) 4-tier Google crystal orb pyramid (1 -> 2 -> 3 -> 4 silhouette)
    const R = 3.2;
    const beads = [
      // Green base row
      { cx: 9.5,  cy: 31.0, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 17.2, cy: 33.2, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 24.8, cy: 33.2, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 32.5, cy: 31.0, fill: "url(#gm-g)", rim: "#34A853" },
      // Yellow tier
      { cx: 13.4, cy: 23.4, fill: "url(#gm-y)", rim: "#E2A600" },
      { cx: 21.0, cy: 25.4, fill: "url(#gm-y)", rim: "#E2A600" },
      { cx: 28.6, cy: 23.4, fill: "url(#gm-y)", rim: "#E2A600" },
      // Red tier
      { cx: 17.2, cy: 15.8, fill: "url(#gm-r)", rim: "#EA4335" },
      { cx: 24.8, cy: 15.8, fill: "url(#gm-r)", rim: "#EA4335" },
      // Blue apex
      { cx: 21.0, cy: 7.8,  fill: "url(#gm-b)", rim: "#4285F4" },
    ];

    beads.forEach((b) => {
      el("circle", { cx: b.cx, cy: b.cy, r: R, fill: b.fill, stroke: b.rim, "stroke-width": "0.5", "stroke-opacity": "0.55" }, svg);
      el("ellipse", { cx: (b.cx - 0.95).toFixed(2), cy: (b.cy - 1.05).toFixed(2), rx: "1.0", ry: "0.58", fill: "#ffffff", opacity: "0.92" }, svg);
    });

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
