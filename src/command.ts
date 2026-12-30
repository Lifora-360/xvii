import { addDays, clock, DAYL, dow, shortDate } from './dates';
import { parseLine, pieces } from './parse';
import { eventsOn, S, uid } from './store';
/** What a sentence wants done to something that is already there. `on` is the day it was found on. */
export type Cmd = { do: 'move' | 'done' | 'cancel' | 'rename'; kind: 'event' | 'task' | 'habit'; id: string; title: string; on: string | null; date?: string; start?: number; name?: string } | { do: 'unsure'; titles: string[] };
const norm = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/^(?:the|my|with) /, '').replace(/\s+/g, ' ').trim();
type Hit = { kind: 'event' | 'task' | 'habit'; id: string; title: string; on: string | null };
function find(s: S, said: string, now: string, today: boolean): Hit | { titles: string[] } | null {
  const p = parseLine(said, now); if (!p) return null; const hits: Hit[] = [], seen = new Set<string>(), day = p.date;
  if (today && (!day || day === now)) for (const h of s.habits) if (h.days.includes(dow(now)) && !h.log[now]) hits.push({ kind: 'habit', id: h.id, title: h.name, on: now });
  for (const d of day ? [day] : Array.from({ length: today ? 1 : 60 }, (_, i) => addDays(now, i))) for (const e of eventsOn(s, d)) if (!seen.has(e.id) && !e.done[d]) { seen.add(e.id); hits.push({ kind: 'event', id: e.id, title: e.title, on: d }); }
  if (today && !day) for (const e of eventsOn(s, addDays(now, -1))) if (!e.repeat && !e.done[addDays(now, -1)]) hits.push({ kind: 'event', id: e.id, title: e.title, on: addDays(now, -1) });
  for (const t of s.tasks) if (!t.done && (!day || t.date === day)) hits.push({ kind: 'task', id: t.id, title: t.title, on: t.date });
  // the words as typed first, then without the day in them
  for (const w of [norm(said), norm(p.title)]) { const same = hits.filter(h => norm(h.title) === w); if (same.length) return same[0]; }
  const w = norm(p.title).split(' ').filter(Boolean); if (!w.length) return null; const some = hits.filter(h => { const t = norm(h.title).split(' '); return w.every(x => t.includes(x)); }), titles = [...new Set(some.map(h => h.title))];
  return !some.length ? null : titles.length > 1 ? { titles } : some[0];
}
/** "move gym to 7", "gym done", "cancel dentist", "rename call Sam to call Sam and Ana". Null when it is not about something you already have, so it becomes a new plan as usual. */
export function command(raw: string, s: S, now: string): Cmd | null {
  const t = raw.trim().replace(/\s+/g, ' ').replace(/[.!]+$/, ''); let m: RegExpMatchArray | null;
  const got = (said: string, f: (h: Hit) => Cmd | null, today = false): Cmd | null => { const h = find(s, said, now, today); return !h ? null : 'titles' in h ? { do: 'unsure', titles: h.titles } : f(h); };
  if ((m = t.match(/^rename (.+?) to (.+)$/i))) { const name = m[2]; return got(m[1], h => ({ ...h, do: 'rename', name: name[0].toUpperCase() + name.slice(1) })); }
  if ((m = t.match(/^(?:move|push|shift|reschedule|postpone) (.+) (?:to|until|till) (.+)$/i))) {
    const to = m[2].replace(/(^|\s)(?:at )?(1[0-2]|[1-9])$/, (_, a, h) => `${a}at ${h}`), p = parseLine('zz ' + to, now); if (!p || p.title !== 'Zz' || p.repeat || (!p.date && p.start === null)) return null;
    const named = p.date !== now || /\b(?:today|tonight|sun|mon|tue|wed|thu|fri|sat|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(to);
    return got(m[1], h => { let start = p.start ?? undefined; const e = h.kind === 'event' ? s.events.find(x => x.id === h.id) : null; if (p.guess && start !== undefined && e) start = start % 720 + (e.start >= 720 ? 720 : 0); return { ...h, do: 'move', date: named ? p.date! : h.on || now, start }; });
  }
  if ((m = t.match(/^(?:done with|finished|completed|tick off|tick) (.+)$/i) || t.match(/^(.+?) (?:is |are )?(?:done|finished)$/i))) return got(m[1], h => ({ ...h, do: 'done' }), true);
  if ((m = t.match(/^(?:cancel|delete|remove|skip) (.+)$/i))) return got(m[1], h => ({ ...h, do: 'cancel' }));
  return null;
}
/** Splits the text into thoughts. A list with a change in it is split at every comma. */
export const thoughts = (text: string, s: S, now: string) => text.split('\n').flatMap(l => { const b = l.split(/,\s+(?:and )?/).map(x => x.trim()).filter(Boolean); return b.length > 1 && !command(l, s, now) && b.some(x => command(x, s, now)) ? b : pieces(l, now); });
const when = (d: string, now: string) => d === now ? 'today' : d === addDays(now, -1) ? 'yesterday' : d === addDays(now, 1) ? 'tomorrow' : d < addDays(now, 7) && d > now ? DAYL[dow(d)] : shortDate(d);
/** The same thing in words, for the preview. */
export function say(c: Cmd, s: S, now: string): string {
  if (c.do === 'unsure') return `Which one: ${c.titles.slice(0, 3).join(' or ')}?`;
  const once = c.kind === 'event' && s.events.find(e => e.id === c.id)?.repeat ? ', this time only' : '';
  if (c.do === 'move') return `Moves to ${when(c.date!, now)}${c.start !== undefined ? ' at ' + clock(c.start) : ''}${once}`;
  return c.do === 'done' ? `Ticks it off${c.on === addDays(now, -1) ? ' yesterday' : ''}` : c.do === 'rename' ? `Becomes “${c.name}”` : `Takes it off${c.on ? ' ' + when(c.on, now) : ' the list'}${once}`;
}
/** Carries it out on an editable copy. */
export function carryOut(c: Cmd, s: S, now: string) {
  if (c.do === 'unsure') return;
  if (c.kind === 'habit') { const h = s.habits.find(x => x.id === c.id); if (h && c.do === 'done' && !h.log[now]) { h.log[now] = 1; s.xp += 10; } return; }
  if (c.kind === 'task') { const t = s.tasks.find(x => x.id === c.id); if (!t) return;
    if (c.do === 'done') { t.done = now; s.xp += 5; } else if (c.do === 'rename') t.title = c.name!; else if (c.do === 'move' && c.start === undefined) { t.date = c.date!; if (t.top && t.top !== c.date) delete t.top; }
    else { s.tasks = s.tasks.filter(x => x.id !== t.id); if (c.do === 'move') s.events.push({ id: uid(), title: t.title, date: c.date!, start: c.start!, dur: 60, repeat: null, done: {}, skip: {} }); } return; }
  const e = s.events.find(x => x.id === c.id), on = c.on!; if (!e) return;
  if (c.do === 'done') { e.done[on] = 1; s.xp += 5; } else if (c.do === 'rename') e.title = c.name!;
  else if (c.do === 'cancel') { if (e.repeat) e.skip[on] = 1; else s.events = s.events.filter(x => x.id !== e.id); }
  else if (e.repeat) { e.skip[on] = 1; s.events.push({ id: uid(), title: e.title, date: c.date!, start: c.start ?? e.start, dur: e.dur, repeat: null, done: {}, skip: {} }); }
  else { e.date = c.date!; e.start = c.start ?? e.start; }
}
