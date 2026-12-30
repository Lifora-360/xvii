import { useSyncExternalStore } from 'react';
import { iso } from './dates';
import { get, set, toast } from './store';
/** The running timer belongs to this device. Finished time goes into your data and syncs. */
export type Run = { end: number; min: number; what: string; left?: number };
const K = 'xvii.focus', C = 'xvii.chime', subs = new Set<() => void>(), read = (): Run | null => { try { const r = JSON.parse(localStorage.getItem(K) || 'null'); return r && r.end > 0 && r.min > 0 ? r : null; } catch { return null; } };
let run = read(), now = Date.now(), ding: AudioContext | null = null;
const tell = () => { now = Date.now(); subs.forEach(f => f()); }, put = (r: Run | null) => { run = r; try { if (r) localStorage.setItem(K, JSON.stringify(r)); else localStorage.removeItem(K); } catch { /* it still runs while this page is open */ } tell(); };
export const chime = { get: () => { try { return localStorage.getItem(C) === '1'; } catch { return false; } }, set: (on: boolean) => { try { localStorage.setItem(C, on ? '1' : '0'); } catch { /* not kept */ } if (on) { wake(); ring(); } tell(); } };
const wake = () => { try { ding ??= new AudioContext(); void ding.resume(); } catch { ding = null; } };
const ring = () => { if (!ding) return; const t = ding.currentTime + .03; [523.25, 783.99].forEach((f, i) => { const o = ding!.createOscillator(), g = ding!.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .28); g.gain.linearRampToValueAtTime(.16, t + i * .28 + .03); g.gain.exponentialRampToValueAtTime(.0001, t + i * .28 + 1.8); o.connect(g).connect(ding!.destination); o.start(t + i * .28); o.stop(t + i * .28 + 1.9); }); };
const keep = (r: Run, min: number, at: number) => { const id = 'f' + r.end; if (get().focus.some(f => f.id === id)) return; set(s => { s.focus.push({ id, date: iso(new Date(at)), min, what: r.what }); if (min >= 10) s.xp += 5; }, `${min} minute${min === 1 ? '' : 's'} saved`); };
export const leftMs = (r: Run) => Math.max(0, r.left ?? r.end - now);
export const start = (min: number, what: string) => { if (chime.get()) wake(); put({ end: Date.now() + min * 6e4, min, what }); };
export const pause = () => { if (run && run.left === undefined) put({ ...run, left: Math.max(1000, run.end - Date.now()) }); };
export const resume = () => { if (chime.get()) wake(); if (run?.left !== undefined) put({ end: Date.now() + run.left, min: run.min, what: run.what }); };
/** Stop early. Whole minutes are kept; less than one is let go. */
export const stop = (save: boolean) => { const r = run; if (!r) return; const m = Math.floor((r.min * 6e4 - (r.left ?? r.end - Date.now())) / 6e4); put(null); if (save && m > 0) keep(r, Math.min(m, r.min), Date.now()); };
function check() { if (!run) return; tell(); if (run.left === undefined && now >= run.end) { const r = run; put(null); keep(r, r.min, r.end); if (now - r.end < 5000) { if (chime.get()) ring(); navigator.vibrate?.([200, 90, 200]); } else toast(`Your ${r.min} minutes of focus were saved`); } }
if (typeof window !== 'undefined') { setInterval(check, 500); addEventListener('storage', e => { if (e.key === K) { run = read(); tell(); } }); }
let snap = { run, now }; const view = () => { if (snap.run !== run || run && snap.now !== now) snap = { run, now }; return snap; };
export const useFocus = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, view).run;
export const mmss = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
