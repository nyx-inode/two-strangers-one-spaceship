// Canvas painter for the spaceship interior seen from the seats (task 9.3 corrective). One transparent canvas laid over the
// ELYSIUM world: a curved canopy with structural ribs overhead, side walls with slim mullions, a lower console sill, glass edge
// highlights and faint reflections, plus twilight light from outside spilling onto the interior surfaces (warm on the sun side,
// cool teal on the other). The middle of the window stays open. Pure drawing code: it needs only a 2D context.
/** Window opening geometry for a w x h canvas. Pure; exported for tests. */
export function cockpitGeometry(w, h) {
  const uu = (x) => (2 * x) / w - 1;
  const topY = (x) => h * (0.16 - 0.085 * (1 - uu(x) ** 2));
  const botY = (x) => h * (0.935 + 0.012 * uu(x) ** 2);
  const xL = (y) => w * (0.04 + 0.016 * (1 - y / h));
  const xR = (y) => w - xL(y);
  const m = Math.max(4, Math.min(w, h * 1.4) * 0.009);
  const mullions = [
    { x0: w * 0.088, x1: w * 0.074, wid: m, thin: false },
    { x0: w * 0.175, x1: w * 0.168, wid: m * 0.5, thin: true },
    { x0: w * 0.912, x1: w * 0.926, wid: m, thin: false },
    { x0: w * 0.825, x1: w * 0.832, wid: m * 0.5, thin: true },
  ];
  return { topY, botY, xL, xR, mullions };
}

function openingPath(ctx, g, w, h, inset = 0) {
  const steps = 48;
  const x0 = g.xL(h * 0.5) + inset;
  const x1 = g.xR(h * 0.5) - inset;
  ctx.beginPath();
  ctx.moveTo(x0, g.botY(x0) - inset);
  ctx.lineTo(x0, g.topY(x0) + inset);
  for (let i = 1; i <= steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    ctx.lineTo(x, g.topY(x) + inset);
  }
  ctx.lineTo(x1, g.botY(x1) - inset);
  for (let i = steps - 1; i >= 0; i -= 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    ctx.lineTo(x, g.botY(x) - inset);
  }
  ctx.closePath();
}

function edgeLine(ctx, g, w, which) {
  const steps = 48;
  const x0 = g.xL(0);
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + ((w - 2 * x0) * i) / steps;
    const y = which === 'top' ? g.topY(x) : g.botY(x);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
}

/** Paint the cockpit onto `ctx` (w x h pixels). Clears the canvas first. */
export function paintCockpit(ctx, w, h) {
  const g = cockpitGeometry(w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#02030c');
  base.addColorStop(0.15, '#070b24');
  base.addColorStop(0.7, '#0a0f2e');
  base.addColorStop(1, '#04061a');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  openingPath(ctx, g, w, h);
  ctx.fill();

  // Everything below paints only on interior pixels.
  ctx.globalCompositeOperation = 'source-atop';
  const spill = ctx.createLinearGradient(0, 0, w, 0);
  spill.addColorStop(0, 'rgba(255,170,120,0.55)');
  spill.addColorStop(0.35, 'rgba(255,110,160,0.3)');
  spill.addColorStop(0.65, 'rgba(150,120,255,0.3)');
  spill.addColorStop(1, 'rgba(45,226,208,0.5)');
  ctx.lineJoin = 'round';
  // twilight spill on the canopy underside, the side walls and the sill top
  ctx.strokeStyle = spill;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = h * 0.085;
  edgeLine(ctx, g, w, 'top');
  ctx.stroke();
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = h * 0.02;
  edgeLine(ctx, g, w, 'top');
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = h * 0.03;
  edgeLine(ctx, g, w, 'bottom');
  ctx.stroke();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = 'rgba(255,170,120,1)';
  ctx.lineWidth = w * 0.014;
  ctx.beginPath();
  ctx.moveTo(g.xL(0), 0);
  ctx.lineTo(g.xL(h), h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(45,226,208,1)';
  ctx.beginPath();
  ctx.moveTo(g.xR(0), 0);
  ctx.lineTo(g.xR(h), h);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Canopy ribs fanning from a point above the window, with a lit edge and hoops that follow the window curve.
  const ox = w / 2;
  const oy = -h * 0.5;
  for (let i = -6; i <= 6; i += 1) {
    const tx = ox + i * w * 0.115;
    ctx.strokeStyle = 'rgba(14,20,58,0.95)';
    ctx.lineWidth = Math.max(3, w * 0.011);
    ctx.beginPath();
    ctx.moveTo(ox + i * w * 0.012, oy);
    ctx.lineTo(tx, h * 0.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160,225,255,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox + i * w * 0.012 - 2, oy);
    ctx.lineTo(tx - Math.max(1.5, w * 0.004), h * 0.2);
    ctx.stroke();
  }
  [[0.035, 0.9], [0.08, 0.85], [0.125, 0.8]].forEach(([off, a]) => {
    ctx.strokeStyle = `rgba(12,18,52,${a})`;
    ctx.lineWidth = h * 0.012;
    ctx.save();
    ctx.translate(0, -h * off);
    edgeLine(ctx, g, w, 'top');
    ctx.stroke();
    ctx.restore();
  });
  ctx.save();
  ctx.translate(0, -h * 0.012);
  ctx.strokeStyle = 'rgba(80,235,225,0.55)';
  ctx.lineWidth = 1.4;
  edgeLine(ctx, g, w, 'top');
  ctx.stroke();
  ctx.translate(0, -h * 0.045);
  ctx.setLineDash([w * 0.03, w * 0.05]);
  ctx.strokeStyle = 'rgba(255,190,110,0.5)';
  edgeLine(ctx, g, w, 'top');
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  // Side wall panels: vertical seams and a few indicator lights.
  for (const side of [0, 1]) {
    for (const k of [0.45, 0.8]) {
      const x = side ? w - w * 0.03 * k : w * 0.03 * k;
      ctx.strokeStyle = 'rgba(120,200,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = (i + side) % 2 ? 'rgba(255,190,110,0.8)' : 'rgba(80,235,225,0.8)';
      ctx.beginPath();
      ctx.arc(side ? w * 0.013 * 1.0 + w * 0.955 : w * 0.013, h * (0.3 + i * 0.1), Math.max(1.2, w * 0.0018), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Console sill: lit top edge, dark front face with panel seams, vents and indicator lights.
  const sill = ctx.createLinearGradient(0, h * 0.93, 0, h);
  sill.addColorStop(0, 'rgba(24,34,90,1)');
  sill.addColorStop(0.3, 'rgba(10,14,44,1)');
  sill.addColorStop(1, 'rgba(4,6,22,1)');
  ctx.fillStyle = sill;
  ctx.fillRect(0, h * 0.945, w, h * 0.06);
  ctx.strokeStyle = 'rgba(80,235,225,0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.968);
  ctx.lineTo(w, h * 0.968);
  ctx.stroke();
  for (let i = 0; i < 26; i += 1) {
    const x = w * (0.04 + (i / 26) * 0.92);
    ctx.fillStyle = i % 5 === 0 ? 'rgba(255,190,110,0.85)' : i % 3 === 0 ? 'rgba(80,235,225,0.75)' : 'rgba(150,170,230,0.25)';
    ctx.fillRect(x, h * (i % 2 ? 0.978 : 0.984), Math.max(2, w * 0.006), Math.max(1.5, h * 0.003));
  }

  // Mullions: slim uprights near the sides, warm rim on the sun side, cool rim on the other. They never cross the centre.
  ctx.globalCompositeOperation = 'source-over';
  for (const mu of g.mullions) {
    const yt = g.topY(mu.x0) - h * 0.02;
    const yb = g.botY(mu.x1) + h * 0.01;
    const left = mu.x0 < w / 2;
    const gr = ctx.createLinearGradient(mu.x0 - mu.wid, 0, mu.x0 + mu.wid, 0);
    gr.addColorStop(0, left ? 'rgba(255,170,130,0.75)' : 'rgba(18,24,60,1)');
    gr.addColorStop(0.3, 'rgba(14,20,56,1)');
    gr.addColorStop(0.75, 'rgba(6,9,30,1)');
    gr.addColorStop(1, left ? 'rgba(6,9,30,1)' : 'rgba(45,226,208,0.7)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(mu.x0 - mu.wid / 2, yt);
    ctx.lineTo(mu.x0 + mu.wid / 2, yt);
    ctx.lineTo(mu.x1 + mu.wid / 2, yb);
    ctx.lineTo(mu.x1 - mu.wid / 2, yb);
    ctx.closePath();
    ctx.fill();
  }

  // Glass: edge highlight, a few faint diagonal reflections, a faint reflection of the console, a soft inner vignette.
  ctx.strokeStyle = 'rgba(200,238,255,0.3)';
  ctx.lineWidth = 1.5;
  openingPath(ctx, g, w, h, 1);
  ctx.stroke();
  ctx.save();
  openingPath(ctx, g, w, h);
  ctx.clip();
  [[0.22, 0.05, 0.07], [0.47, 0.03, 0.045], [0.78, 0.035, 0.05]].forEach(([fx, wd, a]) => {
    const gl = ctx.createLinearGradient(w * fx, 0, w * (fx + wd), 0);
    gl.addColorStop(0, 'rgba(255,255,255,0)');
    gl.addColorStop(0.5, `rgba(255,255,255,${a})`);
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.moveTo(w * fx + w * 0.07, 0);
    ctx.lineTo(w * (fx + wd) + w * 0.07, 0);
    ctx.lineTo(w * (fx + wd) - w * 0.07, h);
    ctx.lineTo(w * fx - w * 0.07, h);
    ctx.closePath();
    ctx.fill();
  });
  const refl = ctx.createLinearGradient(0, h * 0.82, 0, h * 0.94);
  refl.addColorStop(0, 'rgba(45,226,208,0)');
  refl.addColorStop(1, 'rgba(45,226,208,0.09)');
  ctx.fillStyle = refl;
  ctx.fillRect(0, h * 0.82, w, h * 0.13);
  const vg = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.35, w / 2, h * 0.5, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(2,3,16,0)');
  vg.addColorStop(1, 'rgba(2,3,16,0.38)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
