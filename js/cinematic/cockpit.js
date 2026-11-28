// SD-11 Phase 2: the spaceship interior around the windshield. Pure drawing code (needs only a 2D context) plus pure geometry
// and colour-spill helpers. Two transparent canvases are painted from this module: the structural frame (layer 5) and the
// dashboard instruments (layer 6). The windshield opening is left fully transparent so the exterior environment is the hero.
// Keep-clear rule (tests/unit/cockpit.test.js): the central 70% of the width and everything above 65% of the height inside the
// opening is free of frame and dashboard elements. Nothing here knows about ELYSIUM or any mission.

/** Fallback interior light when an environment image cannot be sampled: warm on the left, cool teal on the right. */
export const DEFAULT_SPILL = Object.freeze({
  left: Object.freeze([255, 176, 120]),
  right: Object.freeze([70, 220, 214]),
  top: Object.freeze([120, 150, 210]),
  bottom: Object.freeze([90, 130, 150]),
});
export const SPILL_SIDES = Object.freeze(['left', 'right', 'top', 'bottom']);

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };

/**
 * Average colour of the four edge regions of an RGBA image (`data` is w*h*4 long, any array-like). Total: bad input gives
 * DEFAULT_SPILL. Pixels with alpha below 16 are ignored. Each region is `fraction` of the width or height.
 */
export function edgeColours(data, w, h, fraction = 0.18) {
  const fallback = () => ({ left: [...DEFAULT_SPILL.left], right: [...DEFAULT_SPILL.right], top: [...DEFAULT_SPILL.top], bottom: [...DEFAULT_SPILL.bottom] });
  if (!data || !Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || data.length < w * h * 4) return fallback();
  const f = clamp(Number(fraction) || 0.18, 0.02, 0.5);
  const regions = { left: [0, f, 0, 1], right: [1 - f, 1, 0, 1], top: [0, 1, 0, f], bottom: [0, 1, 1 - f, 1] };
  const out = fallback();
  for (const side of SPILL_SIDES) {
    const [x0, x1, y0, y1] = regions[side];
    const xa = Math.floor(x0 * w);
    const xb = Math.max(xa + 1, Math.ceil(x1 * w));
    const ya = Math.floor(y0 * h);
    const yb = Math.max(ya + 1, Math.ceil(y1 * h));
    let r = 0; let g = 0; let b = 0; let n = 0;
    for (let y = ya; y < yb; y += 1) {
      for (let x = xa; x < xb; x += 1) {
        const i = (y * w + x) * 4;
        if (data[i + 3] < 16) continue;
        r += data[i]; g += data[i + 1]; b += data[i + 2]; n += 1;
      }
    }
    if (n > 0) out[side] = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
  }
  return out;
}

/** Lift a sampled colour so dark scenes still tint the interior: scale so the brightest channel is at least `floor`. */
export function spillTone(rgb, floor = 120) {
  const c = Array.isArray(rgb) && rgb.length >= 3 ? rgb.map((v) => clamp(Number(v) || 0, 0, 255)) : [90, 130, 150];
  const peak = Math.max(c[0], c[1], c[2], 1);
  const k = peak < floor ? floor / peak : 1;
  return c.slice(0, 3).map((v) => Math.round(clamp(v * k, 0, 255)));
}
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/**
 * Opening geometry for a w x h canvas. `s` is the size unit (frame thickness scales with it, so portrait screens get slim framing too).
 * topY(x): canopy edge. xL(y)/xR(y): inner edge of the side pillars. dashY(x): top edge of the dashboard, which rises into low
 * console wings only in the outer 17% of the width.
 */
export function cockpitGeometry(w, h) {
  const s = Math.min(w, h * 1.7);
  const portrait = w < h;
  const topY = (x) => { const u = (2 * x) / w - 1; return s * (0.03 + 0.05 * u * u); };
  // Pillars bow outward: widest at the canopy corner, narrowest around 40% down, sweeping in again toward the console.
  const xL = (y) => {
    const t = clamp(y / h, 0, 1);
    const k = t < 0.4 ? 0.9 * Math.pow(1 - t / 0.4, 2) : 1.6 * Math.pow((t - 0.4) / 0.6, 2);
    return s * (0.034 + 0.04 * k) * (portrait ? 1.6 : 1);
  };
  const xR = (y) => w - xL(y);
  // Console top edge (against the glass): low across the middle, rising into wings in the outer 17% of the width.
  const dashY = (x) => {
    const u = Math.min(x, w - x) / w;
    return h * ((portrait ? 0.88 : 0.8) - 0.2 * smooth((0.17 - u) / 0.17));
  };
  // Console leading edge (nearest the viewer): the top surface is deeper in the middle, so the edge bows toward the viewer.
  const edgeY = (x) => {
    const u = (2 * x) / w - 1;
    const d = portrait ? 0.03 + 0.015 * (1 - u * u) : 0.045 + 0.02 * (1 - u * u);
    return dashY(x) + s * d;
  };
  return { s, portrait, topY, xL, xR, dashY, edgeY };
}

/** Polygon (array of [x, y]) tracing the windshield opening clockwise from the top-left corner. */
export function openingPolygon(w, h, steps = 40) {
  const g = cockpitGeometry(w, h);
  const x0 = g.xL(g.topY(g.xL(0)));
  const x1 = w - x0;
  const y0 = g.topY(x0);
  let yEnd = h;
  for (let y = y0; y <= h; y += 1) {
    if (y >= g.dashY(g.xL(y))) { yEnd = y; break; }
  }
  const pts = [];
  for (let i = 0; i <= steps; i += 1) { const x = x0 + ((x1 - x0) * i) / steps; pts.push([x, g.topY(x)]); }
  for (let i = 1; i <= steps; i += 1) { const y = y0 + ((yEnd - y0) * i) / steps; pts.push([g.xR(y), y]); }
  const xa = g.xL(yEnd);
  const xb = g.xR(yEnd);
  for (let i = 1; i < steps; i += 1) { const x = xb - ((xb - xa) * i) / steps; pts.push([x, g.dashY(x)]); }
  for (let i = steps; i >= 1; i -= 1) { const y = y0 + ((yEnd - y0) * i) / steps; pts.push([g.xL(y), y]); }
  return pts;
}

function trace(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => { if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
  ctx.closePath();
}
function curve(ctx, pts, from, to) {
  ctx.beginPath();
  for (let i = from; i <= to; i += 1) { const [x, y] = pts[i]; if (i === from) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
}
function lcg(seed) {
  let a = seed >>> 0;
  return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

/** Frame, pillars, canopy and dashboard body (layer 5). Clears the canvas first. `opts.spill` is the output of edgeColours. */
export function paintFrame(ctx, w, h, opts = {}) {
  const g = cockpitGeometry(w, h);
  const s = g.s;
  const spill = { ...DEFAULT_SPILL, ...(opts.spill ?? {}) };
  const pts = openingPolygon(w, h);
  const steps = 40;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Graphite base, lighter at the canopy, heavy at the dashboard.
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#262d38');
  base.addColorStop(0.16, '#171c25');
  base.addColorStop(0.55, '#0e1219');
  base.addColorStop(1, '#05070b');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  trace(ctx, pts);
  ctx.fill();
  // Everything below paints only on frame pixels.
  ctx.globalCompositeOperation = 'source-atop';
  const sheen = ctx.createRadialGradient(w / 2, 0, 0, w / 2, 0, w * 0.55);
  sheen.addColorStop(0, 'rgba(160,184,214,0.16)');
  sheen.addColorStop(1, 'rgba(160,184,214,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  // Brushed streaks and fine grain (deterministic).
  const rnd = lcg(20240611);
  ctx.fillStyle = 'rgba(255,255,255,0.028)';
  for (let i = 0, n = Math.min(500, Math.round((w * h) / 2600)); i < n; i += 1) {
    ctx.fillRect(rnd() * w, rnd() * h, 14 + rnd() * 70, 1);
  }
  for (let i = 0, n = Math.min(2600, Math.round((w * h) / 650)); i < n; i += 1) {
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(rnd() * w, rnd() * h, 1, 1);
  }
  // Thick bevelled edge, from the glass outward: bright inner highlight, lighter bevel face, dark core, soft occlusion.
  const edge = (width, style) => { ctx.strokeStyle = style; ctx.lineWidth = width; trace(ctx, pts); ctx.stroke(); };
  edge(s * 0.06, 'rgba(0,0,0,0.22)');
  edge(s * 0.03, 'rgba(0,0,0,0.5)');
  edge(s * 0.016, 'rgba(78,94,116,0.42)');
  const bevel = ctx.createLinearGradient(0, 0, 0, h);
  bevel.addColorStop(0, 'rgba(210,228,246,0.55)');
  bevel.addColorStop(0.5, 'rgba(176,200,226,0.32)');
  bevel.addColorStop(1, 'rgba(176,200,226,0.2)');
  edge(Math.max(2, s * 0.0026), bevel);
  // Canopy seams (curves that follow the top edge) and pillar seams.
  const topLine = (k) => { ctx.beginPath(); for (let i = 0; i <= steps; i += 1) { const [x, y] = pts[i]; if (i) ctx.lineTo(x, y * k); else ctx.moveTo(x, y * k); } };
  [0.52, 0.2].forEach((k) => {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1; topLine(k); ctx.stroke();
    ctx.save(); ctx.translate(0, 1); ctx.strokeStyle = 'rgba(190,214,238,0.1)'; topLine(k); ctx.stroke(); ctx.restore();
  });
  for (let i = 0; i < 9; i += 1) {
    const x = w * (0.12 + i * 0.095);
    const y1 = g.topY(x);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.moveTo(x, y1 * 0.2); ctx.lineTo(x, y1 * 0.98); ctx.stroke();
  }
  const rightStart = steps + 1;
  const bottomStart = steps * 2 + 1;
  const leftStart = bottomStart + steps - 1;
  const last = pts.length - 1;
  [0.5].forEach((k) => {
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); for (let i = leftStart; i <= last; i += 1) { const [x, y] = pts[i]; if (i === leftStart) ctx.moveTo(x * k, y); else ctx.lineTo(x * k, y); } ctx.stroke();
    ctx.beginPath(); for (let i = rightStart; i < bottomStart; i += 1) { const [x, y] = pts[i]; const xx = w - (w - x) * k; if (i === rightStart) ctx.moveTo(xx, y); else ctx.lineTo(xx, y); } ctx.stroke();
  });
  // Environmental colour spill: soft light from the scenery on the inner edges (wide and faint, then thin and brighter).
  const bands = [[0.06, 0.07], [0.036, 0.11], [0.018, 0.18], [0.006, 0.42]];
  const edges = [
    ['top', 0, steps],
    ['right', rightStart, bottomStart - 1],
    ['bottom', bottomStart - 1, leftStart],
    ['left', leftStart, last],
  ];
  for (const [side, a, b] of edges) {
    const tone = spillTone(spill[side]);
    for (const [wd, al] of bands) {
      ctx.strokeStyle = rgba(tone, al);
      ctx.lineWidth = Math.max(1.5, s * wd);
      curve(ctx, pts, a, b);
      ctx.stroke();
    }
  }
  // Foreground console: top surface receding to the glass, bevelled leading edge, darker front face with seams and wells.
  paintConsole(ctx, w, h, g, spillTone(spill.bottom));
  // Ambient occlusion where each pillar meets the console.
  for (const [x, y] of [pts[bottomStart - 1], pts[leftStart]]) {
    const ao = ctx.createRadialGradient(x, y, 0, x, y, s * 0.11);
    ao.addColorStop(0, 'rgba(0,0,0,0.62)');
    ao.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ao;
    ctx.fillRect(x - s * 0.11, y - s * 0.11, s * 0.22, s * 0.22);
  }
  ctx.globalCompositeOperation = 'source-over';
  // Centre canopy rib, only at the very top and slim, so the view stays open.
  const ribW = Math.max(6, s * 0.013);
  const ribH = g.topY(w / 2) + s * 0.016;
  const rib = ctx.createLinearGradient(w / 2 - ribW, 0, w / 2 + ribW, 0);
  rib.addColorStop(0, '#0a0d13');
  rib.addColorStop(0.45, '#39455a');
  rib.addColorStop(1, '#0a0d13');
  ctx.fillStyle = rib;
  ctx.beginPath();
  ctx.moveTo(w / 2 - ribW, 0); ctx.lineTo(w / 2 + ribW, 0);
  ctx.lineTo(w / 2 + ribW * 0.55, ribH); ctx.lineTo(w / 2 - ribW * 0.55, ribH);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(spillTone(spill.top), 0.4);
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(w / 2 - ribW * 0.55, ribH); ctx.lineTo(w / 2 + ribW * 0.55, ribH); ctx.stroke();
}

const COLS = 96;
function paintConsole(ctx, w, h, g, tone) {
  const { s, dashY, edgeY } = g;
  const cx = w / 2;
  const xs = Array.from({ length: COLS + 1 }, (_, i) => (w * i) / COLS);
  const lerpY = (x, t) => { const a = dashY(x); return a + (edgeY(x) - a) * t; };
  const band = (t0, t1, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    xs.forEach((x, i) => { const y = lerpY(x, t0); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    for (let i = COLS; i >= 0; i -= 1) ctx.lineTo(xs[i], lerpY(xs[i], t1) + 0.6);
    ctx.closePath();
    ctx.fill();
  };
  const along = (fn) => { ctx.beginPath(); xs.forEach((x, i) => { const y = fn(x); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); };
  // Top surface: graphite, dark where it meets the glass, a soft specular band mid-way, exterior colour on the far edge.
  band(0, 1, 'rgba(46,58,76,0.66)');
  const B = 14;
  for (let i = 0; i < B; i += 1) {
    const t0 = i / B; const t1 = (i + 1) / B; const tm = (t0 + t1) / 2;
    const ao = clamp(1 - tm / 0.32, 0, 1) * 0.6;
    if (ao > 0.01) band(t0, t1, `rgba(0,0,0,${ao.toFixed(3)})`);
    const sp = Math.exp(-(((tm - 0.64) / 0.17) ** 2)) * 0.14;
    if (sp > 0.01) band(t0, t1, `rgba(178,198,224,${sp.toFixed(3)})`);
    const sc = clamp(1 - tm / 0.4, 0, 1) * 0.1;
    if (sc > 0.005) band(t0, t1, rgba(tone, sc.toFixed(3)));
  }
  // Panel seams running toward the glass, and one long seam along the surface.
  for (const f of [0.2, 0.3, 0.4, 0.6, 0.7, 0.8]) {
    const x = w * f;
    const x2 = cx + (x - cx) * 0.94;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, edgeY(x)); ctx.lineTo(x2, dashY(x2)); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,212,236,0.08)';
    ctx.beginPath(); ctx.moveTo(x + 1.2, edgeY(x)); ctx.lineTo(x2 + 1.2, dashY(x2)); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1; along((x) => lerpY(x, 0.42)); ctx.stroke();
  // Bevelled leading edge: chamfer, bright catch-light, dark underside.
  const ch = Math.max(2.5, s * 0.008);
  ctx.fillStyle = 'rgba(150,172,198,0.3)';
  ctx.beginPath();
  xs.forEach((x, i) => { const y = edgeY(x); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
  for (let i = COLS; i >= 0; i -= 1) ctx.lineTo(xs[i], edgeY(xs[i]) + ch);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(226,240,252,0.6)'; ctx.lineWidth = Math.max(1.2, s * 0.0016); along(edgeY); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.lineWidth = 1.4; along((x) => edgeY(x) + ch); ctx.stroke();
  // Front face: darker, with a faint horizontal sheen and a falloff toward the bottom of the screen.
  const face = (x) => edgeY(x) + ch;
  const facePath = () => {
    ctx.beginPath();
    xs.forEach((x, i) => { const y = face(x); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.lineTo(w, h + 2); ctx.lineTo(0, h + 2); ctx.closePath();
  };
  ctx.fillStyle = 'rgba(3,5,9,0.52)'; facePath(); ctx.fill();
  const sheen = ctx.createLinearGradient(w * 0.08, 0, w * 0.92, 0);
  sheen.addColorStop(0, 'rgba(150,170,195,0)');
  sheen.addColorStop(0.28, 'rgba(150,170,195,0.07)');
  sheen.addColorStop(0.5, 'rgba(150,170,195,0)');
  sheen.addColorStop(0.74, 'rgba(150,170,195,0.07)');
  sheen.addColorStop(1, 'rgba(150,170,195,0)');
  ctx.fillStyle = sheen; facePath(); ctx.fill();
  const fall = ctx.createLinearGradient(0, h * 0.78, 0, h);
  fall.addColorStop(0, 'rgba(0,0,0,0)');
  fall.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = fall; facePath(); ctx.fill();
  // Seams fanning out in perspective.
  for (const f of [0.12, 0.26, 0.4, 0.6, 0.74, 0.88]) {
    const x = w * f;
    const x2 = cx + (x - cx) * 1.12;
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, face(x)); ctx.lineTo(x2, h); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,212,236,0.07)';
    ctx.beginPath(); ctx.moveTo(x + 1.2, face(x)); ctx.lineTo(x2 + 1.2, h); ctx.stroke();
  }
  // Inset wells: two wide display recesses and a round recess in each wing.
  for (const [f0, f1] of [[0.2, 0.31], [0.69, 0.8]]) {
    const x = w * f0; const ww = w * (f1 - f0);
    const e = face(x + ww / 2);
    const ff = h - e;
    wellRect(ctx, x, e + ff * 0.3, ww, ff * 0.42);
  }
  for (const f of [0.07, 0.93]) wellRound(ctx, w * f, h * 0.88, s * 0.036);
}
function wellRect(ctx, x, y, ww, hh) {
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x, y, ww, hh);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, ww, Math.max(1.5, hh * 0.18));
  ctx.fillStyle = 'rgba(190,212,236,0.2)'; ctx.fillRect(x, y + hh, ww, 1.2);
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y - 1.2, ww, 1.2);
}
function wellRound(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,212,236,0.28)'; ctx.lineWidth = Math.max(1, r * 0.06);
  ctx.beginPath(); ctx.arc(x, y, r + r * 0.08, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
}

const AMBER = [255, 178, 84];
const CYAN = [84, 226, 236];
function glow(ctx, x, y, r, c, a) {
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(c, a));
  gr.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = gr;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function led(ctx, x, y, r, c, a = 0.9) {
  glow(ctx, x, y, r * 4.5, c, a * 0.42);
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function button(ctx, x, y, bw, bh, c, lit) {
  ctx.fillStyle = 'rgba(4,6,10,0.85)';
  ctx.fillRect(x - 1, y - 1, bw + 2, bh + 2);
  ctx.fillStyle = lit ? rgba(c, 0.78) : 'rgba(120,140,160,0.22)';
  ctx.fillRect(x, y, bw, bh);
  if (lit) glow(ctx, x + bw / 2, y + bh / 2, bw * 2.4, c, 0.3);
}

/**
 * Console instruments and the faint lower-glass reflection (layer 6). Clears the canvas first. The right-hand navigation scope
 * is drawn here static; its rotating sweep is the DOM element `.shell-scope` (css/shell.css) placed at the same fractions
 * (SCOPE_X, SCOPE_Y) of the shell.
 */
export const SCOPE_X = 0.93;
export const SCOPE_Y = 0.88;
/** Portrait screens (SD-11 11.6): the HUD is lifted off the console, so the instruments sit lower and are drawn larger (css/shell.css matches). */
export const SCOPE_Y_PORTRAIT = 0.945;
export const PORTRAIT_INSTRUMENT_SCALE = 1.8;
const PORTRAIT_BUTTON_SCALE = 1.3;
export function instrumentLayout(w, h) {
  const portrait = w < h;
  return { y: h * (portrait ? SCOPE_Y_PORTRAIT : SCOPE_Y), k: portrait ? PORTRAIT_INSTRUMENT_SCALE : 1, bk: portrait ? PORTRAIT_BUTTON_SCALE : 1 };
}
/**
 * Positions (canvas pixels) of the lit instruments painted by paintDashboard, for the 11.4 ambient glow canvas. It mirrors the
 * geometry used there (button rows, display wells, gauge, scope LEDs, strip LEDs). Returns [{ kind, x, y, r, colour }], colour is
 * 'amber' | 'cyan'. kind: 'button' | 'strip' | 'scope' | 'well' | 'gauge'.
 */
export function dashboardLights(w, h) {
  const g = cockpitGeometry(w, h);
  const { s, edgeY } = g;
  const faceY = (x) => edgeY(x) + Math.max(2.5, s * 0.008);
  const il = instrumentLayout(w, h);
  const out = [];
  for (const side of [0, 1]) {
    for (let r = 0; r < 2; r += 1) {
      for (let i = 0; i < 5; i += 1) {
        if ((i + r * 2 + side) % 4 === 3) continue; // unlit in the painted console
        const bx = side ? w * (1 - (0.125 + i * 0.0155)) : w * (0.125 + i * 0.0155);
        const ff = h - faceY(bx);
        out.push({ kind: 'button', x: bx, y: faceY(bx) + ff * (0.2 + r * 0.26), r: Math.max(3, s * 0.009 * il.bk), colour: (i + r + side) % 3 === 0 ? 'amber' : 'cyan' });
      }
    }
  }
  for (const [f0, f1, colour] of [[0.2, 0.31, 'amber'], [0.69, 0.8, 'cyan']]) {
    const x = w * f0; const ww = w * (f1 - f0);
    const e = faceY(x + ww / 2); const ff = h - e;
    out.push({ kind: 'well', x: x + ww / 2, y: e + ff * 0.3 + (ff * 0.42) / 2, r: ww * 0.6, colour });
  }
  const pr = s * 0.03 * il.k;
  out.push({ kind: 'gauge', x: w * (1 - SCOPE_X), y: il.y, r: pr * 1.4, colour: 'amber' });
  out.push({ kind: 'scope', x: w * SCOPE_X + pr * 0.45, y: il.y + pr * 0.2, r: Math.max(1.2, s * 0.0016), colour: 'amber' });
  out.push({ kind: 'scope', x: w * SCOPE_X - pr * 0.3, y: il.y - pr * 0.45, r: Math.max(1.2, s * 0.0014), colour: 'cyan' });
  const sy = faceY(w / 2) + (h - faceY(w / 2)) * 0.72;
  for (let i = 0; i < 7; i += 1) out.push({ kind: 'strip', x: w * (0.4 + i * 0.033), y: sy + s * 0.01, r: Math.max(1.1, s * 0.0014), colour: i % 3 === 1 ? 'amber' : 'cyan' });
  return out;
}

export function paintDashboard(ctx, w, h) {
  const g = cockpitGeometry(w, h);
  const { s, dashY, edgeY } = g;
  const cx = w / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  // Very faint curved reflections of the console on the lower glass (central region only, well under 10% of the height).
  const lift = Math.min(h * 0.08, s * 0.07);
  for (let i = 0; i < 4; i += 1) {
    const k = i / 4;
    ctx.fillStyle = `rgba(150,190,226,${(0.028 * (1 - k)).toFixed(4)})`;
    ctx.beginPath();
    for (let j = 0; j <= 48; j += 1) { const x = w * (0.22 + 0.56 * j / 48); const y = dashY(x) - lift * k; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    for (let j = 48; j >= 0; j -= 1) { const x = w * (0.22 + 0.56 * j / 48); ctx.lineTo(x, dashY(x) - lift * (k + 0.25)); }
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = rgba(CYAN, 0.05); ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let j = 0; j <= 48; j += 1) { const x = w * (0.25 + 0.5 * j / 48); const y = dashY(x) - lift * 0.5; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();

  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const faceY = (x) => edgeY(x) + Math.max(2.5, s * 0.008);
  const il = instrumentLayout(w, h);
  // Rows of small buttons on each side of the console.
  for (const side of [0, 1]) {
    const X = (f) => (side ? w * (1 - f) : w * f);
    for (let r = 0; r < 2; r += 1) {
      for (let i = 0; i < 5; i += 1) {
        const bx = X(0.125 + i * 0.0155);
        const ff = h - faceY(bx);
        const by = faceY(bx) + ff * (0.2 + r * 0.26);
        const lit = (i + r * 2 + side) % 4 !== 3;
        button(ctx, bx, by, Math.max(3, s * 0.009 * il.bk), Math.max(2.5, s * 0.005 * il.bk), (i + r + side) % 3 === 0 ? AMBER : CYAN, lit);
      }
    }
  }
  // Display wells: tiny bar read-outs, no text.
  const rnd = lcg(77);
  for (const [f0, f1, c] of [[0.2, 0.31, AMBER], [0.69, 0.8, CYAN]]) {
    const x = w * f0; const ww = w * (f1 - f0);
    const e = faceY(x + ww / 2); const ff = h - e;
    const y = e + ff * 0.3; const hh = ff * 0.42;
    const n = 9;
    for (let i = 0; i < n; i += 1) {
      const bh = hh * (0.2 + rnd() * 0.65);
      ctx.fillStyle = rgba(c, 0.5);
      ctx.fillRect(x + ww * (0.08 + (i * 0.84) / n), y + hh * 0.9 - bh, Math.max(1.5, (ww * 0.84) / n - 2), bh);
    }
    glow(ctx, x + ww / 2, y + hh / 2, ww * 0.6, c, 0.07);
  }
  // Left wing: amber gauge. Right wing: cyan navigation scope (sweep is a DOM element).
  for (const side of [0, 1]) {
    const px = w * (side ? SCOPE_X : 1 - SCOPE_X);
    const py = il.y;
    const r = s * 0.03 * il.k;
    ctx.strokeStyle = rgba(side ? CYAN : AMBER, 0.55);
    ctx.lineWidth = Math.max(1, s * 0.0016);
    if (side) {
      for (const k of [1, 0.62, 0.28]) { ctx.globalAlpha = 0.5 * k + 0.2; ctx.beginPath(); ctx.arc(px, py, r * k, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 0.28;
      ctx.beginPath(); ctx.moveTo(px - r, py); ctx.lineTo(px + r, py); ctx.moveTo(px, py - r); ctx.lineTo(px, py + r); ctx.stroke();
      ctx.globalAlpha = 1;
      glow(ctx, px, py, r * 1.4, CYAN, 0.1);
      led(ctx, px + r * 0.45, py + r * 0.2, Math.max(1.2, s * 0.0016), AMBER, 0.9);
      led(ctx, px - r * 0.3, py - r * 0.45, Math.max(1.2, s * 0.0014), CYAN, 0.8);
    } else {
      ctx.beginPath(); ctx.arc(px, py, r, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
      ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(1.5, s * 0.003);
      ctx.beginPath(); ctx.arc(px, py, r, Math.PI * 0.8, Math.PI * 1.65); ctx.stroke();
      ctx.globalAlpha = 1;
      glow(ctx, px, py, r * 1.4, AMBER, 0.1);
      ctx.lineWidth = Math.max(1, s * 0.0016);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + r * 0.5, py - r * 0.6); ctx.stroke();
    }
  }
  // Slim light strip along the middle of the front face with a few status lights.
  const sy = faceY(cx) + (h - faceY(cx)) * 0.72;
  const strip = ctx.createLinearGradient(w * 0.34, 0, w * 0.66, 0);
  strip.addColorStop(0, rgba(CYAN, 0));
  strip.addColorStop(0.2, rgba(CYAN, 0.42));
  strip.addColorStop(0.8, rgba(CYAN, 0.42));
  strip.addColorStop(1, rgba(CYAN, 0));
  ctx.fillStyle = strip;
  ctx.fillRect(w * 0.34, sy, w * 0.32, Math.max(1.2, s * 0.0016));
  for (let i = 0; i < 7; i += 1) {
    led(ctx, w * (0.4 + i * 0.033), sy + s * 0.01, Math.max(1.1, s * 0.0014), i % 3 === 1 ? AMBER : CYAN, i % 3 === 1 ? 0.8 : 0.5);
  }
  ctx.globalCompositeOperation = 'source-over';
}
