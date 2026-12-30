import { expect, test } from 'vitest';
import { merge } from '../src/merge';
const B = { v: 1, xp: 10, habits: [{ id: 'a', name: 'A', log: { d1: 1 } }, { id: 'b', name: 'B', log: {} }], tasks: [{ id: 't', title: 'T' }], days: { d1: { water: 2 } }, study: { sessions: [{ date: 'd1', min: 30, subj: 'p' }] }, gym: { log: { d1: { ex: [{ ex: 'Curl', kg: 5, sets: [{ reps: 8, done: false }, { reps: 8, done: false }] }] } } } };
const c = (x: any) => structuredClone(x);
test('work from two devices is kept', () => {
  const m = c(B), t = c(B); m.habits[0].log.d2 = 1; m.xp = 20; m.days.d1.water = 5; m.tasks = []; m.study.sessions.push({ date: 'd2', min: 10, subj: 'p' }); m.gym.log.d1.ex[0].sets[0].done = true;
  t.habits[1].log.d2 = 1; t.xp = 25; t.days.d1.sleep = 7; t.tasks.push({ id: 'u', title: 'U' }); t.study.sessions.push({ date: 'd3', min: 20, subj: 'q' }); t.gym.log.d1.ex[0].sets[1].done = true;
  const o = merge(B, m, t); expect(o.xp).toBe(35); expect(o.habits[0].log).toEqual({ d1: 1, d2: 1 }); expect(o.habits[1].log).toEqual({ d2: 1 }); expect(o.days.d1).toEqual({ water: 5, sleep: 7 }); expect(o.tasks.map((x: any) => x.id)).toEqual(['u']); expect(o.study.sessions).toHaveLength(3); expect(o.gym.log.d1.ex[0].sets.map((x: any) => x.done)).toEqual([true, true]);
});
test('untick on one device survives a change on the other', () => { const m = c(B), t = c(B); delete m.habits[0].log.d1; t.days.d1.water = 9; const o = merge(B, m, t); expect(o.habits[0].log).toEqual({}); expect(o.days.d1.water).toBe(9); });
test('an edit beats a delete', () => { const m = c(B), t = c(B); m.habits = [m.habits[1]]; t.habits[0].name = 'A2'; expect(merge(B, m, t).habits.find((h: any) => h.id === 'a').name).toBe('A2'); });
test('removed plain items stay removed', () => { const m = c(B), t = c(B); m.study.sessions = []; t.study.sessions.push({ date: 'd9', min: 1, subj: 'z' }); expect(merge(B, m, t).study.sessions).toEqual([{ date: 'd9', min: 1, subj: 'z' }]); });
test('the same XP earned on both devices counts twice', () => { const m = c(B), t = c(B); m.xp = t.xp = 20; m.days.d2 = {}; expect(merge(B, m, t).xp).toBe(30); });
