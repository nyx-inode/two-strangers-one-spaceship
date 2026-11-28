// Procedural canvas painter for the ELYSIUM twilight rainforest (task 9.3 corrective). Draws from the pure plan in
// js/elysium_flora.js; the only inputs are a plan and canvas 2D contexts, so tests can pass a recording context.
// One layer = one canvas. Lighting model: a low sun at the left (warm rim on leaves and bark that face it), cool skylight from
// above (violet-blue), ambient occlusion inside crowns, atmospheric perspective (colours blend toward a rose-violet haze with
// depth) and noise mottling on surfaces. No images, no external data. Everything is drawn once per size.
import { valueNoise, fbm, CANVAS_LAYER_IDS, PAINT_LAYERS } from '../elysium_flora.js';
import { seededRandom } from '../elysium_view.js';

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

const HAZE = hex('#a0629f');
const WARM = hex('#ffb27a');
const WHITE = [255, 255, 255];
const TO_LIGHT = { x: -0.95, y: -0.3 };
export const PALETTES = Object.freeze({
  teal: { shadow: hex('#05172c'), mid: hex('#0f4d68'), lit: hex('#42e0c6') },
  violet: { shadow: hex('#100a34'), mid: hex('#3a2c8c'), lit: hex('#b99cff') },
  rose: { shadow: hex('#1f0a2c'), mid: hex('#6a2a7a'), lit: hex('#ff80c8') },
  far: { shadow: hex('#1a1850'), mid: hex('#37307e'), lit: hex('#c88ab8') },
  dark: { shadow: hex('#03060f'), mid: hex('#0a1636'), lit: hex('#2b6b88') },
});
export const GLOW_HUES = Object.freeze({ cyan: hex('#2de2d0'), teal: hex('#14d6b4'), magenta: hex('#ff4fd8'), violet: hex('#a98bff') });

function shadeOf(angle, extra) {
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const lit = nx * TO_LIGHT.x + ny * TO_LIGHT.y;
  return { shade: clamp01(0.42 + 0.38 * lit + 0.2 * Math.max(0, -ny) + extra), lit };
}
function foliage(pal, shade, lit, haze) {
  let c = shade < 0.5 ? mix(pal.shadow, pal.mid, shade * 2) : mix(pal.mid, pal.lit, (shade - 0.5) * 2);
  if (lit > 0.5) c = mix(c, WARM, clamp01((lit - 0.5) * 0.9) * 0.55);
  return mix(c, HAZE, haze);
}

function leafPath(ctx, x, y, a, len, wid, rng) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const bend = (rng() - 0.5) * len * 0.35;
  const j = () => 0.75 + rng() * 0.5;
  const p = (fr, side) => [x + ca * len * fr - sa * (side + bend * fr * fr), y + sa * len * fr + ca * (side + bend * fr * fr)];
  const a1 = p(0.4, wid * j());
  const a2 = p(0.78, wid * 0.55 * j());
  const tip = p(1, 0);
  const b1 = p(0.4, -wid * j());
  const b2 = p(0.78, -wid * 0.55 * j());
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], tip[0], tip[1]);
  ctx.bezierCurveTo(b2[0], b2[1], b1[0], b1[1], x, y);
  ctx.closePath();
}

function branchPath(ctx, s) {
  const pts = [];
  for (let i = 0; i <= 4; i += 1) {
    const t = i / 4;
    const mt = 1 - t;
    const x = mt * mt * s.x0 + 2 * mt * t * s.cx + t * t * s.x1;
    const y = mt * mt * s.y0 + 2 * mt * t * s.cy + t * t * s.y1;
    const dx = 2 * mt * (s.cx - s.x0) + 2 * t * (s.x1 - s.cx);
    const dy = 2 * mt * (s.cy - s.y0) + 2 * t * (s.y1 - s.cy);
    const l = Math.hypot(dx, dy) || 1;
    const w = (s.w0 + (s.w1 - s.w0) * t) / 2;
    pts.push([x - (dy / l) * w, y + (dx / l) * w, x + (dy / l) * w, y - (dx / l) * w]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  for (let i = pts.length - 1; i >= 0; i -= 1) ctx.lineTo(pts[i][2], pts[i][3]);
  ctx.closePath();
}

function puff(ctx, x, y, rx, ry, col, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.02, ry / rx));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(col, a));
  g.addColorStop(0.6, css(col, a * 0.4));
  g.addColorStop(1, css(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function bulb(ctx, x, y, r, col) {
  const R = r * 6;
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, css(col, 0.85));
  g.addColorStop(0.15, css(col, 0.42));
  g.addColorStop(0.5, css(col, 0.1));
  g.addColorStop(1, css(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = css(mix(col, WHITE, 0.7), 0.95);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Mottled darkening tile (alpha noise). Returns a canvas-like object, or null when none can be made. */
export function makeNoiseTile(createCanvas, size = 128, seed = 7) {
  try {
    const cv = createCanvas(size, size);
    const c = cv?.getContext?.('2d');
    if (!c) return null;
    const img = c.createImageData(size, size);
    const n = valueNoise(seed);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const v = fbm(n, x / 14, y / 14, 3);
        const k = (y * size + x) * 4;
        img.data[k + 3] = Math.round(clamp01((v - 0.35) * 2.2) * 255);
      }
    }
    c.putImageData(img, 0, 0);
    return cv;
  } catch {
    return null;
  }
}

function texture(ctx, w, h, tile, alpha, scale) {
  if (!tile) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = alpha;
  ctx.scale(scale, scale);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, w / scale, h / scale);
  ctx.restore();
}

/** Fade what is already painted toward a colour from top (alpha a0) to bottom (alpha a1). */
function veil(ctx, w, h, col, a0, a1, y0 = 0, y1 = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const g = ctx.createLinearGradient(0, h * y0, 0, h * y1);
  g.addColorStop(0, css(col, a0));
  g.addColorStop(1, css(col, a1));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ---------------------------------------------------------------- layers

function paintSky(ctx, p) {
  const { W, H, u, sky } = p;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  [[0, '#060720'], [0.2, '#120f4a'], [0.35, '#2f1d78'], [0.46, '#6a3486'], [0.56, '#d85d7e'], [0.66, '#ffa575'], [0.8, '#4a2468'], [1, '#120a30']]
    .forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Cool aurora wash high up, warm sun glow low left.
  puff(ctx, W * 0.72, H * 0.12, u * 0.7, u * 0.12, hex('#2de2d0'), 0.1);
  puff(ctx, W * 0.3, H * 0.05, u * 0.6, u * 0.1, hex('#a98bff'), 0.14);
  const sg = ctx.createRadialGradient(sky.sun.x, sky.sun.y, 0, sky.sun.x, sky.sun.y, Math.max(W * 0.6, u * 0.8));
  sg.addColorStop(0, 'rgba(255,190,120,0.8)');
  sg.addColorStop(0.25, 'rgba(255,120,130,0.4)');
  sg.addColorStop(1, 'rgba(255,100,160,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);
  for (const s of sky.stars) {
    ctx.fillStyle = `rgba(235,245,255,${(s.a * clamp01(1 - s.y / (H * 0.42))).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ringed giant: back ring, lit body with terminator, front ring.
  const pl = sky.planet;
  const ring = (front) => {
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.rotate(pl.tilt);
    for (const [k, a, wid] of [[1, 0.5, 0.012], [0.86, 0.35, 0.02], [0.72, 0.28, 0.008]]) {
      ctx.strokeStyle = `rgba(${front ? '255,190,230' : '190,160,255'},${a})`;
      ctx.lineWidth = Math.max(1, u * wid);
      ctx.beginPath();
      ctx.save();
      ctx.scale(1, pl.ringRy / pl.ringRx);
      ctx.arc(0, 0, pl.ringRx * k, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      ctx.restore();
      ctx.stroke();
    }
    ctx.restore();
  };
  ring(false);
  const bg = ctx.createRadialGradient(pl.x - pl.r * 0.45, pl.y - pl.r * 0.3, pl.r * 0.1, pl.x, pl.y, pl.r * 1.05);
  [[0, '#f3d4ff'], [0.35, '#a37be8'], [0.75, '#4a34a8'], [1, '#1a1260']].forEach(([o, c]) => bg.addColorStop(o, c));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = `rgba(${i % 2 ? '255,170,220' : '60,40,140'},0.14)`;
    ctx.fillRect(pl.x - pl.r, pl.y - pl.r * 0.7 + i * pl.r * 0.33, pl.r * 2, pl.r * 0.14);
  }
  ctx.fillStyle = 'rgba(6,4,30,0.62)';
  ctx.beginPath();
  ctx.arc(pl.x + pl.r * 0.55, pl.y + pl.r * 0.25, pl.r * 1.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ring(true);
  sky.moons.forEach((m, i) => {
    puff(ctx, m.x, m.y, m.r * 4, m.r * 4, i ? hex('#ff7fd0') : hex('#7fe8ff'), 0.2);
    const mg = ctx.createRadialGradient(m.x - m.r * 0.4, m.y - m.r * 0.4, m.r * 0.1, m.x, m.y, m.r);
    mg.addColorStop(0, i ? '#ffe3f5' : '#eafffb');
    mg.addColorStop(0.7, i ? '#b8789f' : '#6fb7b9');
    mg.addColorStop(1, i ? '#4a2455' : '#1f4a62');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,20,60,0.22)';
    for (let k = 0; k < 4; k += 1) {
      ctx.beginPath();
      ctx.arc(m.x + Math.cos(k * 2.1 + i) * m.r * 0.45, m.y + Math.sin(k * 1.7 + i) * m.r * 0.4, m.r * (0.12 + 0.05 * k), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  for (const c of sky.clouds) {
    const col = mix(hex('#8a68d8'), hex('#ff9a86'), clamp01((c.y / H) * 1.5 - 0.15) * (0.4 + c.warm * 0.6));
    puff(ctx, c.x, c.y, c.rx, c.ry, col, c.a);
  }
}

function paintRidges(ctx, p) {
  const { W, H } = p;
  const step = Math.max(4, Math.round(W / 140));
  for (const r of p.ridges) {
    const n = valueNoise(r.seed);
    const g = ctx.createLinearGradient(0, r.baseY - r.amp, 0, H);
    g.addColorStop(0, css(mix(hex('#7a4a9c'), HAZE, r.haze * 0.6)));
    g.addColorStop(0.25, css(mix(hex('#3a2a7a'), HAZE, r.haze)));
    g.addColorStop(1, css(mix(hex('#2a1a60'), HAZE, r.haze * 0.8)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, H);
    const edge = [];
    for (let x = 0; x <= W + step; x += step) {
      const y = r.baseY - r.amp * fbm(n, (x / W) * r.freq * 2, 0.5, 4);
      edge.push([x, y]);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = css(WARM, 0.18 * r.haze);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  // Floating islands with a lit rim, rocky underside, a few tiny trees and one thin waterfall.
  p.islands.forEach((is, k) => {
    const rng = seededRandom(is.seed);
    const n = valueNoise(is.seed);
    const pts = [];
    for (let i = 0; i <= 8; i += 1) pts.push([is.x - is.w + (2 * is.w * i) / 8, is.y - Math.sin((i / 8) * Math.PI) * is.h * 0.25]);
    for (let i = 1; i < 8; i += 1) {
      const t = i / 8;
      pts.push([is.x + is.w * (1 - t * 2) * (1 - t * 0.2) * (0.6 + 0.5 * n(i, 3)), is.y + is.h * (1.6 * Math.sin(t * Math.PI) ** 0.8) * (0.6 + 0.6 * n(i, 9))]);
    }
    const g = ctx.createLinearGradient(is.x - is.w, 0, is.x + is.w, 0);
    g.addColorStop(0, css(mix(hex('#c88ab8'), HAZE, 0.3)));
    g.addColorStop(0.45, css(mix(hex('#4a3a98'), HAZE, 0.6)));
    g.addColorStop(1, css(mix(hex('#241a60'), HAZE, 0.55)));
    ctx.fillStyle = g;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      const x = is.x - is.w * 0.8 + rng() * is.w * 1.6;
      const y = is.y - Math.sin(((x - is.x + is.w) / (2 * is.w)) * Math.PI) * is.h * 0.25;
      for (let j = 0; j < 4; j += 1) {
        leafPath(ctx, x, y, -Math.PI / 2 + (j - 1.5) * 0.55, is.h * (0.5 + rng() * 0.5), is.h * 0.12, rng);
        ctx.fillStyle = css(mix(hex('#3a8aa8'), HAZE, 0.6), 0.9);
        ctx.fill();
      }
    }
    if (k === 0) {
      const wg = ctx.createLinearGradient(0, is.y + is.h * 0.5, 0, is.y + is.h * 3.5);
      wg.addColorStop(0, 'rgba(220,240,255,0.4)');
      wg.addColorStop(1, 'rgba(220,240,255,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(is.x + is.w * 0.15, is.y + is.h * 0.5, Math.max(1.5, is.w * 0.04), is.h * 3);
    }
  });
}

function crownColor(rim, dy) {
  return mix(mix(PALETTES.far.shadow, PALETTES.far.mid, 0.6 + 0.4 * clamp01(-dy)), PALETTES.far.lit, rim);
}

function paintGiants(ctx, p, ctxInfo) {
  const { u, H } = p;
  for (const g of p.giants) {
    const rng = seededRandom(g.seed);
    const n = valueNoise(g.seed);
    const w0 = g.trunkW;
    const left = [];
    const right = [];
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const y = g.baseY + (g.topY - g.baseY) * t;
      const hw = w0 * (1.9 - 1.1 * t ** 0.7) * (0.9 + 0.2 * n(t * 6, 1));
      left.push([g.x - hw, y]);
      right.push([g.x + hw * 0.95, y]);
    }
    const tg = ctx.createLinearGradient(g.x - w0 * 2, 0, g.x + w0 * 2, 0);
    tg.addColorStop(0, css(mix(hex('#e0a0c0'), HAZE, 0.3)));
    tg.addColorStop(0.3, css(mix(hex('#4a3a98'), HAZE, 0.55)));
    tg.addColorStop(1, css(mix(hex('#1c1658'), HAZE, 0.4)));
    ctx.fillStyle = tg;
    ctx.beginPath();
    left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (let i = right.length - 1; i >= 0; i -= 1) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fill();
    const c = g.crown;
    // Crown mass: many irregular lobes, lit on top and toward the sun, dark underneath.
    g.blobs.forEach((b) => {
      const bx = c.cx + Math.cos(b.a) * b.d * c.rx;
      const by = c.cy + Math.sin(b.a) * b.d * c.ry * (Math.sin(b.a) > 0 ? 0.6 : 1);
      const R = u * 0.07 * b.r;
      const dy = (by - c.cy) / (c.ry + 1);
      const rim = clamp01(0.35 + (-dy) * 0.5 + (-Math.cos(b.a)) * 0.2 + b.k * 0.15);
      ctx.fillStyle = css(mix(crownColor(rim, dy), HAZE, 0.38));
      ctx.beginPath();
      for (let k = 0; k < 11; k += 1) {
        const a = (k / 11) * Math.PI * 2;
        const rr = R * (0.65 + 0.55 * n(bx * 0.05 + k, by * 0.05));
        const x = bx + Math.cos(a) * rr * 1.3;
        const y = by + Math.sin(a) * rr * 0.8;
        if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    });
    // Leaf specks along the crown outline break the blobs into foliage.
    for (let i = 0; i < 90; i += 1) {
      const a = rng() * Math.PI * 2;
      const rr = 0.78 + rng() * 0.3;
      const x = c.cx + Math.cos(a) * c.rx * rr;
      const y = c.cy + Math.sin(a) * c.ry * rr * 1.1;
      const { shade, lit } = shadeOf(a, (rng() - 0.5) * 0.25 + (y < c.cy ? 0.12 : -0.15));
      leafPath(ctx, x, y, a + (rng() - 0.5), u * (0.018 + rng() * 0.03), u * 0.008, rng);
      ctx.fillStyle = css(foliage(PALETTES.far, shade, lit, 0.45));
      ctx.fill();
    }
    ctxInfo.tips.push({ x: c.cx, y: c.cy + c.ry });
  }
  void H;
}

function paintTree(ctx, t, p, rng, n, leavesPer) {
  const pal = PALETTES[t.variant] ?? PALETTES.teal;
  const haze = 0.22;
  const { u } = p;
  for (const s of t.tree.segments) {
    const { shade, lit } = shadeOf(s.angle, -0.18);
    ctx.fillStyle = css(foliage(pal, shade * 0.6, lit * 0.6, haze));
    branchPath(ctx, s);
    ctx.fill();
    if (s.w0 > u * 0.008 && lit > 0.3) {
      ctx.strokeStyle = css(WARM, 0.28 * lit);
      ctx.lineWidth = Math.max(0.8, s.w0 * 0.12);
      ctx.beginPath();
      ctx.moveTo(s.x0 - s.w0 * 0.4, s.y0);
      ctx.quadraticCurveTo(s.cx - s.w0 * 0.4, s.cy, s.x1 - s.w1 * 0.4, s.y1);
      ctx.stroke();
    }
  }
  const leaf = (x, y, a, len) => {
    const inner = clamp01(1 - Math.hypot(x - t.crown.x, y - t.crown.y) / t.crown.r);
    const { shade, lit } = shadeOf(a, -0.3 * inner + (fbm(n, x * 0.02, y * 0.02, 2) - 0.5) * 0.35 + (y < t.crown.y ? 0.08 : -0.06));
    leafPath(ctx, x, y, a, len, len * (0.2 + rng() * 0.12), rng);
    ctx.fillStyle = css(foliage(pal, shade, lit, haze));
    ctx.fill();
    if (shade > 0.62 && len > 5 && rng() < 0.4) {
      ctx.strokeStyle = css(WARM, 0.3);
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  };
  for (const s of t.tree.segments) {
    if (s.level >= 2 && rng() < 0.4) for (let j = 0; j < 3; j += 1) leaf(s.x1, s.y1, s.angle + (j - 1) * 0.9 + (rng() - 0.5), u * (0.016 + rng() * 0.02));
  }
  for (const tip of t.tree.tips) {
    for (let j = 0; j < leavesPer; j += 1) {
      const a = tip.angle + ((j / Math.max(1, leavesPer - 1)) - 0.5) * 3 + (rng() - 0.5) * 0.6;
      leaf(tip.x, tip.y, a, u * (0.024 + rng() * 0.034));
    }
  }
  for (const fr of t.fronds) {
    ctx.strokeStyle = css(foliage(pal, 0.3, 0, haze), 0.9);
    ctx.lineWidth = Math.max(1, u * 0.003);
    ctx.beginPath();
    fr.spine.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.stroke();
    for (const lf of fr.leaflets) leaf(lf.x, lf.y, lf.a, lf.len);
  }
}

function paintCanopy(ctx, p, info, tile, leavesPer) {
  const n = valueNoise(p.seed + 9);
  for (const t of p.trees) {
    const rng = seededRandom(t.seed);
    paintTree(ctx, t, p, rng, n, leavesPer);
    info.tips.push(...t.tree.tips);
  }
  veil(ctx, p.W, p.H, HAZE, 0, 0.5, 0.45, 1);
  texture(ctx, p.W, p.H, tile, 0.5, 2);
}

function paintTrunks(ctx, p, tile, leavesPer) {
  const { W, H, u } = p;
  for (const t of p.trunks) {
    const rng = seededRandom(t.seed);
    const n = valueNoise(t.seed);
    // limbs first (behind the trunk)
    for (const s of t.limbs.segments) {
      const { shade, lit } = shadeOf(s.angle, -0.25);
      ctx.fillStyle = css(foliage(PALETTES.dark, shade, lit, 0));
      branchPath(ctx, s);
      ctx.fill();
    }
    for (const tip of t.limbs.tips) {
      for (let j = 0; j < leavesPer + 2; j += 1) {
        const a = tip.angle + ((j / (leavesPer + 1)) - 0.5) * 3 + (rng() - 0.5) * 0.5;
        const { shade, lit } = shadeOf(a, -0.1 + (rng() - 0.5) * 0.2);
        const len = u * (0.05 + rng() * 0.05);
        leafPath(ctx, tip.x, tip.y, a, len, len * 0.24, rng);
        ctx.fillStyle = css(foliage(PALETTES.dark, shade, lit, 0));
        ctx.fill();
      }
    }
    const left = [];
    const right = [];
    for (let i = 0; i <= 26; i += 1) {
      const y = t.baseY + (t.topY - t.baseY) * (i / 26);
      const flare = ((y / H) ** 7) * 1.1;
      const hw = t.w * (0.6 + flare + 0.12 * n(i * 0.4, 2));
      left.push([t.x - hw * 0.95, y]);
      right.push([t.x + hw, y]);
    }
    const g = ctx.createLinearGradient(t.x - t.w * 1.4, 0, t.x + t.w * 1.4, 0);
    g.addColorStop(0, '#7a4a78');
    g.addColorStop(0.09, '#26235a');
    g.addColorStop(0.45, '#0a1030');
    g.addColorStop(0.9, '#060a20');
    g.addColorStop(1, '#0f4057');
    ctx.fillStyle = g;
    ctx.beginPath();
    left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (let i = right.length - 1; i >= 0; i -= 1) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fill();
    // bark fibres following the trunk
    for (let k = 0; k < p.barkLines; k += 1) {
      const f = rng() * 2 - 1;
      const y0 = rng() * H;
      const y1 = y0 + H * (0.12 + rng() * 0.3);
      const dark = rng() < 0.65;
      ctx.strokeStyle = dark ? 'rgba(0,0,12,0.4)' : 'rgba(255,170,150,0.1)';
      ctx.lineWidth = 0.7 + rng() * 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 6; i += 1) {
        const y = y0 + ((y1 - y0) * i) / 6;
        const hw = t.w * (0.6 + ((y / H) ** 7) * 1.1);
        const x = t.x + f * hw * 0.9 + (n(i * 0.7 + k, y * 0.01) - 0.5) * hw * 0.25;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // hanging vines with glowing beads, moss glow on the bark
    ctx.save();
    for (const v of t.vines) {
      ctx.strokeStyle = 'rgba(8,24,44,0.95)';
      ctx.lineWidth = Math.max(1.2, u * 0.003);
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      ctx.quadraticCurveTo(v.x + v.sway, v.y + v.len * 0.5, v.x - v.sway * 0.3, v.y + v.len);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    t.vines.forEach((v, i) => {
      for (let j = 0; j < 3; j += 1) bulb(ctx, v.x + v.sway * 0.4 * (j / 3), v.y + v.len * (0.55 + j * 0.15), Math.max(1.4, u * 0.0022), GLOW_HUES[['cyan', 'teal', 'magenta', 'violet'][(i + j) % 4]]);
    });
    for (let k = 0; k < 7; k += 1) {
      const y = H * (0.25 + rng() * 0.6);
      bulb(ctx, t.x - t.w * 0.2 + rng() * t.w * 0.5, y, Math.max(1.2, u * 0.0018), GLOW_HUES[k % 2 ? 'teal' : 'cyan']);
    }
    ctx.restore();
  }
  veil(ctx, W, H, HAZE, 0, 0.08, 0.6, 1);
  texture(ctx, W, H, tile, 0.45, 2);
}

function paintFronds(ctx, p, tile) {
  const { u } = p;
  for (const fr of p.fronds) {
    const rng = seededRandom(fr.seed);
    ctx.strokeStyle = 'rgba(4,8,22,1)';
    ctx.lineWidth = Math.max(1.5, u * 0.0055);
    ctx.lineCap = 'round';
    ctx.beginPath();
    fr.spine.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.stroke();
    for (const lf of fr.leaflets) {
      const { shade, lit } = shadeOf(lf.a, (rng() - 0.5) * 0.2 - 0.08);
      leafPath(ctx, lf.x, lf.y, lf.a, lf.len, lf.w, rng);
      ctx.fillStyle = css(foliage(PALETTES.dark, shade, lit, 0));
      ctx.fill();
      if (lit > 0.35) {
        ctx.strokeStyle = css(WARM, 0.35 * lit);
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
  }
  texture(ctx, p.W, p.H, tile, 0.4, 2);
}

function paintMistFar(ctx, p) {
  for (const m of p.mistFar) puff(ctx, m.x, m.y, m.rx, m.ry, mix(hex('#c487c8'), hex('#8a70e0'), (m.y / p.H) * 0.5), m.a * 1.5);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const s of p.shafts) {
    const g = ctx.createLinearGradient(s.x, 0, s.x + s.skew, p.H * 0.75);
    g.addColorStop(0, `rgba(255,190,150,${s.a})`);
    g.addColorStop(1, 'rgba(255,190,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(s.x, 0);
    ctx.lineTo(s.x + s.w, 0);
    ctx.lineTo(s.x + s.w * 2.2 + s.skew, p.H * 0.75);
    ctx.lineTo(s.x + s.skew, p.H * 0.75);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintMistNear(ctx, p) {
  for (const m of p.mistNear) puff(ctx, m.x, m.y, m.rx, m.ry, mix(hex('#5fd0c8'), hex('#b080d8'), (m.x / p.W)), m.a * 1.3);
}

function paintGlow(ctx, p, group, info) {
  ctx.globalCompositeOperation = 'lighter';
  for (const g of p.glows) {
    if (g.group !== group) continue;
    const rng = seededRandom(g.seed);
    const col = GLOW_HUES[g.hue] ?? GLOW_HUES.cyan;
    for (let i = 0; i < g.n; i += 1) {
      const a = rng() * Math.PI * 2;
      const d = rng() ** 0.6 * g.spread;
      bulb(ctx, g.x + Math.cos(a) * d, g.y + Math.sin(a) * d * 0.8, Math.max(1.2, p.u * (0.0016 + rng() * 0.0026)), col);
    }
  }
  void info;
}

/** Depth of field: redraw the finished layer through a small blur (skipped when the context has no `filter`, e.g. Safari). */
function soften(ctx, plan, res, px, createCanvas) {
  const src = ctx.canvas;
  if (!src || !createCanvas || !('filter' in ctx)) return;
  const tmp = createCanvas(src.width, src.height);
  const tctx = tmp?.getContext?.('2d');
  if (!tctx) return;
  tctx.drawImage(src, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, src.width, src.height);
  ctx.filter = `blur(${(px * res).toFixed(1)}px)`;
  ctx.drawImage(tmp, 0, 0);
  ctx.filter = 'none';
}

/** Paint one layer. `ctx` draws in plan coordinates; `res` is the bitmap scale. Never throws for unknown ids. */
export function paintLayer(id, ctx, plan, opts = {}) {
  const res = opts.res ?? 1;
  const info = opts.info ?? { tips: [] };
  ctx.setTransform(res, 0, 0, res, 0, 0);
  ctx.clearRect(0, 0, plan.W, plan.H);
  const leaves = opts.leaves ?? 8;
  switch (id) {
    case 'sky': paintSky(ctx, plan); break;
    case 'ridges': paintRidges(ctx, plan); veil(ctx, plan.W, plan.H, HAZE, 0.08, 0.3, 0.5, 1); soften(ctx, plan, res, 1.5, opts.createCanvas); break;
    case 'giants': paintGiants(ctx, plan, info); veil(ctx, plan.W, plan.H, HAZE, 0, 0.35, 0.3, 0.8); texture(ctx, plan.W, plan.H, opts.tile, 0.25, 2); soften(ctx, plan, res, 2.5, opts.createCanvas); break;
    case 'mist-far': paintMistFar(ctx, plan); break;
    case 'canopy': paintCanopy(ctx, plan, info, opts.tile, leaves); break;
    case 'glow-a': paintGlow(ctx, plan, 0, info); break;
    case 'glow-b': paintGlow(ctx, plan, 1, info); break;
    case 'glow-c': paintGlow(ctx, plan, 2, info); break;
    case 'trunks': paintTrunks(ctx, plan, opts.tile, Math.max(3, leaves - 3)); break;
    case 'fronds': paintFronds(ctx, plan, opts.tile); break;
    case 'mist-near': paintMistNear(ctx, plan); break;
    default: break;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/**
 * Paint every canvas layer. `targets` maps layer id to { ctx } (res comes from PAINT_LAYERS). Returns { layers, ms }.
 * `opts.createCanvas(w, h)` makes the small offscreen tile; `opts.now()` is the clock (injectable for tests).
 */
export function paintAll(targets, plan, opts = {}) {
  const now = opts.now ?? (() => Date.now());
  const start = now();
  const tile = makeNoiseTile(opts.createCanvas ?? (() => null), 128, plan.seed);
  const info = { tips: [] };
  const done = [];
  for (const layer of PAINT_LAYERS) {
    const target = targets[layer.id];
    if (!target || !CANVAS_LAYER_IDS.includes(layer.id)) continue;
    paintLayer(layer.id, target.ctx, plan, { res: layer.res, tile, info, leaves: opts.leaves, createCanvas: opts.createCanvas });
    done.push(layer.id);
  }
  return { layers: done, ms: now() - start };
}
