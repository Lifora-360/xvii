import { C, KINDS, Scene, TAU, clamp, ease, flower, glow, hill, lin, rad, ridge, rng } from './kit';
import moonUrl from '../ui/moon.webp';
const moon = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: moonUrl }) : null;
const make = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
const GLOW = ['rgba(255,120,110,1)', 'rgba(255,244,205,1)', 'rgba(140,160,255,1)', 'rgba(255,150,205,1)', 'rgba(255,200,110,1)', 'rgba(200,150,255,1)'];
/** Every flower is drawn once by day and once as its own lamp, then only stamped, so a whole valley stays light on a phone. */
let stamps: { day: HTMLCanvasElement; night: HTMLCanvasElement }[] | null = null;
const SZ = 132;
function flowers() {
  return stamps ||= KINDS.flatMap((_, k) => [0, 1].map(turn => {
    const day = make(SZ, SZ), night = make(SZ, SZ), a = day.getContext('2d')!, b = night.getContext('2d')!, m = SZ / 2, R = SZ * .3; flower(a, m, m, R, k, 1, turn * .7 + k);
    glow(b, m, m, m, GLOW[k], .55); b.drawImage(day, 0, 0); const t = make(SZ, SZ), c = t.getContext('2d')!; c.drawImage(day, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(20,18,70,.38)'; c.fillRect(0, 0, SZ, SZ); b.drawImage(t, 0, 0);
    b.globalCompositeOperation = 'lighter'; b.globalAlpha = .38; b.drawImage(day, 0, 0); b.globalAlpha = 1; glow(b, m, m, R * .85, 'rgba(255,240,200,1)', .42); return { day, night };
  }));
}
let spark: HTMLCanvasElement | null = null;
const fly = () => { if (!spark) { spark = make(32, 32); const c = spark.getContext('2d')!; c.fillStyle = rad(c, 16, 16, 16, [0, 'rgba(255,255,235,1)'], [.16, 'rgba(255,236,150,.95)'], [.42, 'rgba(255,205,90,.28)'], [1, 'rgba(255,190,70,0)']); c.fillRect(0, 0, 32, 32); } return spark; };
/** Points along the strokes of a word, spread evenly so few fireflies can still spell it. */
function spell(word: string, w: number, h: number, max: number): [number, number][] {
  const k = make(w, h), c = k.getContext('2d', { willReadFrequently: true })!; let s = h; c.textAlign = 'center'; c.textBaseline = 'middle'; const font = () => { c.font = `600 ${s}px Corm, Georgia, serif`; }; font(); s = Math.min(h * .92, s * w * .96 / Math.max(1, c.measureText(word).width)); font(); c.fillText(word, w / 2, h / 2);
  const d = c.getImageData(0, 0, k.width, k.height).data, on: [number, number][] = []; for (let y = 0; y < k.height; y += 2) for (let x = 0; x < k.width; x += 2) if (d[(y * k.width + x) * 4 + 3] > 120) on.push([x, y]);
  const r = rng(5); for (let i = on.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [on[i], on[j]] = [on[j], on[i]]; }
  let gap = Math.sqrt(on.length * 4 / max) * 1.15, out: [number, number][] = []; for (let n = 0; n < 6; n++) { out = []; for (const p of on) if (out.every(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > gap * gap)) { out.push(p); if (out.length >= max) break; } if (out.length > max * .8) break; gap *= .85; } return out;
}
/** Golden hour turns to night as the day's habits are done. At the end the fireflies write a word. */
export function garden(word = ''): Scene {
  const say = (word.trim() || 'well done').slice(0, 16), r1 = ridge(13), r2 = ridge(27), r3 = ridge(35), stars = Array.from({ length: 150 }, (_, i) => { const r = rng(i + 700); return [r(), r() ** 1.3 * .46, .4 + r() ** 4 * 1.1, r() * TAU]; });
  const HZ = .47, F = Array.from({ length: 210 }, (_, i) => { const r = rng(i * 17 + 3); return { x: (r() * .035 + i * .618034) % 1, d: r() ** .7, k: Math.floor(r() * 12), p: r() * TAU, s: .75 + r() * .5, late: r() * .55 }; }).sort((a, b) => a.d - b.d);
  let dark: HTMLCanvasElement | null = null, pts: [number, number][] = [], form = 0, last = -1, W = 0;
  const path = (y: number, w: number, h: number) => w * (.5 + .16 * Math.sin((y / h - HZ) * 7.5 + .4) * (1 - (y / h - HZ)));
  const valley = (c: C, w: number, h: number, n: boolean) => {
    const hz = h * HZ; c.fillStyle = n ? lin(c, 0, 0, 0, hz, [0, '#050818'], [.55, '#101a44'], [1, '#34407e']) : lin(c, 0, 0, 0, hz, [0, '#5b6a9c'], [.4, '#c98a93'], [.75, '#f6b07c'], [1, '#ffe0a3']); c.fillRect(0, 0, w, h);
    if (!n) { const sx = w * .5, sy = hz * .84; glow(c, sx, sy, h * .55, 'rgba(255,205,130,1)', .6); c.fillStyle = rad(c, sx, sy, h * .05, [0, '#fffbe8'], [.8, '#ffeeb8'], [1, 'rgba(255,235,180,0)']); c.beginPath(); c.arc(sx, sy, h * .05, 0, TAU); c.fill(); }
    hill(c, w, h, x => hz + h * .02 - h * .30 * r1(x / h * 1.3 + 3) * (.45 + 1.1 * Math.abs(x / w - .5)), n ? lin(c, 0, hz * .5, 0, hz, [0, '#141c4a'], [1, '#2b3570']) : lin(c, 0, hz * .5, 0, hz, [0, '#8a6f92'], [1, '#eab08c']));
    hill(c, w, h, x => hz + h * .03 - h * .22 * r2(x / h * 1.9) * (.25 + 1.6 * Math.abs(x / w - .5)), n ? '#0f1840' : lin(c, 0, hz * .7, 0, hz * 1.05, [0, '#6b6a72'], [1, '#a68f72']));
    c.fillStyle = n ? lin(c, 0, hz, 0, h, [0, '#16284a'], [.3, '#0f2436'], [1, '#050d16']) : lin(c, 0, hz, 0, h, [0, '#c5b063'], [.22, '#7f9a4c'], [1, '#2c4f2b']); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 4; x += 4) c.lineTo(x, hz + h * .035 - h * .05 * r3(x / h * 2) * (.3 + Math.abs(x / w - .5) * 2)); c.lineTo(w, h); c.fill();
    const edge = (y: number) => (.006 + .075 * ((y - hz) / (h - hz)) ** 1.5) * Math.min(w, h * 1.4); c.beginPath(); for (let y = hz + h * .03; y <= h + 4; y += 4) c.lineTo(path(y, w, h) - edge(y), y); for (let y = h + 4; y >= hz + h * .03; y -= 4) c.lineTo(path(y, w, h) + edge(y), y); c.fillStyle = n ? lin(c, 0, hz, 0, h, [0, '#5a68ac'], [.5, '#28346e'], [1, '#121a40']) : lin(c, 0, hz, 0, h, [0, '#ffe3ac'], [.4, '#e8b58c'], [1, '#8f8ba6']); c.fill();
    const r = rng(8), G = n ? ['#1d3f4c', '#16303f', '#2a4f5c'] : ['#a3ad54', '#6f9347', '#c4bb66'], count = Math.min(5200, Math.round(w * h / 150)); c.lineCap = 'round'; for (let i = 0; i < count; i++) { const d = r() ** .8, y = hz + h * .035 + d * (h * .98 - hz), x = r() * w, H = h * (.008 + d * .055) * (.6 + r() * .7), b = (r() - .5) * H * .8; if (Math.abs(x - path(y, w, h)) < edge(y) + H * .1) { r(); continue; } c.globalAlpha = .35 + .45 * r(); c.strokeStyle = G[i % 3]; c.lineWidth = Math.max(.6, h * .0032 * d); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + b * .2, y - H * .6, x + b, y - H); c.stroke(); } c.globalAlpha = 1;
  };
  return {
    back(c, w, h) { valley(c, w, h, false); const m = c.getTransform().a; dark = make(w * m, h * m); const b = dark.getContext('2d')!; b.scale(m, m); valley(b, w, h, true); W = 0; },
    frame(c, w, h, t, v, done) {
      const n = ease(clamp(done * 1.12)), hz = h * HZ, S = flowers(), sp = fly(); if (dark && n > 0) { c.globalAlpha = n; c.drawImage(dark, 0, 0, w, h); c.globalAlpha = 1; }
      if (n > .3) { const a = (n - .3) / .7; c.fillStyle = '#fff'; for (const [x, y, s, p] of stars) { c.globalAlpha = a * (.3 + .5 * (.5 + .5 * Math.sin(t * .8 + p * 5))); c.beginPath(); c.arc(x * w, y * h, s, 0, TAU); c.fill(); } const M = h * .085, mx = w * .84, my = h * ((w < 640 ? .50 : .42) - .20 * a); c.globalAlpha = a; glow(c, mx, my, M * 3.2, 'rgba(205,215,255,.6)', .5); if (moon?.complete) c.drawImage(moon, mx - M / 2, my - M / 2, M, M); c.globalAlpha = 1; }
      c.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const f = Math.max(0, Math.sin(t * 1.2 + i * 5.3)), y = hz + h * (.05 + .46 * (i / 24) ** 1.4); c.globalAlpha = f * f * .4; c.fillRect(path(y, w, h) + Math.sin(i * 7.7) * h * .05 * (i / 24) - 4, y, 3 + i * .5, 1); } c.globalAlpha = 1;
      const N = Math.max(1, v.length), few = w < 640 ? 2 : 1, wind = (x: number, p: number) => Math.sin(t * .8 + x * 5 + p * .3) * .5 + Math.sin(t * .37 + x * 2.4) * .7;
      for (let i = 0; i < F.length; i += few) {
        const f = F[i], y = hz + h * .07 + f.d * h * .47, near = .16 + f.d * .84; let x = f.x * w; const mid = path(y, w, h), keep = Math.min(w, h * 1.4) * (.01 + .085 * f.d ** 1.5) + h * .02 * near; if (Math.abs(x - mid) < keep) x = mid + (x < mid ? -1 : 1) * (keep + f.s * h * .02);
        const o = v[(i / few | 0) % N] ?? 0, g = ease(clamp(o * 1.7 - f.late)), H = h * .115 * near * f.s * (.45 + .55 * g), sw = wind(f.x, f.p) * H * .09, r = h * .053 * near * f.s, X = x + sw, Y = y - H;
        c.strokeStyle = n > .5 ? '#1f4a4a' : '#5a7d3c'; c.lineWidth = Math.max(.6, r * .07); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - H * .5, X, Y); c.stroke();
        if (g < .12) { c.fillStyle = n > .5 ? '#3f6c66' : '#8fae5c'; c.beginPath(); c.ellipse(X, Y, r * .13, r * .22, sw * .03, 0, TAU); c.fill(); if (g < .02) continue; }
        const k = S[f.k], q = r * 2 * (.25 + .75 * g), lit = n * (.86 + .14 * Math.sin(t * 1.1 + f.p * 3)); if (n < 1) { c.globalAlpha = Math.min(1, g * 4) * Math.min(1, (1 - n) * 2); c.drawImage(k.day, X - q / 2, Y - q / 2, q, q); } if (n > 0) { c.globalAlpha = Math.min(1, g * 4) * lit; c.drawImage(k.night, X - q / 2, Y - q / 2, q, q); } c.globalAlpha = 1;
      }
      const dt = last < 0 ? 0 : clamp(t - last, 0, .1); last = t; const full = done > .995 && v.length > 0; form = dt === 0 && t === 14 ? +full : clamp(form + (full ? dt / 3.6 : -dt / 1.2)); if (n < .25) return;
      const bw = Math.min(w * .84, h * 1.15), bh = Math.min(h * .27, bw * .34), M = w < 640 ? 170 : 260; if (W !== w) { W = w; pts = spell(say, bw, bh, M); }
      const cx = w < 640 ? (w - bw) / 2 : Math.min(w - bw - 20, w * .57 - bw / 2), cy = h * (w < 640 ? .40 : .33) - (w < 640 ? 0 : bh * .1), a = (n - .25) / .75; c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0, L = Math.max(pts.length, 44); i < L; i++) { const free = i < 44; if (!free && form <= 0) break; const r = rng(i * 11 + 9), ph = r() * TAU, fx = w * (r() + .05 * Math.sin(t * .21 + ph) + .03 * Math.sin(t * .5 + ph * 2)), fy = h * (.44 + r() * .46 + .035 * Math.sin(t * .33 + ph * 1.7)), late = r() * .45, e = i < pts.length ? ease(clamp((form - late) / .55)) : 0, bl = .35 + .65 * Math.max(0, Math.sin(t * (.7 + r() * .7) + ph)); let x = fx, y = fy, s = h * .026, al = bl;
        if (e > 0) { const [px, py] = pts[i], bend = Math.sin(e * Math.PI) * h * .10; x = fx + (cx + px - fx) * e + Math.cos(ph) * bend + Math.sin(t * 1.3 + ph) * .7; y = fy + (cy + py - fy) * e + Math.sin(ph) * bend + Math.cos(t * 1.1 + ph) * .7; s = h * .026 + (Math.max(9, bh * .13) - h * .026) * e; al = bl + (.8 + .2 * Math.sin(t * 2 + ph) - bl) * e; } else if (!free) continue; if (!free) al *= Math.min(1, e * 3); c.globalAlpha = al * a; c.drawImage(sp, x - s / 2, y - s / 2, s, s); }
      c.restore();
    },
  };
}
