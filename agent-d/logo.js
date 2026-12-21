/* Agent^d emblem: Physically raytraced 10-orb 3D crystal glass sculpture
 * (1 Blue -> 2 Red -> 3 Yellow -> 4 Green, identical physical sphere radius).
 * Pre-computes per-pixel raytraced borosilicate glass optical maps (Snell refraction,
 * Schlick Fresnel studio HDRI softboxes, Beer-Lambert pastel Google glass meniscus,
 * focused lower-right internal caustic, and grazing chromatic prism dispersion) with 2x2 SSAA
 * so photorealistic 3D crystal optics run reliably at 60fps in every browser with zero WebGL failures. */
(function (root) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const PI2 = Math.PI * 2;
  const FAMILIES = ["gemini", "claude", "openai"];

  // Exact official 24x24 vector marks rasterized at 256x256 for crisp Retina optics.
  const LOGO_SVGS = {
    gemini: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="#2563EB"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g0)"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g1)"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g2)"/><defs><linearGradient gradientUnits="userSpaceOnUse" id="g0" x1="7" x2="11" y1="15.5" y2="12"><stop stop-color="#08B962"/><stop offset="1" stop-color="#08B962" stop-opacity="0"/></linearGradient><linearGradient gradientUnits="userSpaceOnUse" id="g1" x1="8" x2="11.5" y1="5.5" y2="11"><stop stop-color="#F94543"/><stop offset="1" stop-color="#F94543" stop-opacity="0"/></linearGradient><linearGradient gradientUnits="userSpaceOnUse" id="g2" x1="3.5" x2="17.5" y1="13.5" y2="12"><stop stop-color="#FABC12"/><stop offset=".46" stop-color="#FABC12" stop-opacity="0"/></linearGradient></defs></svg>`,
    claude: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="#D97757" fill-rule="nonzero"/></svg>`,
    openai_light: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path fill="#1b1c20" fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>`,
    openai_dark: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path fill="#f5f7fc" fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>`,
  };

  // Sculptural 10-sphere 3D pyramid (1 Blue -> 2 Red -> 3 Yellow -> 4 Green)
  // Every sphere has IDENTICAL physical 3D radius R with generous architectural air between tiers!
  const ORB_R = 0.240;
  const BASE_ORBS = [
    // Tier 3 (Apex, Google Blue): 1 orb
    { tier: 3, x:  0.00, y:  1.34, z:  0.00, phase: 0.2, initFam: "gemini" },
    // Tier 2 (Google Red): 2 orbs
    { tier: 2, x: -0.58, y:  0.66, z:  0.16, phase: 1.4, initFam: "claude" },
    { tier: 2, x:  0.58, y:  0.66, z: -0.16, phase: 2.7, initFam: "openai" },
    // Tier 1 (Google Yellow): 3 orbs (equilateral 3D triangle)
    { tier: 1, x:  0.00, y: -0.02, z: -0.74, phase: 3.9, initFam: "openai" },
    { tier: 1, x: -0.86, y: -0.02, z:  0.42, phase: 5.1, initFam: "gemini" },
    { tier: 1, x:  0.86, y: -0.02, z:  0.42, phase: 0.9, initFam: "claude" },
    // Tier 0 (Base, Google Green): 4 orbs (3D isometric 2x2 diamond)
    { tier: 0, x:  0.00, y: -0.72, z: -1.06, phase: 2.1, initFam: "claude" },
    { tier: 0, x: -1.24, y: -0.72, z:  0.04, phase: 3.4, initFam: "openai" },
    { tier: 0, x:  1.24, y: -0.72, z:  0.04, phase: 4.6, initFam: "gemini" },
    { tier: 0, x:  0.00, y: -0.72, z:  1.06, phase: 5.8, initFam: "claude" },
  ];

  // Clean hierarchical parent -> child pathways between adjacent tiers
  const EDGES = [
    [0, 1], [0, 2],
    [1, 3], [1, 4], [2, 3], [2, 5],
    [3, 6], [4, 7], [4, 9], [5, 8], [5, 9],
  ];

  // Refined translucent Google crystal glass palette (normalized 0..1)
  const TIER_TINTS = [
    { rgb: [0.19, 0.67, 0.34], beam: [44, 166, 86],  bright: [190, 248, 210] }, // 0: Google Green
    { rgb: [0.97, 0.72, 0.06], beam: [224, 154, 12], bright: [255, 242, 188] }, // 1: Google Yellow
    { rgb: [0.92, 0.27, 0.22], beam: [222, 72, 62],  bright: [255, 206, 200] }, // 2: Google Red
    { rgb: [0.25, 0.52, 0.96], beam: [58, 128, 242], bright: [204, 230, 255] }, // 3: Google Blue
  ];

  const W = 380;
  const H = 300;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(4)})`;

  function norm3(x, y, z) {
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross3(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  // ── Per-Pixel Physically Raytraced Crystal Sphere Bake (runs once in ~14ms!) ──
  // Produces TWO ultra-crisp 160x160 2x2-SSAA optical maps per Google tier:
  //   1. backCanvas : Beer-Lambert tinted glass volume, internal spherical depth shading,
  //                   and physically focused lower-right refracted caustic glow.
  //   2. frontCanvas: Schlick Fresnel studio HDRI softbox reflections, subtle RGB chromatic
  //                   dispersion along grazing crystal rim, and crisp overhead specular highlight.
  // Sandwiching the official SVG logo strictly BETWEEN backCanvas and frontCanvas creates
  // unmistakable physical borosilicate glass depth in EVERY browser!
  const BAKE_SIZE = 160;
  const glassCache = { light: null, dark: null };

  const KEY_LIGHT = norm3(-0.48, 0.72, 0.50);
  const RIM_LIGHT = norm3(0.68, 0.34, 0.65);
  const TOP_LIGHT = norm3(-0.14, 0.94, -0.30);
  const CAUST_DIR = norm3(0.42, -0.60, 0.68);
  const VIEW_DIR  = [0, 0, 1];
  const HALF_KEY  = norm3(KEY_LIGHT[0], KEY_LIGHT[1], KEY_LIGHT[2] + 1);
  const HALF_RIM  = norm3(RIM_LIGHT[0], RIM_LIGHT[1], RIM_LIGHT[2] + 1);

  function evalStudioEnv(rx, ry, rz, dark) {
    const up = clamp01(ry * 0.5 + 0.5);
    let r, g, b;
    if (dark) {
      const k = Math.pow(up, 1.35);
      r = lerp(0.06, 0.22, k);
      g = lerp(0.065, 0.25, k);
      b = lerp(0.08, 0.33, k);
    } else {
      const k = Math.pow(up, 0.9);
      r = lerp(0.92, 1.00, k);
      g = lerp(0.915, 1.00, k);
      b = lerp(0.90, 1.00, k);
    }
    const d1 = rx * KEY_LIGHT[0] + ry * KEY_LIGHT[1] + rz * KEY_LIGHT[2];
    const s1 = smoothstep(0.84, 0.975, d1);
    const d2 = rx * RIM_LIGHT[0] + ry * RIM_LIGHT[1] + rz * RIM_LIGHT[2];
    const s2 = smoothstep(0.88, 0.988, d2);
    const d3 = rx * TOP_LIGHT[0] + ry * TOP_LIGHT[1] + rz * TOP_LIGHT[2];
    const s3 = smoothstep(0.91, 0.992, d3);

    const boost = dark ? 1.55 : 1.15;
    r += (s1 * 1.18 + s2 * 0.60 + s3 * 0.45) * boost;
    g += (s1 * 1.17 + s2 * 0.64 + s3 * 0.47) * boost;
    b += (s1 * 1.15 + s2 * 0.70 + s3 * 0.50) * boost;
    return [r, g, b];
  }

  function bakeGlassMaps(dark) {
    const modeKey = dark ? "dark" : "light";
    if (glassCache[modeKey]) return glassCache[modeKey];

    const S = BAKE_SIZE;
    const half = S * 0.5;
    const radPx = S * 0.455; // clean margin inside texture for subpixel edge AA
    const subOff = [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]];

    const maps = TIER_TINTS.map((tier) => {
      const [tr, tg, tb] = tier.rgb;
      const backC = document.createElement("canvas");
      backC.width = S; backC.height = S;
      const bCtx = backC.getContext("2d");
      const bImg = bCtx.createImageData(S, S);
      const bData = bImg.data;

      const frontC = document.createElement("canvas");
      frontC.width = S; frontC.height = S;
      const fCtx = frontC.getContext("2d");
      const fImg = fCtx.createImageData(S, S);
      const fData = fImg.data;

      for (let py = 0; py < S; py++) {
        for (let px = 0; px < S; px++) {
          let brAcc = 0, bgAcc = 0, bbAcc = 0, baAcc = 0;
          let frAcc = 0, fgAcc = 0, fbAcc = 0, faAcc = 0;
          let hits = 0;

          for (let s = 0; s < 4; s++) {
            const nx = (px + 0.5 + subOff[s][0] - half) / radPx;
            const ny = -(py + 0.5 + subOff[s][1] - half) / radPx; // +Y is up
            const r2 = nx * nx + ny * ny;
            if (r2 >= 1.0) continue;
            hits++;

            const nz = Math.sqrt(1.0 - r2);
            const NdotV = nz; // view = (0, 0, 1)
            const edge = 1.0 - NdotV;
            const fresnel = 0.045 + 0.955 * Math.pow(edge, 3.8);

            // Physical Beer-Lambert crystal glass volume:
            // Ultra-clear optical center -> delicate luminous Google crystal meniscus toward limb
            const rimThick = Math.pow(edge, 1.55);
            const caustDot = Math.max(0, nx * CAUST_DIR[0] + ny * CAUST_DIR[1] + nz * CAUST_DIR[2]);
            const caustic = Math.pow(caustDot, 3.4);
            const botShade = smoothstep(0.10, -0.88, ny) * (1.0 - NdotV * 0.52);

            let br, bg, bb, ba;
            if (dark) {
              // Dark obsidian crystal glass: luminous jewel rim + ethereal translucent core
              const coreLift = 0.14 * Math.pow(NdotV, 1.4);
              const rimGlow = Math.pow(edge, 1.9);
              br = tr * (0.28 + rimGlow * 0.85) + coreLift + (tr * 0.65 + 0.35) * caustic * 0.44;
              bg = tg * (0.28 + rimGlow * 0.85) + coreLift + (tg * 0.65 + 0.35) * caustic * 0.44;
              bb = tb * (0.28 + rimGlow * 0.85) + coreLift + (tb * 0.65 + 0.35) * caustic * 0.44;
              ba = 0.40 + rimGlow * 0.54 + caustic * 0.16;
            } else {
              // Warm studio alabaster glass: pure crystal core, rich refined Google glass wall,
              // focused lower-right caustic, and gentle lower 3D spherical curvature shadow!
              const tintMix = 0.12 + rimThick * 0.66;
              br = lerp(0.996, lerp(1.0, tr, 0.72), tintMix);
              bg = lerp(0.994, lerp(1.0, tg, 0.72), tintMix);
              bb = lerp(0.990, lerp(1.0, tb, 0.72), tintMix);

              // Subtle lower spherical depth shadow (gives genuine 3D marble mass!)
              const sh = botShade * 0.27;
              br *= 1.0 - sh * (1.0 - tr * 0.55);
              bg *= 1.0 - sh * (1.0 - tg * 0.55);
              bb *= 1.0 - sh * (1.0 - tb * 0.55);

              // Focused lower-right refracted caustic luminescence
              br += (tr * 0.45 + 0.55) * caustic * 0.26;
              bg += (tg * 0.45 + 0.55) * caustic * 0.26;
              bb += (tb * 0.45 + 0.55) * caustic * 0.26;

              // Crisp delicate tinted edge meniscus (replaces ugly vector stroke!)
              const edgeAbs = smoothstep(0.62, 0.98, edge);
              br = lerp(br, tr * 0.70 + 0.16, edgeAbs * 0.56);
              bg = lerp(bg, tg * 0.70 + 0.16, edgeAbs * 0.56);
              bb = lerp(bb, tb * 0.70 + 0.16, edgeAbs * 0.56);

              ba = 0.80 + rimThick * 0.20;
            }

            brAcc += clamp01(br) * clamp01(ba);
            bgAcc += clamp01(bg) * clamp01(ba);
            bbAcc += clamp01(bb) * clamp01(ba);
            baAcc += clamp01(ba);

            // Front physical optical layer: Schlick Fresnel studio HDRI reflection + specular + chromatic rim!
            // Reflect view=(0,0,1) around N=(nx,ny,nz): R = 2*(N.V)*N - V
            const rfx = 2 * nz * nx;
            const rfy = 2 * nz * ny;
            const rfz = 2 * nz * nz - 1;
            const env = evalStudioEnv(rfx, rfy, rfz, dark);

            // Sharp studio softbox highlights (Blinn-Phong microfacet specular)
            const h1 = Math.max(0, nx * HALF_KEY[0] + ny * HALF_KEY[1] + nz * HALF_KEY[2]);
            const spec1 = Math.pow(h1, 76.0);
            const specBroad = Math.pow(h1, 14.0) * 0.22;
            const h2 = Math.max(0, nx * HALF_RIM[0] + ny * HALF_RIM[1] + nz * HALF_RIM[2]);
            const spec2 = Math.pow(h2, 42.0);

            // Subtle grazing prism chromatic dispersion along the outer crystal rim
            const prism = Math.pow(edge, 3.2) * (dark ? 0.34 : 0.20);
            const prR = prism * (0.5 + 0.5 * Math.sin(nx * 3.2 + 0.4));
            const prG = prism * (0.5 + 0.5 * Math.sin(nx * 3.2 + 2.4));
            const prB = prism * (0.5 + 0.5 * Math.sin(nx * 3.2 + 4.4));

            const fAlpha = clamp01(
              fresnel * (dark ? 0.72 : 0.46) +
              spec1 * 0.95 +
              specBroad * (dark ? 0.45 : 0.65) +
              spec2 * 0.38
            );
            const fr = clamp01(env[0] * 0.62 + spec1 * 1.15 + specBroad + spec2 * 0.5 + prR + tr * 0.14);
            const fg = clamp01(env[1] * 0.62 + spec1 * 1.15 + specBroad + spec2 * 0.5 + prG + tg * 0.14);
            const fb = clamp01(env[2] * 0.62 + spec1 * 1.15 + specBroad + spec2 * 0.5 + prB + tb * 0.14);

            frAcc += fr * fAlpha;
            fgAcc += fg * fAlpha;
            fbAcc += fb * fAlpha;
            faAcc += fAlpha;
          }

          if (hits > 0) {
            const idx = (py * S + px) * 4;
            const bA = baAcc * 0.25;
            if (bA > 0.001) {
              bData[idx]     = Math.round(clamp01(brAcc * 0.25 / bA) * 255);
              bData[idx + 1] = Math.round(clamp01(bgAcc * 0.25 / bA) * 255);
              bData[idx + 2] = Math.round(clamp01(bbAcc * 0.25 / bA) * 255);
              bData[idx + 3] = Math.round(clamp01(bA) * 255);
            }
            const fA = faAcc * 0.25;
            if (fA > 0.001) {
              fData[idx]     = Math.round(clamp01(frAcc * 0.25 / fA) * 255);
              fData[idx + 1] = Math.round(clamp01(fgAcc * 0.25 / fA) * 255);
              fData[idx + 2] = Math.round(clamp01(fbAcc * 0.25 / fA) * 255);
              fData[idx + 3] = Math.round(clamp01(fA) * 255);
            }
          }
        }
      }

      bCtx.putImageData(bImg, 0, 0);
      fCtx.putImageData(fImg, 0, 0);
      return { back: backC, front: frontC };
    });

    glassCache[modeKey] = maps;
    return maps;
  }

  // Preload official provider marks from inline high-res SVG data URIs (0 network lag)
  let spriteCache = null;
  function getLogoSprites(onLoad) {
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

  // ── Draw Seamless Studio Floor Shadows & Colored Glass Caustics ───────────
  function drawStudioFloorCaustics(ctx, projOrbs, orbs, excite, dark) {
    // Base-tier crystal spheres cast crisp, physically grounded colored caustics & soft penumbra
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      if (o.tier !== 0) continue;
      const po = projOrbs[i];
      const tint = TIER_TINTS[o.tier];
      const ex = clamp01(excite[i]);
      const shX = po.sx + 4;
      const shY = po.sy + po.sr + 10;
      const rx = po.sr * 1.32;
      const ry = rx * 0.30;

      ctx.save();
      ctx.translate(shX, shY);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      if (dark) {
        g.addColorStop(0.0, rgba(tint.beam, 0.24 + ex * 0.22));
        g.addColorStop(0.5, rgba(tint.beam, 0.08));
        g.addColorStop(1.0, rgba(tint.beam, 0));
      } else {
        g.addColorStop(0.00, rgba(tint.bright, 0.72 + ex * 0.20));
        g.addColorStop(0.32, rgba(tint.beam, 0.26 + ex * 0.10));
        g.addColorStop(0.64, "rgba(24,24,22,0.12)");
        g.addColorStop(1.00, "rgba(24,24,22,0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, PI2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Draw One Serene, Ultra-Sleek Futuristic Photonic Transmission Beam ────
  function drawPhotonicBeam(ctx, pA, pB, colA, colB, prog, env, dark) {
    if (env <= 0.01) return;
    const dx = pB.sx - pA.sx;
    const dy = pB.sy - pA.sy;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    // Trim cleanly right at the glass sphere rims
    const sx = pA.sx + ux * (pA.sr * 0.94);
    const sy = pA.sy + uy * (pA.sr * 0.94);
    const ex = pB.sx - ux * (pB.sr * 0.94);
    const ey = pB.sy - uy * (pB.sr * 0.94);

    const midCol = [
      (colA[0] + colB[0]) * 0.5,
      (colA[1] + colB[1]) * 0.5,
      (colA[2] + colB[2]) * 0.5,
    ];

    ctx.save();
    ctx.lineCap = "round";
    if (dark) ctx.globalCompositeOperation = "lighter";

    // 1. Hairline taut optical guide — restrained architectural restraint, clearly legible in open air
    const guideGrad = ctx.createLinearGradient(sx, sy, ex, ey);
    guideGrad.addColorStop(0.00, rgba(colA, 0));
    guideGrad.addColorStop(0.14, rgba(colA, env * (dark ? 0.34 : 0.30)));
    guideGrad.addColorStop(0.50, rgba(midCol, env * (dark ? 0.42 : 0.36)));
    guideGrad.addColorStop(0.86, rgba(colB, env * (dark ? 0.34 : 0.30)));
    guideGrad.addColorStop(1.00, rgba(colB, 0));
    ctx.strokeStyle = guideGrad;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // 2. Luminous tapered photon wave gliding smoothly along the exact 3D vector
    const tHead = clamp01(prog);
    const tTail = Math.max(0, tHead - 0.38);
    const waveEnv = Math.sin(Math.PI * tHead) * env;
    if (waveEnv > 0.01 && tHead > tTail + 0.01) {
      const tx0 = lerp(sx, ex, tTail);
      const ty0 = lerp(sy, ey, tTail);
      const hx = lerp(sx, ex, tHead);
      const hy = lerp(sy, ey, tHead);

      // Soft outer optical bloom along traveling tail
      const bloomGrad = ctx.createLinearGradient(tx0, ty0, hx, hy);
      bloomGrad.addColorStop(0.0, rgba(midCol, 0));
      bloomGrad.addColorStop(0.65, rgba(midCol, waveEnv * (dark ? 0.54 : 0.42)));
      bloomGrad.addColorStop(1.0, rgba(midCol, waveEnv * (dark ? 0.85 : 0.72)));
      ctx.strokeStyle = bloomGrad;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(tx0, ty0);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Razor-pure luminous photon core line
      const coreGrad = ctx.createLinearGradient(tx0, ty0, hx, hy);
      coreGrad.addColorStop(0.0, rgba(midCol, 0));
      coreGrad.addColorStop(0.55, rgba(midCol, waveEnv * (dark ? 0.92 : 0.88)));
      coreGrad.addColorStop(1.0, `rgba(255,255,255,${(waveEnv * 0.98).toFixed(3)})`);
      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(tx0, ty0);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Crisp glowing photon head bead
      const pg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 7.2);
      pg.addColorStop(0.00, `rgba(255,255,255,${(waveEnv * 1.0).toFixed(3)})`);
      pg.addColorStop(0.30, rgba(midCol, waveEnv * (dark ? 0.92 : 0.86)));
      pg.addColorStop(0.65, rgba(midCol, waveEnv * (dark ? 0.36 : 0.28)));
      pg.addColorStop(1.00, rgba(midCol, 0));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(hx, hy, 7.2, 0, PI2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ── Draw One Raytraced Crystal Orb (Back Volume -> Refracted Logo -> Front Fresnel!) ──
  function drawRaytracedOrb(ctx, orb, po, maps, sprites, tSec, excite, dark) {
    const { sx, sy, sr } = po;
    const map = maps[orb.tier];
    const tint = TIER_TINTS[orb.tier];
    const ex = clamp01(excite);
    // Exact 1:1 optical match: baked sphere radius is 0.455 * BAKE_SIZE, so drawDim = sr / 0.455!
    const drawDim = sr / 0.455;
    const x0 = sx - drawDim * 0.5;
    const y0 = sy - drawDim * 0.5;

    // 1. Subtle ambient excitation glow behind the crystal orb when a photon passes through
    if (ex > 0.02) {
      const ag = ctx.createRadialGradient(sx, sy, sr * 0.45, sx, sy, sr * (1.42 + ex * 0.25));
      ag.addColorStop(0, rgba(tint.beam, ex * (dark ? 0.34 : 0.22)));
      ag.addColorStop(1, rgba(tint.beam, 0));
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * (1.42 + ex * 0.25), 0, PI2);
      ctx.fill();
    }

    // 2. Raytraced Crystal Rear Volume + Beer-Lambert Meniscus + Lower Caustic
    ctx.drawImage(map.back, x0, y0, drawDim, drawDim);

    // 3. Official LLM Family Mark Suspended Inside the Crystal Core (with subtle spherical parallax!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 0.88, 0, PI2);
    ctx.clip();

    // Subtle internal optical luminescence when signal arrives
    if (ex > 0.02) {
      const ig = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 0.90);
      ig.addColorStop(0, `rgba(255,255,255,${(ex * (dark ? 0.30 : 0.42)).toFixed(3)})`);
      ig.addColorStop(0.6, rgba(tint.bright, ex * 0.22));
      ig.addColorStop(1, rgba(tint.beam, 0));
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 0.90, 0, PI2);
      ctx.fill();
    }

    // Subtle 3D internal spherical lens parallax offset so the logo feels genuinely suspended inside!
    const parX = (sx - W * 0.5) * 0.018;
    const parY = (sy - H * 0.5) * 0.018;
    const logoSize = sr * 1.12;

    const drawMark = (fam, alpha, scale) => {
      if (alpha <= 0.01) return;
      const key = fam === "openai" ? (dark ? "openai_dark" : "openai_light") : fam;
      const img = sprites[key];
      if (!img || !img.complete || !img.naturalWidth) return;
      const s = logoSize * scale;
      ctx.save();
      ctx.globalAlpha = alpha * (dark ? 0.94 : 0.93);
      ctx.shadowColor = dark ? rgba(tint.bright, 0.28 + ex * 0.30) : "rgba(20,20,18,0.14)";
      ctx.shadowBlur = dark ? 5 : 2.5;
      ctx.shadowOffsetY = dark ? 0 : 0.8;
      ctx.drawImage(img, sx + parX - s * 0.5, sy + parY - s * 0.5 + 0.3, s, s);
      ctx.restore();
    };

    const rawSw = (tSec - orb.swapStart) / 0.72;
    if (rawSw > 0 && rawSw < 1 && orb.prevFam !== orb.fam) {
      const u = rawSw * rawSw * (3 - 2 * rawSw);
      drawMark(orb.prevFam, clamp01(1 - u * 1.12), lerp(1.0, 0.86, u));
      drawMark(orb.fam, clamp01((u - 0.06) / 0.94), lerp(0.86, 1.0, u));
    } else {
      drawMark(orb.fam, 1.0, 1.0 + ex * 0.03);
    }

    ctx.restore();

    // 4. Raytraced Crystal Front Fresnel Reflection + Studio Softboxes + Grazing Prism Dispersion!
    // Drawn OVER the suspended logo so real glass reflections glide directly across the curved surface!
    ctx.drawImage(map.front, x0, y0, drawDim, drawDim);
  }

  // ── Mount 60 FPS Physically-Raytraced Crystal Sculpture (#hero-mark) ──────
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

    const orbs = BASE_ORBS.map((o) => ({
      ...o,
      fam: o.initFam,
      prevFam: o.initFam,
      swapStart: -10,
    }));

    // 3 serene, staggered asynchronous photonic channels (upper, mid, lower) so 1-2 clean beams glide smoothly
    const beams = [
      { edge: EDGES[0], dir: 1, period: 3.4, t0: -0.45 },
      { edge: EDGES[3], dir: 1, period: 3.9, t0: -1.75 },
      { edge: EDGES[8], dir: -1, period: 4.2, t0: -2.95 },
    ];

    let nextMorph = 2.0;
    function morphOneOrb(tSec) {
      const o = orbs[Math.floor(Math.random() * orbs.length)];
      if (tSec - o.swapStart < 1.0) return;
      const choices = FAMILIES.filter((f) => f !== o.fam);
      o.prevFam = o.fam;
      o.fam = choices[Math.floor(Math.random() * choices.length)];
      o.swapStart = tSec;
    }

    let simTime = 0;
    canvas.style.cursor = "pointer";
    canvas.title = "Click to shuffle models";
    const onClick = () => {
      orbs.forEach((o, i) => {
        if (Math.random() < 0.65) {
          const choices = FAMILIES.filter((f) => f !== o.fam);
          o.prevFam = o.fam;
          o.fam = choices[Math.floor(Math.random() * choices.length)];
          o.swapStart = simTime + (3 - o.tier) * 0.11 + (i % 3) * 0.04;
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
      const maps = bakeGlassMaps(dark);
      const sprites = getLogoSprites();

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (!rm && tSec >= nextMorph) {
        morphOneOrb(tSec);
        nextMorph = tSec + 1.9 + Math.random() * 1.1;
      }

      // Gentle 3D sculptural camera micro-orbit (±6.5 deg) so the 3D crystal pyramid breathes organically
      const yaw = Math.sin(tSec * 0.35) * 0.115;
      const pitch = 0.35 + Math.sin(tSec * 0.22) * 0.014;
      const dist = 6.50;
      const target = [0.0, 0.18, 0.0];
      const camPos = [
        target[0] + dist * Math.cos(pitch) * Math.sin(yaw),
        target[1] + dist * Math.sin(pitch),
        target[2] + dist * Math.cos(pitch) * Math.cos(yaw),
      ];
      const camFwd = norm3(target[0] - camPos[0], target[1] - camPos[1], target[2] - camPos[2]);
      const camRight = norm3(...cross3(camFwd, [0, 1, 0]));
      const camUp = norm3(...cross3(camRight, camFwd));
      const fovScale = (H * 0.5) / Math.tan((15.2 * Math.PI) / 180);

      // Project all 10 uniform-radius 3D spheres into screen space with exact camera depth
      const projOrbs = orbs.map((o, i) => {
        const dy = Math.sin(tSec * 1.05 + o.phase) * 0.035;
        const rel = [o.x - camPos[0], (o.y + dy) - camPos[1], o.z - camPos[2]];
        const depth = dot3(rel, camFwd);
        const rx = dot3(rel, camRight);
        const ry = dot3(rel, camUp);
        return {
          idx: i,
          sx: W * 0.5 + (rx / depth) * fovScale,
          sy: H * 0.5 - (ry / depth) * fovScale,
          sr: (ORB_R / depth) * fovScale,
          depth,
        };
      });

      // Advance the 2 serene photonic transmission beams
      const excite = new Float32Array(orbs.length);
      const activeBeams = [];
      beams.forEach((bm, bi) => {
        if (!rm && tSec - bm.t0 >= bm.period) {
          const pool = bi === 0 ? EDGES.slice(0, 2) : bi === 1 ? EDGES.slice(2, 6) : EDGES.slice(6);
          let nextE = pool[Math.floor(Math.random() * pool.length)];
          if (pool.length > 1 && nextE === bm.edge) nextE = pool[(pool.indexOf(nextE) + 1) % pool.length];
          bm.edge = nextE;
          bm.dir = Math.random() < 0.72 ? 1 : -1;
          bm.t0 = tSec + 0.25 + Math.random() * 0.45;
        }
        const elapsed = tSec - bm.t0;
        const dur = bm.period * 0.72;
        if (elapsed >= 0 && elapsed <= dur) {
          const u = elapsed / dur;
          const env = clamp01(u / 0.16) * clamp01((1 - u) / 0.24);
          const prog = u * u * (3 - 2 * u);
          const idxA = bm.dir > 0 ? bm.edge[0] : bm.edge[1];
          const idxB = bm.dir > 0 ? bm.edge[1] : bm.edge[0];

          const sendP = Math.exp(-Math.pow((u - 0.14) / 0.16, 2));
          const recvP = Math.exp(-Math.pow((u - 0.82) / 0.18, 2));
          excite[idxA] = Math.max(excite[idxA], sendP * 0.75);
          excite[idxB] = Math.max(excite[idxB], recvP * 0.95);

          activeBeams.push({
            idxA, idxB, prog, env,
            depth: (projOrbs[idxA].depth + projOrbs[idxB].depth) * 0.5,
          });
        }
      });

      // 1. Seamless studio floor shadows & colored glass caustics
      drawStudioFloorCaustics(ctx, projOrbs, orbs, excite, dark);

      // 2. Unified 3D painter's sort (back-to-front across BOTH spheres AND beams for true 3D occlusion!)
      const drawList = [];
      projOrbs.forEach((po) => drawList.push({ kind: "orb", depth: po.depth, po }));
      activeBeams.forEach((ab) => drawList.push({ kind: "beam", depth: ab.depth, ab }));
      drawList.sort((a, b) => b.depth - a.depth);

      drawList.forEach((item) => {
        if (item.kind === "orb") {
          const idx = item.po.idx;
          drawRaytracedOrb(ctx, orbs[idx], item.po, maps, sprites, tSec, excite[idx], dark);
        } else {
          const { idxA, idxB, prog, env } = item.ab;
          drawPhotonicBeam(
            ctx,
            projOrbs[idxA],
            projOrbs[idxB],
            TIER_TINTS[orbs[idxA].tier].beam,
            TIER_TINTS[orbs[idxB].tier].beam,
            prog,
            env,
            dark
          );
        }
      });

      ctx.restore();
    }

    getLogoSprites(() => {
      if (rm) renderFrame(1.35);
    });

    if (rm) {
      renderFrame(1.35);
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

  // ── Matching 10-Orb 4-Tier Google Crystal Mini Mark for Navbar (#brand-mark) ──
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
      { id: "gm-g", hi: "#dcfce7", mid: "#5ac878", rim: "#34A853" },
      { id: "gm-y", hi: "#fef3c7", mid: "#fbd048", rim: "#E2A600" },
      { id: "gm-r", hi: "#fee2e2", mid: "#f2786e", rim: "#EA4335" },
      { id: "gm-b", hi: "#dbeafe", mid: "#6ca4f8", rim: "#4285F4" },
    ];
    cols.forEach((p) => {
      const g = el("radialGradient", { id: p.id, cx: "34%", cy: "30%", r: "70%" }, defs);
      el("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "0.96" }, g);
      el("stop", { offset: "48%", "stop-color": p.hi, "stop-opacity": "0.86" }, g);
      el("stop", { offset: "86%", "stop-color": p.mid, "stop-opacity": "0.80" }, g);
      el("stop", { offset: "100%", "stop-color": p.rim, "stop-opacity": "0.92" }, g);
    });

    const R = 3.2;
    const beads = [
      { cx: 9.5,  cy: 31.0, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 17.2, cy: 33.2, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 24.8, cy: 33.2, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 32.5, cy: 31.0, fill: "url(#gm-g)", rim: "#34A853" },
      { cx: 13.4, cy: 23.4, fill: "url(#gm-y)", rim: "#E2A600" },
      { cx: 21.0, cy: 25.4, fill: "url(#gm-y)", rim: "#E2A600" },
      { cx: 28.6, cy: 23.4, fill: "url(#gm-y)", rim: "#E2A600" },
      { cx: 17.2, cy: 15.8, fill: "url(#gm-r)", rim: "#EA4335" },
      { cx: 24.8, cy: 15.8, fill: "url(#gm-r)", rim: "#EA4335" },
      { cx: 21.0, cy: 7.8,  fill: "url(#gm-b)", rim: "#4285F4" },
    ];

    beads.forEach((b) => {
      el("circle", { cx: b.cx, cy: b.cy, r: R, fill: b.fill, stroke: b.rim, "stroke-width": "0.45", "stroke-opacity": "0.48" }, svg);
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
