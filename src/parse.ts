import { addDays, dow, fromIso, iso, MON } from './dates';
export type Parsed = { title: string; date: string | null; start: number | null; dur: number; repeat: number[] | null };
const DOW: Record<string, number> = { sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2, wed: 3, weds: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4, fri: 5, friday: 5, sat: 6, saturday: 6 };
const D = '(?:sun|mon|tue|wed|thu|fri|sat)(?:day|s|sday|nesday|rs|rsday|r|urday)?';
/** Turns "gym every mon wed fri 7am for 45 min" into something the planner can place. */
export function parseLine(raw: string, now = iso(new Date())): Parsed | null {
  let s = ' ' + raw.trim().replace(/\s+/g, ' ') + ' ';
  if (!s.trim()) return null;
  let date: string | null = null, start: number | null = null, dur = 60, repeat: number[] | null = null;
  const take = (re: RegExp, f: (m: RegExpMatchArray) => boolean | void) => { const m = s.match(re); if (m && f(m) !== false) s = s.replace(m[0], ' '); };
  take(/\sfor (\d+(?:\.\d+)?) ?(h|hrs?|hours?|m|mins?|minutes?)(?=\s)/i, m => { dur = Math.round(+m[1] * (/^h/i.test(m[2]) ? 60 : 1)); if (dur < 5 || dur > 1440) { dur = 60; return false; } });
  take(/\s(?:at )?(\d{1,2})(?:[:.](\d{2}))? ?(am|pm)(?=\s)/i, m => { const h = +m[1], x = +(m[2] || 0); if (h < 1 || h > 12 || x > 59) return false; start = (h % 12 + (/p/i.test(m[3]) ? 12 : 0)) * 60 + x; });
  if (start === null) take(/\s(?:at )?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/, m => { start = +m[1] * 60 + +m[2]; });
  if (start === null) take(/\s(?:at )?(noon|midday)(?=\s)/i, () => { start = 720; });
  take(/\s(?:every ?day|daily)(?=\s)/i, () => { repeat = [0, 1, 2, 3, 4, 5, 6]; });
  if (!repeat) take(/\s(?:every weekday|on weekdays|weekdays)(?=\s)/i, () => { repeat = [1, 2, 3, 4, 5]; });
  if (!repeat) take(new RegExp(`\\s(every |on )?(${D}(?:(?:,? and |, ?| )${D})*)(?=\\s)`, 'i'), m => {
    const ds = m[2].toLowerCase().split(/[^a-z]+/).filter(x => x !== 'and').map(x => DOW[x]);
    if (ds.some(x => x === undefined)) return false;
    if (m[1]?.toLowerCase() === 'every ' || ds.length > 1) repeat = [...new Set(ds)].sort();
    else { let n = (ds[0] - dow(now) + 7) % 7; date = addDays(now, n); }
  });
  take(/\s(today|tonight|tomorrow|tmrw)(?=\s)/i, m => { const w = m[1].toLowerCase(); date = w[0] === 't' && w[2] === 'm' || w === 'tmrw' ? addDays(now, 1) : now; if (w === 'tonight' && start === null) start = 20 * 60; });
  const M = MON.join('|');
  const setDate = (d: number, mo: string) => { const mi = MON.findIndex(x => x.toLowerCase() === mo.slice(0, 3).toLowerCase()); const y = fromIso(now).getFullYear(); let k = new Date(y, mi, d); if (k.getDate() !== d) return false; if (iso(k) < now) k = new Date(y + 1, mi, d); date = iso(k); };
  if (!date) take(new RegExp(`\\s(?:on )?(\\d{1,2})(?:st|nd|rd|th)? (${M})[a-z]*(?=\\s)`, 'i'), m => setDate(+m[1], m[2]));
  if (!date) take(new RegExp(`\\s(?:on )?(${M})[a-z]* (\\d{1,2})(?:st|nd|rd|th)?(?=\\s)`, 'i'), m => setDate(+m[2], m[1]));
  if (start !== null && !date && !repeat) date = now;
  const title = s.trim().replace(/\s+/g, ' ').replace(/ (at|on|every)$/i, '') || raw.trim();
  return { title: title[0].toUpperCase() + title.slice(1), date, start, dur, repeat };
}
