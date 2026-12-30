import { EX, TIMED } from './data/exercises';
export type Lift = { ex: string; kg: number | null; reps: number };
const NICK: Record<string, string> = { bench: 'Bench press', incline: 'Incline dumbbell press', ohp: 'Overhead press', rdl: 'Romanian deadlift', dl: 'Deadlift', pullup: 'Pull-up', pushup: 'Push-up', row: 'Barbell row', curl: 'Dumbbell curl' };
const words = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ').filter(Boolean).map(w => w.length > 2 ? w.replace(/(?<!s)s$/, '') : w);
/** Finds the exercise someone means. Today's own exercises win over the full list. */
export function findEx(q: string, todays: string[]): string | null {
  const w = words(q); if (!w.length) return null; const fits = (n: string) => { const t = words(n); return w.every(a => t.some(b => b.startsWith(a))); }, len = (a: string, b: string) => a.length - b.length, nick = NICK[w.join('')];
  return todays.find(n => words(n).join() === w.join()) || (nick && todays.includes(nick) ? nick : null) || todays.filter(fits).sort(len)[0] || nick || Object.keys(EX).filter(fits).sort(len)[0] || null;
}
/** Reads "bench 60 x 5", "squat 100kg 5", "pull-up 8" or "plank 45s". */
export function parseLift(raw: string, todays: string[], unit: 'kg' | 'lb'): Lift | null {
  const m = raw.trim().match(/^([a-z][a-z \-']*?)\s+(?:(\d+(?:\.\d+)?)\s*(kg|kgs|lb|lbs)?(?:\s*[x×*]\s*|\s+(?:for\s+)?))?(\d{1,3})\s*(?:reps?|s|secs?)?$/i); if (!m) return null;
  const ex = findEx(m[1], todays), reps = +m[4]; if (!ex || reps < 1 || reps > (TIMED.has(ex) ? 600 : 100)) return null;
  let kg: number | null = m[2] === undefined ? null : +m[2]; if (kg !== null && m[3]) { const u = m[3].toLowerCase().startsWith('k') ? 'kg' : 'lb'; if (u !== unit) kg = unit === 'kg' ? Math.round(kg / 2.20462 * 2) / 2 : Math.round(kg * 2.20462); } if (kg !== null && kg > 1000) return null;
  return { ex, kg, reps };
}
