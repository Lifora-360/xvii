import { beforeEach, describe, expect, it } from 'vitest';
import { carryOut, command, say, thoughts } from '../src/command';
import { parseLine } from '../src/parse';
import { fresh, S } from '../src/store';
const N = '2026-12-30'; let s: S; // a Wednesday
const ev = (id: string, title: string, date: string, start: number, repeat: number[] | null = null) => ({ id, title, date, start, dur: 60, repeat, done: {}, skip: {} });
const run = (t: string) => { const c = command(t, s, N); if (c) carryOut(c, s, N); return c; };
beforeEach(() => { s = fresh(); s.events = [ev('g', 'Gym', N, 1080, [1, 3, 5]), ev('d', 'Dentist', '2027-01-04', 960), ev('c', 'Call Sam', N, 1200), ev('l', 'Lunch with Sam', '2027-01-01', 780)]; s.tasks = [{ id: 'p', title: 'Send the proposal', date: null, done: null }]; });
describe('changing plans in words', () => {
  it('moves one, keeping its day and half of the day', () => { run('move dentist to 5'); expect(s.events.find(e => e.id === 'd')).toMatchObject({ date: '2027-01-04', start: 1020 }); });
  it('moves to a day and keeps the time', () => { run('push call Sam to friday'); expect(s.events.find(e => e.id === 'c')).toMatchObject({ date: '2027-01-01', start: 1200 }); });
  it('moves only this time when it repeats', () => { const c = run('move gym to tomorrow 7am')!; expect(say(c, s, N)).toContain('this time only'); expect(s.events.find(e => e.id === 'g')!.skip[N]).toBe(1); expect(s.events.at(-1)).toMatchObject({ title: 'Gym', date: '2026-12-31', start: 420, repeat: null }); });
  it('gives a task a time', () => { run('move proposal to tomorrow at 10am'); expect(s.tasks).toHaveLength(0); expect(s.events.at(-1)).toMatchObject({ title: 'Send the proposal', date: '2026-12-31', start: 600 }); });
  it('ticks off plans, tasks and habits', () => { run('gym done'); run('finished send the proposal'); run('read before bed done'); expect(s.events[0].done[N]).toBe(1); expect(s.tasks[0].done).toBe(N); expect(s.habits[1].log[N]).toBe(1); expect(s.xp).toBe(20); });
  it('cancels, and on a named day', () => { run('cancel dentist'); expect(s.events.some(e => e.id === 'd')).toBe(false); run('skip gym friday'); expect(s.events[0].skip).toEqual({ '2027-01-01': 1 }); });
  it('renames', () => { run('rename call Sam to call Sam and Ana'); expect(s.events.find(e => e.id === 'c')!.title).toBe('Call Sam and Ana'); });
  it('asks when two things fit, and changes nothing', () => { const b = JSON.stringify(s); expect(run('cancel sam')).toEqual({ do: 'unsure', titles: ['Call Sam', 'Lunch with Sam'] }); expect(JSON.stringify(s)).toBe(b); });
  it('splits a sentence that mixes changes and plans, and nothing else', () => { expect(thoughts('move dentist to 5, call Sam done, gym at 8', s, N)).toHaveLength(3); expect(thoughts('buy milk, eggs', s, N)).toEqual(['buy milk, eggs']); });
  it('ticks off something from yesterday', () => { s.events.push(ev('y', 'Pay rent', '2026-12-29', 600)); run('pay rent done'); expect(s.events.at(-1)!.done).toEqual({ '2026-12-29': 1 }); });
  it('leaves new plans alone', () => { for (const t of ['cancel Netflix', 'move the sofa to the hall', 'gym at 8', 'get the report done', 'move house', 'remove stains friday']) expect(command(t, s, N)).toBeNull(); });
});
describe('slips and spoken times', () => {
  it('reads them', () => { expect(parseLine('gym tommorow 630pm', N, 600)).toMatchObject({ title: 'Gym', date: '2026-12-31', start: 1110 }); expect(parseLine('dentist firday half past 4', N, 600)).toMatchObject({ title: 'Dentist', date: '2027-01-01', start: 990 }); expect(parseLine('call Ana at 7 in the evening', N, 600)).toMatchObject({ title: 'Call Ana', start: 1140 }); expect(parseLine('tea quarter to 5', N, 600)).toMatchObject({ start: 1005 }); });
  it('does not touch ordinary words', () => { expect(parseLine('Read 1984', N, 600)).toMatchObject({ title: 'Read 1984', start: null }); expect(parseLine('buy half past papers', N, 600)!.start).toBeNull(); });
});
