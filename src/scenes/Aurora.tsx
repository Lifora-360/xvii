import { useEffect, useRef } from 'react';
import { hill, lin, ridge, rng, TAU } from './kit';
import { reduced } from './SceneView';
/** Northern lights behind the page. The light is drawn very small and stretched, so it stays soft and costs almost nothing. */
export function Aurora({ motion }: { motion: boolean }) {
  const land = useRef<HTMLCanvasElement>(null), sky = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const L = land.current!, A = sky.current!, a = A.getContext('2d')!, live = motion && !reduced(); let w = 0, h = 0, raf = 0, last = -99;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = L.clientHeight || innerHeight; L.width = w * d; L.height = h * d; A.width = Math.min(220, Math.ceil(w / 6)); A.height = Math.ceil(h / 7);
      const c = L.getContext('2d')!, r1 = ridge(47), r2 = ridge(58), r = rng(91); c.scale(d, d); c.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { c.globalAlpha = .15 + r() * .5; c.beginPath(); c.arc(r() * w, r() * h * .62, .4 + r() ** 5 * 1, 0, TAU); c.fill(); } c.globalAlpha = 1;
      const base = h * .80, k = Math.max(h, 700), f1 = (x: number) => base - k * .34 * r1(x / k * 1.5 + 6) + k * .06, f2 = (x: number) => base - k * .20 * r2(x / k * 2.2) + k * .09;
      hill(c, w, h, f1, lin(c, 0, base - k * .25, 0, base + k * .05, [0, '#0f3328'], [1, '#071d15'])); c.strokeStyle = 'rgba(170,255,205,.16)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= w; x += 3) c.lineTo(x, f1(x)); c.stroke(); hill(c, w, h, f2, lin(c, 0, base - k * .1, 0, h, [0, '#082018'], [1, '#030d08']));
    };
    const paint = (t: number) => {
      const W = A.width, H = A.height; a.globalCompositeOperation = 'source-over'; a.fillStyle = lin(a, 0, 0, 0, H, [0, '#020a0d'], [.5, '#06201b'], [.85, '#0a3324'], [1, '#04120c']); a.fillRect(0, 0, W, H); a.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) for (let x = 0; x < W; x++) { const u = x / W * (3.2 + b * .7) + b * 2.1, y = H * (.25 + b * .05 + .09 * Math.sin(u + t * .07 + b) + .05 * Math.sin(u * 2.7 - t * .11)), T = H * (.24 + .07 * Math.sin(u * 2.1 + t * .13 + b)), ray = .62 + .38 * Math.sin(u * 17 + Math.sin(u * 5 + t * .2) * 3 + t * .25), k = (.5 + .5 * Math.sin(u * 1.3 - t * .06 + b * 1.7)) * ray * [.8, .55, .34][b]; if (k < .02) continue; const m = ['80,255,150', '60,235,170', '110,160,255'][b]; a.fillStyle = lin(a, 0, y - T, 0, y + H * .06, [0, `rgba(${m},0)`], [.55, `rgba(${m},${k * .35})`], [.88, `rgba(${m},${k})`], [1, `rgba(${m},0)`]); a.fillRect(x, y - T, 1, T + H * .06); }
    };
    const loop = (now: number) => { if (document.hidden) { raf = 0; return; } if (now - last > 66) { last = now; paint(now / 1000); } raf = requestAnimationFrame(loop); }, go = () => { if (live) { if (!raf) raf = requestAnimationFrame(loop); } else paint(20); }, re = () => { if (innerWidth !== w || Math.abs((L.clientHeight || innerHeight) - h) > 120) { size(); if (!live) paint(20); } };
    size(); go(); addEventListener('resize', re); document.addEventListener('visibilitychange', go); return () => { cancelAnimationFrame(raf); raf = -1; removeEventListener('resize', re); document.removeEventListener('visibilitychange', go); };
  }, [motion]);
  return <div className="aur" aria-hidden="true"><canvas ref={sky} /><canvas ref={land} /></div>;
}
