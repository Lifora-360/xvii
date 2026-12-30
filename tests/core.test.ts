import { beforeEach, expect, test } from 'vitest';
const mem: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; } };
const st = await import('../src/store'); const { parseLine } = await import('../src/parse'); const dt = await import('../src/dates');
const N = '2026-12-30'; // a Wednesday
beforeEach(() => st.replace({ ...st.fresh(), ready: true }));
test.each([
  ['dentist tue 4pm', { title: 'Dentist', date: '2027-01-05', start: 960, repeat: null }],
  ['gym every mon wed fri 7am', { title: 'Gym', date: null, start: 420, repeat: [1, 3, 5] }],
  ['call Mom sat 10am', { title: 'Call Mom', date: '2027-01-02', start: 600 }],
  ['walk every day 6pm for 45 min', { title: 'Walk', start: 1080, dur: 45, repeat: [0, 1, 2, 3, 4, 5, 6] }],
  ['buy flowers', { title: 'Buy flowers', date: null, start: null, repeat: null }],
  ['lunch 12pm', { title: 'Lunch', date: N, start: 720 }], ['flight 12:15 am', { start: 15 }], ['standup 09:30', { title: 'Standup', start: 570 }],
  ['movie tonight', { title: 'Movie', date: N, start: 1200 }], ['tea with Ravi tomorrow 5pm', { title: 'Tea with Ravi', date: '2026-12-31', start: 1020 }],
  ['passport 5 jan', { title: 'Passport', date: '2027-01-05' }], ['pay rent feb 30', { title: 'Pay rent feb 30', date: null }],
  ['read 20 pages', { title: 'Read 20 pages', date: null, start: null }], ['buy sunscreen', { title: 'Buy sunscreen', date: null }], ['email Monica', { title: 'Email Monica', date: null }],
])('reads "%s"', (t, want) => expect(parseLine(t, N)).toMatchObject(want));
test('empty line gives nothing', () => expect(parseLine('   ', N)).toBeNull());
test('dates cross the year', () => { expect(dt.addDays('2026-12-31', 1)).toBe('2027-01-01'); expect(dt.weekStart('2027-01-03')).toBe('2026-12-28'); expect(dt.diffDays(N, '2027-05-23')).toBe(144); });
test('streak keeps yesterday alive, skips off days, breaks on a miss', () => {
  const h = { id: 'a', name: 'a', tint: 0, days: st.ALL, log: { '2026-12-29': 1, '2026-12-28': 1, '2026-12-26': 1 } as Record<string, 1> };
  expect(st.streak(h, N)).toBe(2); h.log[N] = 1; expect(st.streak(h, N)).toBe(3);
  expect(st.streak({ ...h, days: [1, 3], log: { '2026-12-30': 1, '2026-12-28': 1, '2026-12-23': 1 } }, N)).toBe(3);
  expect(st.streak({ ...h, days: [] }, N)).toBe(0);
});
test('score stays between 0 and 1 and never NaN', () => {
  const s = st.fresh(); expect(st.score(s, N)).toBe(0); s.habits = []; expect(st.score(s, N)).toBe(0);
  s.habits = st.fresh().habits; s.habits.forEach(h => { h.log[N] = 1; }); s.days[N] = { water: 99, sleep: 12, move: 200 }; expect(st.score(s, N)).toBe(1);
});
test('levels', () => { expect(st.level(0).n).toBe(1); expect(st.level(99).n).toBe(1); expect(st.level(100).n).toBe(2); expect(st.level(240).n).toBe(3); });
test('ticking and unticking a habit gives the XP back', () => { const id = st.get().habits[0].id; st.toggleHabit(id); expect(st.get().xp).toBe(10); st.toggleHabit(id); expect(st.get().xp).toBe(0); });
test('muscle sets count helpers as half', () => { const s = st.fresh(); s.gym.log[N] = { name: 'x', ex: [{ ex: 'Bench press', kg: 60, sets: [{ reps: 8, done: true }, { reps: 8, done: true }, { reps: 8, done: false }] }] }; const m = st.muscleSets(s, [N]); expect(m.chest).toBe(2); expect(m.triceps).toBe(1); expect(st.setsDone(s, [N])).toBe(2); expect(st.best(s, 'Bench press')).toBeCloseTo(76); });
test('every exercise in a routine exists in the library', async () => { const { EX } = await import('../src/data/exercises'); for (const r of st.fresh().gym.routines) for (const e of r.ex) expect(EX[e.ex], e.ex).toBeTruthy(); });
test('revision gaps grow', () => { expect(st.nextDue(0, N)).toBe('2026-12-31'); expect(st.nextDue(3, N)).toBe('2027-01-15'); expect(st.nextDue(50, N)).toBe(dt.addDays(N, 120)); });
test('undo puts back the last change', () => { st.set(s => { s.name = 'x'; }, 'Changed'); st.doUndo(); expect(st.get().name).toBe(''); });
test('undo never throws away later work', () => { st.set(s => { s.name = 'x'; }, 'Changed'); st.toggleHabit(st.get().habits[0].id); st.doUndo(); expect(st.get().xp).toBe(10); });
test('backup round trip, and rubbish is refused', () => { const s = st.sample('A', true); expect(st.hydrate(JSON.parse(JSON.stringify(s)))).toEqual(s); for (const b of [null, 1, {}, { v: 1 }, { v: 2, habits: [], days: {}, events: [] }, { v: 1, habits: [], days: null, events: [] }]) expect(() => st.hydrate(b)).toThrow(); });
test('practice questions are well formed', async () => { const u: any = await import('../src/data/upsc'); const ids = new Set(u.SUBJECTS.map((x: any) => x.id)); const qs = Object.values(u).find((v: any) => Array.isArray(v) && v[0]?.o || Array.isArray(v) && (v as any)[0]?.opts) as any[]; expect(qs?.length).toBe(40); for (const q of qs) { const o = q.o || q.opts, a = q.a ?? q.ans; expect(o.length).toBe(4); expect(a).toBeGreaterThanOrEqual(0); expect(a).toBeLessThan(4); expect(new Set(o).size).toBe(4); if (q.s) expect(ids.has(q.s)).toBe(true); } });

const P = await import('../src/parse'), { parseLift } = await import('../src/lift');
test('one sentence becomes several plans', () => { expect(P.pieces('gym at 8, call Sam at 9, plan the launch', N)).toEqual(['gym at 8', 'call Sam at 9', 'plan the launch']); });
test.each(['buy milk, eggs, bread', 'gym every mon, wed, fri 7am', 'call mom, sat 10am'])('"%s" stays one thought', t => expect(P.pieces(t, N)).toHaveLength(1));
test('a bare hour takes the next one today', () => { expect(parseLine('gym at 8', N, 9 * 60)).toMatchObject({ start: 1200, guess: true, date: N }); expect(parseLine('gym at 8', N, 6 * 60)).toMatchObject({ start: 480 }); expect(parseLine('lunch at 1 tomorrow', N, 600)).toMatchObject({ start: 780, date: '2026-12-31' }); expect(parseLine('gym at 8pm', N, 600)!.guess).toBeUndefined(); expect(parseLine('gym at 12', N, 600)).toMatchObject({ start: 720 }); });
test('look at 5 houses is a guess, never lost words', () => expect(parseLine('gym at 24', N)).toMatchObject({ title: 'Gym at 24', start: null }));
test('morning and evening flip in the text', () => { const t = 'gym at 8, call Sam at 9'; const a = P.flip(t, 'gym at 8', 1200); expect(a).toBe('gym at 8am, call Sam at 9'); expect(P.flip(a, 'gym at 8am', 480)).toBe('gym at 8pm, call Sam at 9'); });
test.each([['bench 60 x 5', 'Bench press', 60, 5], ['bench press 62.5kg 8 reps', 'Bench press', 62.5, 8], ['squat 135 lb x 5', 'Back squat', 61, 5], ['pull ups 8', 'Pull-up', null, 8], ['plank 45s', 'Plank', null, 45]] as const)('logs "%s"', (t, ex, kg, reps) => expect(parseLift(t, ['Bench press', 'Back squat'], 'kg')).toEqual({ ex, kg, reps }));
test.each(['bench', '60 x 5', 'zzz 60 x 5', 'bench 60 x 0', 'bench 60 x 500'])('does not guess at "%s"', t => expect(parseLift(t, [], 'kg')).toBeNull());
