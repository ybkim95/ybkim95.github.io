// Weight-Gym — DeepMind-inspired kinetic canvas logo (60fps, light/dark adaptive, reduced-motion safe)
// 5.2s smooth morph: misaligned coral/amber tensor lattice -> luminous cobalt diagnostic sweep -> aligned emerald-blue harmonic ribbon
(() => {
  const host = document.querySelector(".hero-logo");
  if (!host) return;
  const canvas = host.querySelector("canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mixRGB = (c1, c2, t) => {
    t = clamp(t);
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
  };

  // Google DeepMind inspired scientific palette
  const BLUE = [47, 111, 228];
  const CYAN = [14, 165, 233];
  const GREEN = [26, 147, 111];
  const CORAL = [224, 90, 58];
  const AMBER = [241, 186, 64];

  function isDark() {
    const dt = document.documentElement.dataset.theme;
    return dt === "dark" || (!dt && matchMedia("(prefers-color-scheme: dark)").matches);
  }

  // 3x3 tensor lattice coordinates (normalized -1..1)
  const nodes = [];
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      const damaged = (c === 1 && r <= 0) || (r === -1 && c === 0);
      nodes.push({
        r, c, damaged,
        dx: damaged ? (c * 18 + (r === -1 ? 10 : -14)) : 0,
        dy: damaged ? (-24 + c * 14) : 0,
        phase: (r + 1) * 1.1 + (c + 1) * 0.85,
      });
    }
  }

  function drawSpark(x, y, rad, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rad * 1.4);
    g.addColorStop(0, "rgba(108,154,240,0.95)");
    g.addColorStop(0.5, "rgba(14,165,233,0.45)");
    g.addColorStop(1, "rgba(14,165,233,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // 4-point crystalline Gemini/DeepMind star
    ctx.fillStyle = isDark() ? "#e8f0ff" : "#1d4ed8";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? rad : rad * 0.28;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function render(ms) {
    ctx.clearRect(0, 0, W, H);
    const dark = isDark();
    const PERIOD = 5600;
    const u = reduced ? 0.68 : ((ms % PERIOD) / PERIOD);

    // Phase timeline:
    // 0.00..0.24: stalled/misaligned (repair = 0)
    // 0.24..0.52: diagnostic scan sweeps across & repairs weights (repair: 0 -> 1)
    // 0.52..0.86: aligned harmonic flow (repair = 1)
    // 0.86..1.00: gentle reset to 0 for seamless loop
    let repair = 0;
    let scanAlpha = 0;
    let scanAngle = -Math.PI * 0.85;
    if (u < 0.22) {
      repair = 0;
    } else if (u < 0.52) {
      const s = (u - 0.22) / 0.30;
      repair = smooth(s);
      scanAlpha = Math.sin(s * Math.PI);
      scanAngle = lerp(-Math.PI * 0.9, Math.PI * 0.6, smooth(s));
    } else if (u < 0.86) {
      repair = 1;
    } else {
      repair = 1 - smooth((u - 0.86) / 0.14);
    }

    const R = W * 0.34;
    const spacing = W * 0.175;
    const tSec = ms / 1000;

    // 1. Subtle outer scientific orbit rings (DeepMind aesthetic)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tSec * 0.12);
    ctx.strokeStyle = dark ? "rgba(108,154,240,0.22)" : "rgba(47,111,228,0.18)";
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Flowing dual-tone harmonic ribbon behind lattice
    ctx.save();
    const ribGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    ribGrad.addColorStop(0, mixRGB(CORAL, BLUE, repair));
    ribGrad.addColorStop(0.52, mixRGB(AMBER, CYAN, repair));
    ribGrad.addColorStop(1, mixRGB(BLUE, GREEN, repair));
    ctx.strokeStyle = ribGrad;
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.globalAlpha = dark ? 0.42 : 0.30;
    for (let strand = -1; strand <= 1; strand += 2) {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const f = i / 60;
        const x = cx + (f - 0.5) * W * 0.72;
        const amp = lerp(38, 22, repair) * strand;
        const jitter = (1 - repair) * Math.sin(f * 14 + tSec * 3.2) * 8;
        const y = cy + Math.sin(f * Math.PI * 2 + tSec * 1.6 * strand) * amp + jitter;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Compute live node positions
    const pts = nodes.map(n => {
      const wobX = (1 - repair) * n.dx + (1 - repair) * (n.damaged ? Math.sin(tSec * 5 + n.phase) * 5 : 0);
      const wobY = (1 - repair) * n.dy + Math.sin(tSec * 2.0 + n.phase) * lerp(3, 5.5, repair);
      return {
        ...n,
        x: cx + n.c * spacing + wobX,
        y: cy + n.r * spacing + wobY,
      };
    });

    // 2. Inter-node synaptic connections
    ctx.save();
    ctx.lineWidth = 4.2;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1) {
          const badLink = a.damaged || b.damaged;
          ctx.strokeStyle = badLink
            ? mixRGB(CORAL, CYAN, repair)
            : (dark ? "rgba(186,183,174,0.30)" : "rgba(87,85,79,0.22)");
          ctx.globalAlpha = badLink ? lerp(0.55, 0.72, repair) : 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 3. Tensor nodes (smooth DeepMind glass pills/circles)
    pts.forEach(p => {
      const baseRad = (p.r === 0 && p.c === 0) ? 21 : 17;
      const rad = p.damaged ? lerp(20.5, 17.5, repair) : baseRad;
      let fill;
      if (p.damaged) {
        fill = mixRGB(CORAL, p.c === 1 && p.r === 0 ? GREEN : BLUE, repair);
      } else if (p.r === 0 && p.c === 0) {
        fill = mixRGB(BLUE, CYAN, 0.35 + 0.35 * repair);
      } else if (p.c === 1 && p.r === 1) {
        fill = mixRGB(BLUE, GREEN, repair);
      } else {
        fill = dark ? "#d8d5cc" : "#262624";
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.shadowColor = p.damaged ? mixRGB(CORAL, BLUE, repair) : "rgba(47,111,228,0.22)";
      ctx.shadowBlur = p.damaged ? 18 : 8;
      ctx.fill();
      ctx.restore();
    });

    // 4. Luminous diagnostic scan arc + DeepMind spark during repair phase
    if (scanAlpha > 0.01) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = scanAlpha * 0.85;
      ctx.strokeStyle = mixRGB(BLUE, GREEN, repair);
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.18, scanAngle - 0.65, scanAngle);
      ctx.stroke();
      ctx.restore();
      const sx = cx + Math.cos(scanAngle) * R * 1.18;
      const sy = cy + Math.sin(scanAngle) * R * 1.18;
      drawSpark(sx, sy, 22, scanAlpha);
    } else if (repair > 0.85) {
      // Gentle resting crystalline spark at top-right repaired node
      drawSpark(cx + spacing * 1.18, cy - spacing * 1.18, 17, (repair - 0.85) / 0.15 * 0.88);
    }

    if (!reduced) requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
