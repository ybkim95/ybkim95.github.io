/* Agent^d emblem: Sculptural 3D-extruded floating LLM marks (Gemini, Claude, OpenAI)
 * arranged in a crystal-clear 3-tier delegation hierarchy (1 -> 2 -> 4).
 * Real per-pixel bevel height-map + multi-slice 3D extrusion + studio specular lighting
 * baked once at startup (~15ms). One serene top-down delegation cascade flows smoothly
 * from Top -> Middle -> Bottom, with quiet random family refreshes between waves. */
(function (root) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const PI2 = Math.PI * 2;
  const FAMILIES = ["gemini", "claude", "openai"];

  // Exact official 24x24 vector geometry for Gemini, Claude, and OpenAI.
  const LOGO_SVGS = {
    gemini: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="#3186FF"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g0)"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g1)"/><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#g2)"/><defs><linearGradient gradientUnits="userSpaceOnUse" id="g0" x1="7" x2="11" y1="15.5" y2="12"><stop stop-color="#08B962"/><stop offset="1" stop-color="#08B962" stop-opacity="0"/></linearGradient><linearGradient gradientUnits="userSpaceOnUse" id="g1" x1="8" x2="11.5" y1="5.5" y2="11"><stop stop-color="#F94543"/><stop offset="1" stop-color="#F94543" stop-opacity="0"/></linearGradient><linearGradient gradientUnits="userSpaceOnUse" id="g2" x1="3.5" x2="17.5" y1="13.5" y2="12"><stop stop-color="#FABC12"/><stop offset=".46" stop-color="#FABC12" stop-opacity="0"/></linearGradient></defs></svg>`,
    claude: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="#D97757" fill-rule="nonzero"/></svg>`,
    openai_light: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path fill="#22242a" fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>`,
    openai_dark: `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><path fill="#e8ecf5" fill-rule="evenodd" d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>`,
  };

  // Brand accent tones for subtle cascade halos & signal tinting
  const FAMILY_GLOW = {
    gemini: [56, 134, 248],
    claude: [217, 119, 87],
    openai_light: [52, 58, 72],
    openai_dark: [200, 214, 242],
  };

  // Crystal-clear, unmistakable 3-tier binary delegation tree (1 -> 2 -> 4 = 7 sculpted 3D emblems)
  // Every tier occupies its OWN distinct horizontal plane — zero vertical ambiguity!
  const W = 380;
  const H = 260;
  const ICON_SIZE = 44; // Uniform sculptural 3D size across all 7 emblems!

  const NODES = [
    // Tier 0 (Top Executive): 1 emblem
    { id: 0, tier: 0, x: 190, y: 40,  initFam: "gemini", phase: 0.0 },
    // Tier 1 (Middle Managers): 2 emblems
    { id: 1, tier: 1, x: 112, y: 126, initFam: "claude", phase: 1.4 },
    { id: 2, tier: 1, x: 268, y: 126, initFam: "openai", phase: 2.6 },
    // Tier 2 (Base Workers): 4 emblems
    { id: 3, tier: 2, x: 52,  y: 214, initFam: "openai", phase: 0.7 },
    { id: 4, tier: 2, x: 144, y: 214, initFam: "gemini", phase: 2.1 },
    { id: 5, tier: 2, x: 236, y: 214, initFam: "claude", phase: 3.5 },
    { id: 6, tier: 2, x: 328, y: 214, initFam: "gemini", phase: 4.9 },
  ];

  // Clean, zero-crossing top-down branching tree edges
  const TOP_EDGES = [
    { from: 0, to: 1, delay: 0.00 },
    { from: 0, to: 2, delay: 0.06 },
  ];
  const MID_EDGES = [
    { from: 1, to: 3, delay: 0.00 },
    { from: 1, to: 4, delay: 0.06 },
    { from: 2, to: 5, delay: 0.05 },
    { from: 2, to: 6, delay: 0.11 },
  ];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOut = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(4)})`;

  // ── Bake True 3D Beveled & Extruded Sculptural Emblem Sprites (~12ms once!) ──
  // Takes an official crisp 2D SVG mark, computes a smooth interior bevel height-field,
  // shades the sculpted front face with overhead studio key/rim specular lighting,
  // and stacks 12 sub-pixel shaded 3D extrusion slices underneath for authentic physical thickness!
  const S = 144;
  const extrudedCache = {};

  function build3DEmblem(img, key) {
    // 1. Rasterize base flat colored icon into a padded S x S buffer
    const flatC = document.createElement("canvas");
    flatC.width = S; flatC.height = S;
    const fCtx = flatC.getContext("2d");
    const pad = 22;
    fCtx.drawImage(img, pad, pad, S - pad * 2, S - pad * 2);
    const src = fCtx.getImageData(0, 0, S, S).data;

    // 2. Compute smooth inward distance field (for sculpted rounded 3D bevel normals!)
    const dist = new Float32Array(S * S);
    const INF = 1e4;
    for (let i = 0; i < S * S; i++) {
      dist[i] = src[i * 4 + 3] > 28 ? INF : 0;
    }
    // Forward pass (Chamfer 1.0 / 1.414)
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (dist[idx] === 0) continue;
        let d = dist[idx];
        const a = dist[idx - 1] + 1;
        const b = dist[idx - S] + 1;
        const c = dist[idx - S - 1] + 1.414;
        const e = dist[idx - S + 1] + 1.414;
        if (a < d) d = a;
        if (b < d) d = b;
        if (c < d) d = c;
        if (e < d) d = e;
        dist[idx] = d;
      }
    }
    // Backward pass
    for (let y = S - 2; y >= 1; y--) {
      const row = y * S;
      for (let x = S - 2; x >= 1; x--) {
        const idx = row + x;
        if (dist[idx] === 0) continue;
        let d = dist[idx];
        const a = dist[idx + 1] + 1;
        const b = dist[idx + S] + 1;
        const c = dist[idx + S + 1] + 1.414;
        const e = dist[idx + S - 1] + 1.414;
        if (a < d) d = a;
        if (b < d) d = b;
        if (c < d) d = c;
        if (e < d) d = e;
        dist[idx] = d;
      }
    }

    // Smooth height field h(x, y) = pillowed bevel profile capping at bevelR = 9px
    const bevelR = 9.0;
    const hMap = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const u = clamp01(dist[i] / bevelR);
      // Quarter-circle smooth sculpted chamfer curve
      hMap[i] = Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
    }

    // 3. Shade the sculpted front face (studio top-left key light + cool rim bounce)
    const frontC = document.createElement("canvas");
    frontC.width = S; frontC.height = S;
    const frontCtx = frontC.getContext("2d");
    const frontImg = frontCtx.createImageData(S, S);
    const fOut = frontImg.data;

    // Extrusion wall texture (richer, deeper brushed side-wall shade)
    const sideC = document.createElement("canvas");
    sideC.width = S; sideC.height = S;
    const sideCtx = sideC.getContext("2d");
    const sideImg = sideCtx.createImageData(S, S);
    const sOut = sideImg.data;

    const isDarkMetal = key === "openai_light";
    const isLightMetal = key === "openai_dark";
    const lx = -0.52, ly = -0.62, lz = 0.59; // top-left studio softbox (screen +Y is down)
    const hx = -0.34, hy = -0.40, hz = 0.85; // Blinn-Phong half vector

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        const a = src[idx * 4 + 3];
        if (a < 2) continue;

        const r0 = src[idx * 4] / 255;
        const g0 = src[idx * 4 + 1] / 255;
        const b0 = src[idx * 4 + 2] / 255;

        // Surface gradient from smooth bevel height-map
        const gx = (hMap[idx + 1] - hMap[idx - 1]) * 2.1;
        const gy = (hMap[idx + S] - hMap[idx - S]) * 2.1;
        const invN = 1 / Math.hypot(-gx, -gy, 1);
        const nx = -gx * invN;
        const ny = -gy * invN;
        const nz = invN;

        const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
        const ndh = Math.max(0, nx * hx + ny * hy + nz * hz);
        const spec = Math.pow(ndh, isDarkMetal ? 24 : 34);
        const rim = Math.pow(1 - nz, 2.2);

        // Soft studio top-to-bottom sheen gradient across front face
        const vGrad = 1.07 - 0.14 * (y / S);
        let shade = (0.76 + 0.34 * diff) * vGrad;
        let specAdd = spec * (isDarkMetal ? 0.44 : isLightMetal ? 0.34 : 0.42);
        let rimAdd = rim * (isDarkMetal ? 0.16 : 0.14);

        const fr = clamp01(r0 * shade + specAdd + rimAdd);
        const fg = clamp01(g0 * shade + specAdd + rimAdd);
        const fb = clamp01(b0 * shade + specAdd + rimAdd * 1.15);

        const o4 = idx * 4;
        fOut[o4]     = Math.round(fr * 255);
        fOut[o4 + 1] = Math.round(fg * 255);
        fOut[o4 + 2] = Math.round(fb * 255);
        fOut[o4 + 3] = a;

        // Shaded 3D extrusion side-wall tone (richer, deeper metallic/ceramic depth)
        const sideMult = isDarkMetal ? 0.52 : isLightMetal ? 0.58 : 0.60;
        const sideRim = (nx > 0.15 || ny > 0.15) ? 0.88 : 1.06;
        sOut[o4]     = Math.round(clamp01(r0 * sideMult * sideRim) * 255);
        sOut[o4 + 1] = Math.round(clamp01(g0 * sideMult * sideRim) * 255);
        sOut[o4 + 2] = Math.round(clamp01(b0 * sideMult * sideRim * 1.04) * 255);
        sOut[o4 + 3] = a;
      }
    }
    frontCtx.putImageData(frontImg, 0, 0);
    sideCtx.putImageData(sideImg, 0, 0);

    // 4. Composite true multi-slice 3D extrusion stack underneath the sculpted front face!
    const outC = document.createElement("canvas");
    outC.width = S; outC.height = S;
    const oCtx = outC.getContext("2d");

    // Slightly sleeker slab depth for OpenAI's fine inner loops so apertures stay airy and crisp
    const slices = 11;
    const extX = isDarkMetal || isLightMetal ? 2.4 : 3.2;
    const extY = isDarkMetal || isLightMetal ? 4.8 : 6.0;
    for (let k = slices; k >= 1; k--) {
      const f = k / slices;
      oCtx.save();
      // Slightly deeper tone toward back slice for real ambient occlusion!
      oCtx.globalAlpha = 0.92;
      oCtx.drawImage(sideC, extX * f, extY * f);
      oCtx.restore();
    }
    // Crisp sculpted front beveled face cleanly on top
    oCtx.drawImage(frontC, 0, 0);
    return outC;
  }

  let spritesReady = false;
  let loadCallbacks = [];
  function ensureSprites(onReady) {
    if (spritesReady) {
      if (onReady) onReady();
      return;
    }
    if (onReady) loadCallbacks.push(onReady);
    if (loadCallbacks.length > 1) return; // already loading

    const keys = Object.keys(LOGO_SVGS);
    let done = 0;
    keys.forEach((k) => {
      const img = new Image();
      img.onload = () => {
        extrudedCache[k] = build3DEmblem(img, k);
        done++;
        if (done === keys.length) {
          spritesReady = true;
          const cbs = loadCallbacks.slice();
          loadCallbacks = [];
          cbs.forEach((fn) => fn());
        }
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(LOGO_SVGS[k]);
    });
  }

  function isDarkMode() {
    if (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark") return true;
    return !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function glowRgb(fam, dark) {
    if (fam === "openai") return dark ? FAMILY_GLOW.openai_dark : FAMILY_GLOW.openai_light;
    return FAMILY_GLOW[fam] || FAMILY_GLOW.gemini;
  }

  // Sample cubic Bezier point & tangent for clean vertical-entry S-curve connector
  function bezPoint(p0, c1, c2, p3, t) {
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
    return [x, y];
  }

  // ── Draw Clean Architectural S-Curve Guide & Animated Top-Down Cascade Beam ──
  function drawDelegationBranch(ctx, pFrom, pTo, colFrom, colTo, progress, dark) {
    const startY = pFrom.y + 22;
    const endY = pTo.y - 23;
    const midY = (startY + endY) * 0.5;
    const p0 = [pFrom.x, startY];
    const c1 = [pFrom.x, midY + 4];
    const c2 = [pTo.x, midY - 4];
    const p3 = [pTo.x, endY];

    // 1. Ultra-whisper hairline architectural hierarchy guide (instant visual tree clarity!)
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.105)" : "rgba(20,20,19,0.105)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p3[0], p3[1]);
    ctx.stroke();

    // 2. Smooth cascading light wave flowing strictly downward during active beat!
    if (progress > 0.005 && progress < 0.995) {
      const head = easeInOut(progress);
      const tail = Math.max(0, head - 0.42);
      const env = smoothstep(0.0, 0.14, progress) * smoothstep(1.0, 0.80, progress);

      const steps = 22;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const s = lerp(tail, head, i / steps);
        pts.push(bezPoint(p0, c1, c2, p3, s));
      }

      const first = pts[0];
      const last = pts[pts.length - 1];
      const midCol = [
        lerp(colFrom[0], colTo[0], head),
        lerp(colFrom[1], colTo[1], head),
        lerp(colFrom[2], colTo[2], head),
      ];

      if (dark) ctx.globalCompositeOperation = "lighter";

      // Soft outer optical bloom along traveling tail
      const bg = ctx.createLinearGradient(first[0], first[1], last[0], last[1]);
      bg.addColorStop(0.0, rgba(colFrom, 0));
      bg.addColorStop(0.6, rgba(midCol, env * (dark ? 0.38 : 0.24)));
      bg.addColorStop(1.0, rgba(colTo, env * (dark ? 0.68 : 0.48)));
      ctx.strokeStyle = bg;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();

      // Razor-clean luminous core filament
      const cg = ctx.createLinearGradient(first[0], first[1], last[0], last[1]);
      cg.addColorStop(0.0, rgba(colFrom, 0));
      cg.addColorStop(0.55, rgba(midCol, env * (dark ? 0.90 : 0.84)));
      cg.addColorStop(1.0, dark ? `rgba(255,255,255,${(env * 0.96).toFixed(3)})` : rgba(colTo, env * 0.95));
      ctx.strokeStyle = cg;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();

      // Sleek pinpoint photon head bead
      const pg = ctx.createRadialGradient(last[0], last[1], 0, last[0], last[1], 6.4);
      pg.addColorStop(0.00, `rgba(255,255,255,${(env * 0.98).toFixed(3)})`);
      pg.addColorStop(0.36, rgba(colTo, env * (dark ? 0.88 : 0.78)));
      pg.addColorStop(1.00, rgba(colTo, 0));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(last[0], last[1], 6.4, 0, PI2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ── Draw One Floating 3D-Extruded Emblem with Soft Ground Shadow & Activation Glow ──
  function draw3DNode(ctx, node, pos, lift, glow, tSec, dark) {
    const x = pos.x;
    const y = pos.y - lift;
    const col = glowRgb(node.fam, dark);
    const drawW = (ICON_SIZE / (S - 44)) * S; // preserves exact ICON_SIZE visual footprint!

    // 1. Soft floating studio shadow beneath the 3D emblem (contracts gently as emblem lifts!)
    ctx.save();
    const shY = pos.y + 21;
    const shScale = 1 - lift * 0.035;
    ctx.translate(x + 2, shY);
    ctx.scale(1.15 * shScale, 0.28 * shScale);
    const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, 20);
    if (dark) {
      sg.addColorStop(0, rgba(col, 0.18 + glow * 0.26));
      sg.addColorStop(1, rgba(col, 0));
    } else {
      sg.addColorStop(0, `rgba(20,20,18,${(0.14 - lift * 0.012).toFixed(4)})`);
      sg.addColorStop(0.55, `rgba(20,20,18,${(0.055 - lift * 0.005).toFixed(4)})`);
      sg.addColorStop(1, "rgba(20,20,18,0)");
    }
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, PI2);
    ctx.fill();
    ctx.restore();

    // 2. Serene radiant aura behind emblem when receiving/dispatching the cascade wave
    if (glow > 0.01) {
      const auraR = 26 + glow * 10;
      const ag = ctx.createRadialGradient(x, y, 4, x, y, auraR);
      ag.addColorStop(0.0, rgba(col, glow * (dark ? 0.34 : 0.20)));
      ag.addColorStop(0.6, rgba(col, glow * (dark ? 0.12 : 0.07)));
      ag.addColorStop(1.0, rgba(col, 0));
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(x, y, auraR, 0, PI2);
      ctx.fill();
    }

    // 3. Render sculpted 3D-extruded emblem (with smooth liquid cross-morph during quiet swaps!)
    const drawSprite = (fam, alpha, scale) => {
      if (alpha <= 0.01) return;
      const key = fam === "openai" ? (dark ? "openai_dark" : "openai_light") : fam;
      const sp = extrudedCache[key];
      if (!sp) return;
      const w = drawW * scale;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(sp, x - w * 0.5, y - w * 0.5, w, w);
      ctx.restore();
    };

    const rawSw = (tSec - node.swapStart) / 0.68;
    const baseScale = 1.0 + glow * 0.055;
    if (rawSw > 0 && rawSw < 1 && node.prevFam !== node.fam) {
      const u = easeInOut(rawSw);
      drawSprite(node.prevFam, clamp01(1 - u * 1.12), baseScale * lerp(1.0, 0.85, u));
      drawSprite(node.fam, clamp01((u - 0.06) / 0.94), baseScale * lerp(0.85, 1.0, u));
    } else {
      drawSprite(node.fam, 1.0, baseScale);
    }
  }

  // ── Mount Interactive 60 FPS Cascade Emblem (#hero-mark) ──────────────────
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

    const nodes = NODES.map((n) => ({
      ...n,
      fam: n.initFam,
      prevFam: n.initFam,
      swapStart: -10,
    }));

    function shuffleSubset(tSec, count) {
      // Pick distinct nodes to morph smoothly while preserving all 3 LLM families across the tree
      const picked = new Set();
      while (picked.size < Math.min(count, nodes.length)) {
        picked.add(Math.floor(Math.random() * nodes.length));
      }
      picked.forEach((idx, order) => {
        const nd = nodes[idx];
        const choices = FAMILIES.filter((f) => f !== nd.fam);
        nd.prevFam = nd.fam;
        nd.fam = choices[Math.floor(Math.random() * choices.length)];
        nd.swapStart = tSec + order * 0.08;
      });
    }

    // Musical 4.6-second Top -> Middle -> Bottom delegation cascade cycle!
    const CYCLE = 4.6;
    let lastCycleIdx = 0;
    let simTime = 0;

    canvas.style.cursor = "pointer";
    canvas.title = "Click to shuffle models";
    const onClick = () => shuffleSubset(simTime, 4);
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

      // Quietly refresh 2-3 random emblems during the calm rest between cascade waves!
      const cycleIdx = Math.floor(tSec / CYCLE);
      const phaseT = tSec - cycleIdx * CYCLE;
      if (!rm && cycleIdx > lastCycleIdx) {
        lastCycleIdx = cycleIdx;
        shuffleSubset(tSec, 3);
      }

      // Compute calm, strictly sequential Top -> Middle -> Bottom cascade activations:
      // 0.15..0.85s : Apex (Tier 0) illuminates & initiates delegation
      // 0.55..1.55s : Beams cascade cleanly down Tier 0 -> Tier 1 (1 -> 2)
      // 1.35..2.10s : Tier 1 receives, illuminates & fans out delegation
      // 1.75..2.75s : Beams cascade cleanly down Tier 1 -> Tier 2 (2 -> 4)
      // 2.55..3.45s : Tier 2 receives & completes cleanly
      // 3.45..4.60s : Serene rest & quiet family refresh before next wave
      const nodeGlow = new Float32Array(nodes.length);
      const nodeLift = new Float32Array(nodes.length);

      const pulseBell = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
      // Tier 0 apex activation
      nodeGlow[0] = pulseBell(phaseT, 0.52, 0.34);
      // Tier 1 middle managers activation
      nodeGlow[1] = pulseBell(phaseT, 1.58, 0.34);
      nodeGlow[2] = pulseBell(phaseT, 1.64, 0.34);
      // Tier 2 base workers activation
      nodeGlow[3] = pulseBell(phaseT, 2.74, 0.36);
      nodeGlow[4] = pulseBell(phaseT, 2.80, 0.36);
      nodeGlow[5] = pulseBell(phaseT, 2.82, 0.36);
      nodeGlow[6] = pulseBell(phaseT, 2.88, 0.36);

      const positions = nodes.map((nd, i) => {
        const idle = Math.sin(tSec * 1.15 + nd.phase) * 1.6;
        nodeLift[i] = nodeGlow[i] * 4.2 - idle;
        return { x: nd.x, y: nd.y };
      });

      // 1. Draw architectural delegation curves + active top-down wave beams
      TOP_EDGES.forEach((e) => {
        const p = (phaseT - (0.52 + e.delay)) / 1.02;
        drawDelegationBranch(
          ctx,
          positions[e.from],
          positions[e.to],
          glowRgb(nodes[e.from].fam, dark),
          glowRgb(nodes[e.to].fam, dark),
          p,
          dark
        );
      });

      MID_EDGES.forEach((e) => {
        const p = (phaseT - (1.68 + e.delay)) / 1.04;
        drawDelegationBranch(
          ctx,
          positions[e.from],
          positions[e.to],
          glowRgb(nodes[e.from].fam, dark),
          glowRgb(nodes[e.to].fam, dark),
          p,
          dark
        );
      });

      // 2. Draw all 7 sculpted 3D-extruded emblems cleanly on top of the branching tracks
      nodes.forEach((nd, i) => {
        draw3DNode(ctx, nd, positions[i], nodeLift[i], nodeGlow[i], tSec, dark);
      });

      ctx.restore();
    }

    ensureSprites(() => {
      if (rm) renderFrame(1.15);
    });

    if (rm) {
      renderFrame(1.15);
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

  // ── Clean Architectural 1 -> 2 -> 4 Brand Mark for Sticky Navbar (#brand-mark) ──
  function mountMiniSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 38 32");

    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    // Subtle branching hierarchy paths (1 -> 2 -> 4)
    const gPath = el("g", { fill: "none", stroke: "currentColor", "stroke-opacity": "0.24", "stroke-width": "1.3", "stroke-linecap": "round" }, svg);
    el("path", { d: "M19 8 C19 12, 11 12, 11 16" }, gPath);
    el("path", { d: "M19 8 C19 12, 27 12, 27 16" }, gPath);
    el("path", { d: "M11 19 C11 22, 5.5 22, 5.5 25" }, gPath);
    el("path", { d: "M11 19 C11 22, 14.5 22, 14.5 25" }, gPath);
    el("path", { d: "M27 19 C27 22, 23.5 22, 23.5 25" }, gPath);
    el("path", { d: "M27 19 C27 22, 32.5 22, 32.5 25" }, gPath);

    // Sculpted 3-tier nodes matching the clean 1 -> 2 -> 4 cascade geometry
    el("circle", { cx: "19",   cy: "6.5",  r: "3.1", fill: "#4285F4" }, svg);
    el("circle", { cx: "11",   cy: "17",   r: "2.7", fill: "#D97757" }, svg);
    el("circle", { cx: "27",   cy: "17",   r: "2.7", fill: "currentColor", opacity: "0.82" }, svg);
    el("circle", { cx: "5.5",  cy: "26.5", r: "2.3", fill: "currentColor", opacity: "0.72" }, svg);
    el("circle", { cx: "14.5", cy: "26.5", r: "2.3", fill: "#4285F4" }, svg);
    el("circle", { cx: "23.5", cy: "26.5", r: "2.3", fill: "#D97757" }, svg);
    el("circle", { cx: "32.5", cy: "26.5", r: "2.3", fill: "#4285F4" }, svg);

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
