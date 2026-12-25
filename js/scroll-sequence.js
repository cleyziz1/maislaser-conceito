/**
 * Sequência óptica controlada pela rolagem (canvas procedural em alta resolução).
 * Rolar para baixo avança o pulso de laser / resfriamento / renovação;
 * rolar para cima retrocede suavemente — sem vídeo .mp4 pesado.
 */
(function () {
  const canvas = document.getElementById('seq-laser-canvas');
  const section = document.getElementById('tecnologia');
  const progressBar = document.getElementById('seqProgressBar');
  const stepEls = [...document.querySelectorAll('.seq-step')];
  if (!canvas || !section) return;

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  let currentProgress = 0;
  let targetProgress = 0;

  const VARIANT_COLORS = {
    laser: { a: '#26b6b4', b: '#9bf0ec', bg: '#072427' },
    omer: { a: '#d4a24c', b: '#f8e6be', bg: '#0d1f1a' },
    reju: { a: '#e49aa6', b: '#fce1e5', bg: '#241219' },
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateTarget() {
    const rect = section.getBoundingClientRect();
    const total = Math.max(section.offsetHeight - window.innerHeight, 1);
    targetProgress = Math.min(Math.max(-rect.top / total, 0), 1);
  }

  function drawFrame(p) {
    const variant = document.body.dataset.variant || 'laser';
    const c = VARIANT_COLORS[variant] || VARIANT_COLORS.laser;

    // Clear with deep studio tone
    ctx.clearRect(0, 0, w, h);
    const bgGrad = ctx.createRadialGradient(w * 0.68, h * 0.5, 40, w * 0.55, h * 0.5, Math.max(w, h) * 0.72);
    bgGrad.addColorStop(0, c.a + '33');
    bgGrad.addColorStop(0.5, c.bg + 'd8');
    bgGrad.addColorStop(1, 'rgba(4,16,18,0.92)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Optical center on right side on desktop, centered lower on mobile
    const cx = w > 820 ? w * 0.68 : w * 0.5;
    const cy = w > 820 ? h * 0.5 : h * 0.68;
    const baseR = Math.min(w, h) * (w > 820 ? 0.28 : 0.26);

    // Concentric calibration rings
    for (let i = 0; i < 4; i++) {
      const r = baseR * (0.45 + i * 0.26) + Math.sin(p * Math.PI * 2 + i) * 10;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(10, r), 0, Math.PI * 2);
      ctx.strokeStyle = i === 1 ? c.b + '88' : c.a + '38';
      ctx.lineWidth = i === 1 ? 1.8 : 1;
      ctx.stroke();
    }

    // Skin / optical cross-section strata (horizontal curved layers)
    const layers = 5;
    for (let l = 0; l < layers; l++) {
      const yBase = cy + (l - 2) * (baseR * 0.26) + (p - 0.5) * 28;
      ctx.beginPath();
      for (let x = cx - baseR * 1.45; x <= cx + baseR * 1.45; x += 12) {
        const dx = (x - cx) / baseR;
        const curve = Math.exp(-dx * dx * 1.8) * (18 + p * 34) * (l === 0 ? -1 : 1) * (1 - l * 0.14);
        if (x === cx - baseR * 1.45) ctx.moveTo(x, yBase + curve);
        else ctx.lineTo(x, yBase + curve);
      }
      ctx.strokeStyle = l === 0 ? c.b + 'cc' : c.a + (0.22 + l * 0.08).toFixed(2).slice(2);
      ctx.lineWidth = l === 0 ? 2.4 : 1.2;
      ctx.stroke();
    }

    // Vertical sapphire beam traveling down with scroll progress
    const beamTop = cy - baseR * 1.35;
    const beamBottom = beamTop + baseR * (0.8 + p * 1.55);
    const beamGrad = ctx.createLinearGradient(cx, beamTop, cx, beamBottom);
    beamGrad.addColorStop(0, 'rgba(255,255,255,0)');
    beamGrad.addColorStop(0.55, c.a + '99');
    beamGrad.addColorStop(1, c.b);
    ctx.beginPath();
    ctx.moveTo(cx - (14 + (1 - p) * 18), beamTop);
    ctx.lineTo(cx + (14 + (1 - p) * 18), beamTop);
    ctx.lineTo(cx + 3, beamBottom);
    ctx.lineTo(cx - 3, beamBottom);
    ctx.closePath();
    ctx.fillStyle = beamGrad;
    ctx.fill();

    // Expanding thermal pulse ring at focal point
    const pulseR = 14 + ((p * 2.2) % 1) * baseR * 0.85;
    const pulseAlpha = Math.max(0, 1 - ((p * 2.2) % 1));
    ctx.beginPath();
    ctx.arc(cx, beamBottom, pulseR, 0, Math.PI * 2);
    ctx.strokeStyle = c.b + Math.round(pulseAlpha * 200).toString(16).padStart(2, '0');
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Bright focal crystal dot
    const dotGrad = ctx.createRadialGradient(cx, beamBottom, 2, cx, beamBottom, 34);
    dotGrad.addColorStop(0, '#ffffff');
    dotGrad.addColorStop(0.35, c.b);
    dotGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dotGrad;
    ctx.beginPath();
    ctx.arc(cx, beamBottom, 34, 0, Math.PI * 2);
    ctx.fill();

    // Sync overlay step + progress bar
    if (progressBar) progressBar.style.width = `${(p * 100).toFixed(1)}%`;
    const activeIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
    stepEls.forEach((el, idx) => el.classList.toggle('is-active', idx === activeIdx));
  }

  function loop() {
    currentProgress += (targetProgress - currentProgress) * 0.12;
    drawFrame(currentProgress);
    requestAnimationFrame(loop);
  }

  resize();
  updateTarget();
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', updateTarget, { passive: true });
  loop();
})();
