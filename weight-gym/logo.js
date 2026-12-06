/* Weight-Gym — Refined Minimal Sculptural Weight-Matrix Emblem
 * Pure 3×3 tensor lattice with subtle bracket geometry and a quiet cobalt→cyan→emerald alignment sweep.
 * Respects prefers-reduced-motion and adapts seamlessly to light & dark themes.
 */
(function () {
  "use strict";

  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CYCLE_MS = 5200;

  function isDark() {
    const t = document.documentElement.dataset.theme;
    if (t === "dark") return true;
    if (t === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function easeInOut(t) {
    t = Math.max(0, Math.min(1, t));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function lerpRGB(c1, c2, t) {
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function mountLogo(container, opts) {
    if (!container) return;
    const size = opts.size || 84;
    const animate = opts.animate !== false && !REDUCED;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    canvas.style.display = "block";
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    // 3x3 precision tensor nodes: the diagonal (0,0)->(1,1)->(2,2) carries the signature cobalt->cyan->emerald repair axis
    const nodes = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        nodes.push({
          r, c,
          isDiag: r === c,
          isOutlier: r === 0 && c === 2, // top-right tensor entry drifts & snaps back
          dx: (r === 0 && c === 2) ? 0.055 : 0,
          dy: (r === 0 && c === 2) ? -0.055 : 0,
        });
      }
    }

    function draw(now) {
      const dark = isDark();
      const s = size;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, s, s);

      const phase = animate ? ((now % CYCLE_MS) / CYCLE_MS) : 0.72;
      // Quiet architectural rhythm:
      // 0.00–0.24: subtle outlier drift (amber)
      // 0.24–0.58: whisper-clean scan plane sweeps left -> right & snaps outlier into alignment
      // 0.58–0.86: poised, balanced cobalt->cyan->emerald diagonal
      // 0.86–1.00: gentle drift back to start
      let align = 1.0;
      let sweep = -1;
      if (phase < 0.24) {
        align = 0.0;
      } else if (phase < 0.58) {
        const u = (phase - 0.24) / 0.34;
        sweep = easeInOut(u);
        align = easeInOut(Math.max(0, (u - 0.38) / 0.52));
      } else if (phase < 0.86) {
        align = 1.0;
      } else {
        align = 1.0 - easeInOut((phase - 0.86) / 0.14);
      }

      const cx = s * 0.5;
      const cy = s * 0.5;
      const step = s * 0.23;
      const cell = s * 0.155;
      const rad = cell * 0.28;

      // Hairline architectural matrix brackets [ ] framing the 3x3 weight tensor
      const bHalf = step * 1.48;
      const bLen = s * 0.08;
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.20)" : "rgba(20,20,19,0.16)";
      ctx.lineWidth = Math.max(1.1, s * 0.015);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Left bracket
      ctx.beginPath();
      ctx.moveTo(cx - bHalf + bLen, cy - bHalf);
      ctx.lineTo(cx - bHalf, cy - bHalf);
      ctx.lineTo(cx - bHalf, cy + bHalf);
      ctx.lineTo(cx - bHalf + bLen, cy + bHalf);
      ctx.stroke();
      // Right bracket
      ctx.beginPath();
      ctx.moveTo(cx + bHalf - bLen, cy - bHalf);
      ctx.lineTo(cx + bHalf, cy - bHalf);
      ctx.lineTo(cx + bHalf, cy + bHalf);
      ctx.lineTo(cx + bHalf - bLen, cy + bHalf);
      ctx.stroke();

      // Whisper-thin scan plane during diagnosis sweep
      if (sweep >= 0 && sweep <= 1) {
        const sx = (cx - step * 1.42) + sweep * (step * 2.84);
        const sg = ctx.createLinearGradient(sx - s * 0.14, cy, sx + s * 0.04, cy);
        sg.addColorStop(0, "rgba(26,115,232,0)");
        sg.addColorStop(0.75, dark ? "rgba(96,165,250,0.16)" : "rgba(26,115,232,0.12)");
        sg.addColorStop(1, "rgba(26,115,232,0)");
        ctx.fillStyle = sg;
        ctx.fillRect(sx - s * 0.14, cy - bHalf + 2, s * 0.18, bHalf * 2 - 4);

        ctx.strokeStyle = dark ? "rgba(125,211,252,0.55)" : "rgba(26,115,232,0.45)";
        ctx.lineWidth = Math.max(1.0, s * 0.014);
        ctx.beginPath();
        ctx.moveTo(sx, cy - bHalf + 3);
        ctx.lineTo(sx, cy + bHalf - 3);
        ctx.stroke();
      }

      // Color tokens
      const cNeutral = dark ? [226, 224, 218] : [26, 26, 25];
      const cMuted = dark ? [94, 93, 89] : [178, 174, 165];
      const cAmber = [228, 98, 66];
      const diagCols = [
        [26, 115, 232],   // Cobalt
        [14, 165, 233],   // Luminous cyan
        [20, 168, 130],   // Emerald
      ];

      // Draw precision 3x3 tensor weight cells
      for (const n of nodes) {
        const bx = cx + (n.c - 1) * step;
        const by = cy + (n.r - 1) * step;
        const ox = n.isOutlier ? n.dx * s * (1 - align) : 0;
        const oy = n.isOutlier ? n.dy * s * (1 - align) : 0;
        const nx = bx + ox;
        const ny = by + oy;

        let fill;
        let alpha = 1.0;
        if (n.isDiag) {
          const target = diagCols[n.r];
          fill = lerpRGB(cNeutral, target, 0.35 + 0.65 * align);
        } else if (n.isOutlier) {
          fill = lerpRGB(cAmber, cNeutral, align);
        } else {
          // Subtle matrix weight magnitude hierarchy (looks like a genuine weighted tensor)
          const w = ((n.r + n.c) % 2 === 0) ? 0.82 : 0.42;
          fill = lerpRGB(cMuted, cNeutral, w);
        }

        // Whisper-soft radial glow ONLY on active outlier before snap
        if (n.isOutlier && align < 0.85) {
          const g = ctx.createRadialGradient(nx, ny, cell * 0.2, nx, ny, cell * 0.95);
          g.addColorStop(0, `rgba(228,98,66,${(1 - align) * 0.32})`);
          g.addColorStop(1, "rgba(228,98,66,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(nx, ny, cell * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        roundRectPath(ctx, nx - cell / 2, ny - cell / 2, cell, cell, rad);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      ctx.restore();
      if (animate) requestAnimationFrame(draw);
    }

    if (animate) {
      requestAnimationFrame(draw);
    } else {
      draw(CYCLE_MS * 0.72);
      const obs = new MutationObserver(() => draw(CYCLE_MS * 0.72));
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
  }

  window.mountWeightGymLogo = mountLogo;
})();
