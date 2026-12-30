import { useEffect, useRef } from 'react';
import type { Scene } from './kit';
import { garden } from './garden';
import { koi, meadow, night, reef, village } from './worlds';
export const WORLDS: Record<string, { name: string; note: string; unit: string; make: (word?: string) => Scene }> = {
  meadow: { name: 'Meadow', note: 'Flowers bloom', unit: 'in bloom', make: () => meadow(false) }, koi: { name: 'Koi pond', note: 'Lotuses open', unit: 'lotuses', make: () => koi() }, sunset: { name: 'Sunset valley', note: 'Flowers bloom at dusk', unit: 'in bloom', make: () => meadow(true) }, garden: { name: 'Night garden', note: 'Flowers glow, fireflies write', unit: 'in bloom', make: garden },
  night: { name: 'Night sky', note: 'Stars join up', unit: 'stars', make: () => night() }, reef: { name: 'Coral reef', note: 'Shells open', unit: 'pearls', make: () => reef() }, village: { name: 'Snow village', note: 'Windows light up', unit: 'windows', make: () => village() },
};
export const SLOTS = [['morning', 'meadow', 'Morning'], ['noon', 'koi', 'Afternoon'], ['evening', 'sunset', 'Evening'], ['night', 'night', 'Night']] as const;
export const slotNow = (h = new Date().getHours()) => h >= 5 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Draws one living world. Each habit is one thing in it, and it grows when the habit is done. */
export function SceneView({ world, states, motion = true, still = false, word = '' }: { word?: string; world: string; states: boolean[]; motion?: boolean; still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), st = useRef(states), kick = useRef<() => void>(() => {}); st.current = states;
  useEffect(() => { kick.current(); }, [states.join()]);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext('2d')!, sc = WORLDS[world].make(word), back = document.createElement('canvas'); let v = st.current.map(x => still ? +x : 0), raf = 0, last = 0, w = 0, h = 0, seen = true, dead = false; const live = motion && !still && !reduced(), t0 = Math.random() * 60;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, still ? 1 : 1.75); if (!r.width || !r.height) return; w = r.width; h = r.height; cv.width = back.width = Math.round(w * d); cv.height = back.height = Math.round(h * d); const b = back.getContext('2d')!; b.setTransform(d, 0, 0, d, 0, 0); sc.back(b, w, h); c.setTransform(d, 0, 0, d, 0, 0); };
    const paint = (now: number) => { if (!w) return; const s = st.current; if (v.length !== s.length) v = s.map((x, i) => v[i] ?? +x); const dt = Math.min(.1, (now - last) / 1000 || .03); last = now; let mv = false; v = v.map((x, i) => { const g = s[i] ? 1 : 0; if (!live) return g; const y = x + Math.sign(g - x) * Math.min(Math.abs(g - x), dt * .75); if (y !== x) mv = true; return y; }); void mv; c.save(); c.drawImage(back, 0, 0, w, h); sc.frame(c, w, h, live ? t0 + now / 1000 : 14, v, v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0); c.restore(); };
    const loop = (now: number) => { if (dead || !seen || document.hidden) { raf = 0; return; } if (now - last > 30) paint(now); raf = requestAnimationFrame(loop); }; const go = () => { if (live) { if (!raf) raf = requestAnimationFrame(loop); } else paint(0); }; kick.current = go;
    const ro = new ResizeObserver(() => { size(); live ? go() : paint(0); }); ro.observe(cv); const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); }); io.observe(cv); const vis = () => go(); document.addEventListener('visibilitychange', vis); size(); go(); const late = setTimeout(() => { size(); go(); }, 500);
    return () => { dead = true; clearTimeout(late); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [world, motion, still, word]);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
