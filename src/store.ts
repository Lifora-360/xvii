import { useSyncExternalStore } from 'react';
import { addDays, diffDays, dow, lastN, today, weekStart } from './dates';
import { EX } from './data/exercises';
import { SUBJECTS } from './data/upsc';
export type Day = { water?: number; sleep?: number; move?: number; steps?: number; protein?: number; pages?: number; mood?: number; energy?: number; line?: string; note?: string; grat?: string[] };
export type Habit = { id: string; name: string; tint: number; days: number[]; log: Record<string, 1> };
export type Ev = { id: string; title: string; date: string; start: number; dur: number; repeat: number[] | null; done: Record<string, 1>; skip: Record<string, 1> };
export type Task = { id: string; title: string; date: string | null; done: string | null; top?: string };
export type Node = { id: string; parent: string | null; title: string; done?: boolean; dx?: number; dy?: number };
export type LSet = { reps: number; done: boolean };
export type LEx = { ex: string; kg: number; sets: LSet[] };
export type Routine = { id: string; name: string; ex: { ex: string; sets: number; reps: number; kg: number }[] };
export type Topic = { done?: string; conf?: number; rev?: number; due?: string };
export type Study = { exam: string; target: number; optional: { name: string; topics: string[] }; topics: Record<string, Topic>; cards: Record<string, { box: number; due: string }>; sessions: { date: string; min: number; subj: string }[]; mocks: { date: string; right: number; wrong: number; skip: number; score: number; max: number; sec: number; by: Record<string, [number, number]> }[]; mistakes: Record<string, 1>; marks: Record<string, 1>; answers: { date: string; q: string; text: string; sec: number; self?: number }[]; notes: { id: string; date: string; tag: string; text: string }[] };
export type S = {
  v: 1; name: string; ready: boolean; sample: boolean; xp: number; seenLevel: number;
  mods: { world: boolean; body: boolean; study: boolean; maps: boolean };
  look: { world: string; motion: boolean; word?: string };
  habits: Habit[]; events: Ev[]; tasks: Task[]; days: Record<string, Day>;
  targets: { water: number; sleep: number; move: number; steps: number; protein: number; pages: number };
  book: string; since: { id: string; name: string; from: string; best: number }[]; nodes: Node[]; focus: { id: string; date: string; min: number; what: string }[];
  gym: { unit: 'kg' | 'lb'; routines: Routine[]; log: Record<string, { name: string; ex: LEx[] }> }; study: Study;
};
export const uid = () => Math.random().toString(36).slice(2, 10);
export const ALL = [0, 1, 2, 3, 4, 5, 6];
const R = (name: string, l: [string, number, number, number][]): Routine => ({ id: name.toLowerCase().replace(/\W/g, ''), name, ex: l.map(([ex, sets, reps, kg]) => ({ ex, sets, reps, kg })) });
export const fresh = (): S => ({
  v: 1, name: '', ready: false, sample: false, xp: 0, seenLevel: 1, mods: { world: true, body: true, study: false, maps: true }, look: { world: 'auto', motion: true },
  habits: ['Move for 30 minutes', 'Read before bed', 'Phone down by 10', 'Plan tomorrow'].map((name, i) => ({ id: 'h' + i, name, tint: i, days: ALL, log: {} })),
  events: [], tasks: [], days: {}, targets: { water: 8, sleep: 8, move: 30, steps: 8000, protein: 120, pages: 20 }, book: '', since: [], focus: [],
  nodes: [{ id: 'root', parent: null, title: 'My year' }, ...['Health', 'Work', 'People', 'Money', 'Adventure'].map((title, i) => ({ id: 'b' + i, parent: 'root', title }))],
  gym: { unit: 'kg', routines: [R('Push day', [['Bench press', 3, 8, 40], ['Overhead press', 3, 8, 25], ['Incline dumbbell press', 3, 10, 14], ['Lateral raise', 3, 12, 6], ['Rope pushdown', 3, 12, 15]]), R('Pull day', [['Deadlift', 3, 5, 60], ['Lat pulldown', 3, 10, 40], ['Barbell row', 3, 8, 35], ['Face pull', 3, 12, 12], ['Barbell curl', 3, 10, 20]]), R('Leg day', [['Back squat', 4, 6, 50], ['Romanian deadlift', 3, 8, 40], ['Leg press', 3, 10, 90], ['Leg curl', 3, 12, 25], ['Calf raise', 4, 12, 40]]), R('Arm day', [['Barbell curl', 3, 12, 20], ['Skull crusher', 3, 10, 18], ['Hammer curl', 3, 12, 10], ['Rope pushdown', 3, 12, 15]]), R('Core', [['Plank', 3, 45, 0], ['Hanging leg raise', 3, 10, 0], ['Cable crunch', 3, 12, 20], ['Russian twist', 3, 20, 5]])], log: {} },
  study: { exam: '2027-05-23', target: 240, optional: { name: '', topics: [] }, topics: {}, cards: {}, sessions: [], mocks: [], mistakes: {}, marks: {}, answers: [], notes: [] },
});
export function sample(name: string, study: boolean): S {
  const s = fresh(), T = today(); s.name = name || 'friend'; s.ready = true; s.sample = true; s.mods.study = study;
  let seed = 17; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  s.habits = ['Move for 30 minutes', 'Read before bed', 'Vitamins', 'Stretch', 'Phone down by 10', 'Plan tomorrow', 'Morning pages', 'Call someone I love'].map((n, i) => ({ id: 'h' + i, name: n, tint: i, days: i === 7 ? [0, 3] : ALL, log: {} }));
  const y0 = lastN(210);
  y0.forEach((d, k) => { const w = .45 + .35 * Math.sin(k / 19) * .5 + k / 700; s.habits.forEach((h, i) => { if (h.days.includes(dow(d)) && d < T && r() < w + (i < 3 ? .18 : 0) || (d < T && k > 200 && i < 2)) h.log[d] = 1; });
    if (d < T) s.days[d] = { water: 4 + Math.floor(r() * 5), sleep: +(5.8 + r() * 2.6).toFixed(2), move: Math.floor(r() * 6) * 10, steps: 3500 + Math.floor(r() * 7000), protein: 60 + Math.floor(r() * 7) * 10, pages: Math.floor(r() * 26), mood: 2 + Math.floor(r() * 3.6 + (r() > .5 ? .4 : 0)), energy: 2 + Math.floor(r() * 3.4) }; });
  const L = ['Good day. Got the hard thing done before lunch.', 'Slept badly, still moved. That counts.', 'Long walk by the water. Clear head.', 'Dinner with old friends, laughed a lot.', 'Slow start, strong finish.'];
  L.forEach((l, i) => { s.days[addDays(T, -1 - i)].line = l; });
  s.days[addDays(T, -1)].note = 'The meeting I was dreading took ten minutes. I had carried it around for a week.\n\nWalked home the long way after.';
  lastN(12).forEach((d, i) => { if (d < T && i % 3 !== 1) s.focus.push({ id: 's' + i, date: d, min: [25, 50, 50, 90][i % 4], what: ['Deep work', 'Reading', 'Send the proposal'][i % 3] }); });
  s.days[addDays(T, -1)].grat = ['Filter coffee', 'A quiet morning', 'Amma’s call'];
  s.days[T] = { water: 3, sleep: 6.5, move: 0, steps: 2400, protein: 40, pages: 0 }; s.habits[0].log[T] = 1; s.habits[2].log[T] = 1; s.book = 'Atomic Habits';
  const W = weekStart(T), E = (title: string, date: string, start: number, dur: number, repeat: number[] | null = null) => s.events.push({ id: uid(), title, date, start, dur, repeat, done: {}, skip: {} });
  E('Morning pages', y0[180], 420, 30, ALL); E('Gym', y0[180], 1080, 60, [1, 3, 5]); E('Evening walk', y0[180], 1230, 30, [0, 2, 4, 6]);
  E('Deep work', W, 570, 120); E('Deep work', addDays(W, 2), 660, 105); E('Dentist', addDays(W, 3), 960, 45); E('Call Mom', addDays(W, 4), 720, 30); E('Pickleball', addDays(W, 5), 600, 90); E('Dinner with friends', addDays(W, 5), 1170, 120); E('Sunday reset', addDays(W, 6), 1020, 60); E('Lunch with Ravi', addDays(W, 1), 780, 60);
  s.tasks = [{ title: 'Send the proposal', date: T, top: T }, { title: 'Book flights', date: T, top: T }, { title: 'Thirty minutes of nothing', date: T, top: T }, { title: 'Buy flowers', date: null }, { title: 'Renew passport', date: null }, { title: 'Fix the balcony light', date: null }].map(t => ({ id: uid(), done: null, ...t }));
  s.since = [{ id: uid(), name: 'No scrolling in bed', from: addDays(T, -8), best: 12 }, { id: uid(), name: 'No sugar on weekdays', from: addDays(T, -13), best: 13 }];
  const n = (id: string, parent: string | null, title: string, done?: boolean) => ({ id, parent, title, done });
  s.nodes = [n('root', null, name ? `${name}’s 2027` : 'My 2027'), n('gym', 'root', 'Get strong'), n('work', 'root', 'Build something'), n('ppl', 'root', 'People first'), n('trv', 'root', 'Travel more'), n('mon', 'root', 'Money, sorted'), n('g1', 'gym', 'Legs, twice a week'), n('g2', 'gym', 'Bench 80 kg'), n('g3', 'gym', 'Run a half marathon'), n('g4', 'g3', 'Run 5 km', true), n('g5', 'g3', 'Run 10 km'), n('g6', 'g1', 'Squats'), n('g7', 'g1', 'Hamstrings'), n('w1', 'work', 'Launch XVII', false), n('w2', 'work', 'Write every week'), n('p1', 'ppl', 'Sunday call home', true), n('p2', 'ppl', 'Plan the reunion'), n('t1', 'trv', 'Kyoto in autumn'), n('t2', 'trv', 'Himalayan trek'), n('m1', 'mon', 'Six month cushion'), n('m2', 'mon', 'Start the SIP', true)];
  y0.forEach((d, k) => { const w = dow(d); if (d >= T || r() < .22) return; const ri = w === 1 ? 0 : w === 3 ? 1 : w === 5 ? 3 : w === 6 && k < 198 ? 2 : -1; if (ri < 0) return; const rt = s.gym.routines[ri]; s.gym.log[d] = { name: rt.name, ex: rt.ex.map(e => ({ ex: e.ex, kg: Math.max(0, Math.round((e.kg * (.8 + k / 1000)) / 2.5) * 2.5), sets: Array.from({ length: e.sets }, () => ({ reps: e.reps, done: true })) })) }; });
  const arm = s.gym.routines[3]; s.gym.log[T] = { name: arm.name, ex: arm.ex.map((e, i) => ({ ex: e.ex, kg: e.kg, sets: Array.from({ length: e.sets }, (_, j) => ({ reps: e.reps, done: i < 2 || (i === 2 && j < 1) })) })) };
  if (study) { SUBJECTS.forEach((sub, si) => sub.topics.forEach((_, ti) => { if (r() < [.8, .55, .45, .4, .3, .35, .2, .25, .2, .3, .25, .2, .2][si]) { const rev = Math.floor(r() * 4.5), dn = addDays(T, -5 - Math.floor(r() * 60)); s.study.topics[`${sub.id}.${ti}`] = { done: dn, conf: 1 + Math.floor(r() * 3), rev, due: addDays(T, Math.floor(r() * 16) - 3) }; } }));
    lastN(28).forEach(d => { if (d < T && r() > .15) s.study.sessions.push({ date: d, min: 60 + Math.floor(r() * 5) * 30, subj: SUBJECTS[Math.floor(r() * 7)].id }); }); s.study.sessions.push({ date: T, min: 75, subj: 'polity' }); }
  s.xp = 1240; s.seenLevel = level(s.xp).n; return s;
}
const KEY = 'xvii.v1'; let state: S; const subs = new Set<() => void>(); let undo: { s: S; msg: string } | null = null;
export function hydrate(raw: unknown): S {
  const f = fresh(); if (!raw || typeof raw !== 'object') throw new Error('Not an XVII backup'); const o = raw as Partial<S>;
  if (o.v !== 1 || !Array.isArray(o.habits) || !o.days || typeof o.days !== 'object' || !Array.isArray(o.events)) throw new Error('Not an XVII backup');
  return { ...f, ...o, mods: { ...f.mods, ...o.mods }, look: { ...f.look, ...o.look }, targets: { ...f.targets, ...o.targets }, gym: { ...f.gym, ...o.gym }, study: { ...f.study, ...o.study } } as S;
}
try { const x = localStorage.getItem(KEY); state = x ? hydrate(JSON.parse(x)) : fresh(); } catch { state = fresh(); }
let saveFailed = false;
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch { saveFailed = true; } };
export const storageOk = () => !saveFailed;
const emit = () => { persist(); subs.forEach(f => f()); };
const edits = new Set<() => void>();
/** Called when the person changes something, not when a sync does. */
export const onChange = (f: () => void) => { edits.add(f); };
const edited = () => edits.forEach(f => f());
/** Put in a synced copy. Undo would bring back an older one, so it goes. */
export const swap = (s: S) => { state = s; undo = null; toastSubs.forEach(f => f('', false)); emit(); };
export const get = () => state;
export const replace = (s: S) => { state = s; undo = null; emit(); edited(); };
/** Edit a structured copy of the state; pass a message to offer Undo. */
export function set(fn: (d: S) => void, msg?: string) { const prev = state, d = structuredClone(state); fn(d); state = d; if (msg) { undo = { s: prev, msg }; toastSubs.forEach(f => f(msg, true)); } else if (undo) { undo = null; toastSubs.forEach(f => f('', false)); } emit(); edited(); }
const toastSubs = new Set<(m: string, u: boolean) => void>();
export const onToast = (f: (m: string, u: boolean) => void) => { toastSubs.add(f); return () => { toastSubs.delete(f); }; };
export const toast = (m: string) => toastSubs.forEach(f => f(m, false));
export const doUndo = () => { if (undo) { state = undo.s; undo = null; emit(); edited(); } };
export const useS = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, get);
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) try { state = hydrate(JSON.parse(e.newValue)); subs.forEach(f => f()); } catch { /* keep current */ } });
/* ---------- things worked out from the data ---------- */
export const day = (s: S, d: string): Day => s.days[d] || {};
export const editDay = (d: string, f: (x: Day) => void) => set(s => { s.days[d] ??= {}; f(s.days[d]); });
export const due = (s: S, d: string) => s.habits.filter(h => h.days.includes(dow(d)));
export function streak(h: Habit, end = today()) { if (!h.days.length) return 0; let n = 0, d = end; if (!h.log[d]) d = addDays(d, -1); for (let i = 0; i < 1500; i++, d = addDays(d, -1)) { if (!h.days.includes(dow(d))) continue; if (!h.log[d]) break; n++; } return n; }
export const eventsOn = (s: S, d: string) => s.events.filter(e => e.repeat ? e.date <= d && e.repeat.includes(dow(d)) && !e.skip[d] : e.date === d).sort((a, b) => a.start - b.start);
/** 0..1 for one day: habits 50, plan 20, water 10, sleep 10, movement 10. Parts with nothing planned drop out. */
export function score(s: S, d: string) {
  const x = day(s, d), h = due(s, d), ev = eventsOn(s, d), tk = s.tasks.filter(t => t.top === d); let w = 0, v = 0; const add = (k: number, p: number) => { w += k; v += k * Math.min(1, p); };
  if (h.length) add(50, h.filter(q => q.log[d]).length / h.length);
  const n = ev.length + tk.length; if (n) add(20, (ev.filter(e => e.done[d]).length + tk.filter(t => t.done).length) / n);
  add(10, (x.water || 0) / s.targets.water); add(10, (x.sleep || 0) / s.targets.sleep); add(10, Math.max((x.move || 0) / s.targets.move, (x.steps || 0) / s.targets.steps)); return v / w;
}
export const NAMES = ['Seed', 'Sprout', 'Seedling', 'Sapling', 'Thicket', 'Orchard', 'Grove', 'Woodland', 'Old wood', 'Wildwood', 'Evergreen'];
export function level(xp: number) { let n = 1, need = 100, left = xp; while (left >= need) { left -= need; n++; need = 100 + (n - 1) * 40; } return { n, name: NAMES[Math.min(n - 1, NAMES.length - 1)], left, need }; }
export function toggleHabit(id: string, d = today()) { set(s => { const h = s.habits.find(x => x.id === id)!; if (h.log[d]) { delete h.log[d]; s.xp = Math.max(0, s.xp - 10); } else { h.log[d] = 1; s.xp += 10; } }); }
export function toggleEvent(id: string, d: string) { set(s => { const e = s.events.find(x => x.id === id)!; if (e.done[d]) { delete e.done[d]; s.xp = Math.max(0, s.xp - 5); } else { e.done[d] = 1; s.xp += 5; } }); }
export function toggleTask(id: string) { set(s => { const t = s.tasks.find(x => x.id === id)!; t.done = t.done ? null : today(); s.xp = Math.max(0, s.xp + (t.done ? 5 : -5)); }); }
/* body */
export const WEEKLY: Record<string, number> = { chest: 10, shoulders: 10, biceps: 8, triceps: 8, forearms: 6, traps: 6, lats: 10, midback: 8, lowerback: 5, abs: 8, obliques: 6, glutes: 10, quads: 14, hamstrings: 10, calves: 8, adductors: 4 };
export const LABEL: Record<string, string> = { chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', traps: 'Traps', lats: 'Lats', midback: 'Mid back', lowerback: 'Lower back', abs: 'Abs', obliques: 'Obliques', glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves', adductors: 'Adductors' };
/** Sets per muscle over the given days. A main muscle counts 1 per set, a helper counts a half. */
export function muscleSets(s: S, ds: string[]) { const o: Record<string, number> = {}; for (const m in WEEKLY) o[m] = 0; for (const d of ds) for (const e of s.gym.log[d]?.ex || []) { const n = e.sets.filter(x => x.done).length, x = EX[e.ex]; if (!x || !n) continue; x.m.forEach(m => o[m] += n); x.h.forEach(m => o[m] += n / 2); } return o; }
export const setsDone = (s: S, ds: string[]) => ds.reduce((n, d) => n + (s.gym.log[d]?.ex || []).reduce((a, e) => a + e.sets.filter(x => x.done).length, 0), 0);
export const e1rm = (kg: number, reps: number) => reps < 2 ? kg : kg * (1 + reps / 30);
export function best(s: S, ex: string, before = '9999') { let b = 0; for (const d in s.gym.log) if (d < before) for (const e of s.gym.log[d].ex) if (e.ex === ex) for (const x of e.sets) if (x.done) b = Math.max(b, e1rm(e.kg, x.reps)); return b; }
export function lastTime(s: S, ex: string, before: string) { const ds = Object.keys(s.gym.log).filter(d => d < before).sort().reverse(); for (const d of ds) { const e = s.gym.log[d].ex.find(x => x.ex === ex); if (e && e.sets.some(x => x.done)) return { date: d, ...e }; } return null; }
/* study */
export const GAPS = [1, 3, 7, 16, 35, 70, 120];
export const nextDue = (rev: number, from = today()) => addDays(from, GAPS[Math.min(rev, GAPS.length - 1)]);
export const studyMin = (s: S, d: string) => s.study.sessions.filter(x => x.date === d).reduce((a, x) => a + x.min, 0);
export const daysTo = (d: string) => diffDays(today(), d);
/** Six life areas over the last 14 days, each 0..1 from what was actually logged. */
export function balance(s: S) { const ds = lastN(14), avg = (f: (d: string) => number) => ds.reduce((a, d) => a + Math.min(1, f(d)), 0) / 14, t = s.targets;
  return [['Body', avg(d => Math.max((day(s, d).move || 0) / t.move, (day(s, d).steps || 0) / t.steps, setsDone(s, [d]) / 9))], ['Rest', avg(d => (day(s, d).sleep || 0) / t.sleep)], ['Fuel', avg(d => ((day(s, d).water || 0) / t.water + Math.min(1, (day(s, d).protein || 0) / t.protein)) / 2)], ['Mind', avg(d => Math.max((day(s, d).pages || 0) / t.pages, s.mods.study ? studyMin(s, d) / s.study.target : 0))], ['Heart', avg(d => (day(s, d).mood || 0) / 5)], ['Discipline', avg(d => { const h = due(s, d); return h.length ? h.filter(x => x.log[d]).length / h.length : 0; })]] as [string, number][]; }
