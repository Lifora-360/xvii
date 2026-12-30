import { addDays, dow, fromIso, iso, MON } from './dates';
export type Parsed = { title: string; date: string | null; start: number | null; dur: number; repeat: number[] | null; guess?: boolean };
const DOW: Record<string, number> = { sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2, wed: 3, weds: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4, fri: 5, friday: 5, sat: 6, saturday: 6 };
const D = '(?:sun|mon|tue|wed|thu|fri|sat)(?:day|s|sday|nesday|rs|rsday|r|urday)?';
/** Turns "gym every mon wed fri 7am for 45 min" into something the planner can place. */
export function parseLine(raw: string, now = iso(new Date()), mins = new Date().getHours() * 60 + new Date().getMinutes()): Parsed | null {
  let s = ' ' + raw.trim().replace(/\s+/g, ' ') + ' ';
  if (!s.trim()) return null;
  // slips and spoken forms, read as what was meant
  s = s.replace(/\s(?:tomm?orr?ow|tomm?or?ow|tomoro|tomorrw|tmr|tmrw)(?=\s)/gi, ' tomorrow').replace(/\s(?:wensday|wednsday|wendesday|wedensday)(?=\s)/gi, ' wednesday').replace(/\s(?:firday|fridya|frday)(?=\s)/gi, ' friday').replace(/\s(?:thrusday|thursady|thurday)(?=\s)/gi, ' thursday').replace(/\s(?:tuseday|teusday|tuesady)(?=\s)/gi, ' tuesday').replace(/\s(?:saterday|satuday|saturady)(?=\s)/gi, ' saturday')
    .replace(/\s(\d{1,2})([0-5]\d) ?(am|pm)(?=\s)/gi, ' $1:$2$3').replace(/\s(\d{1,2}(?:[:.]\d{2})?) (?:in the (morning|afternoon|evening)|at (night))(?=\s)/gi, (_, t, a, n) => ` ${t}${/morning/i.test(a || n) ? 'am' : 'pm'}`);
  let date: string | null = null, start: number | null = null, dur = 60, repeat: number[] | null = null, guess = false as boolean;
  const take = (re: RegExp, f: (m: RegExpMatchArray) => boolean | void) => { const m = s.match(re); if (m && f(m) !== false) s = s.replace(m[0], ' '); };
  take(/\sfor (\d+(?:\.\d+)?) ?(h|hrs?|hours?|m|mins?|minutes?)(?=\s)/i, m => { dur = Math.round(+m[1] * (/^h/i.test(m[2]) ? 60 : 1)); if (dur < 5 || dur > 1440) { dur = 60; return false; } });
  take(/\s(?:at )?(\d{1,2})(?:[:.](\d{2}))? ?(am|pm)(?=\s)/i, m => { const h = +m[1], x = +(m[2] || 0); if (h < 1 || h > 12 || x > 59) return false; start = (h % 12 + (/p/i.test(m[3]) ? 12 : 0)) * 60 + x; });
  if (start === null) take(/\s(?:at )?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/, m => { start = +m[1] * 60 + +m[2]; });
  if (start === null) take(/\s(?:at )?(noon|midday)(?=\s)/i, () => { start = 720; });
  if (start === null) take(/\sat (1[0-2]|[1-9])(?=\s)/i, m => { start = +m[1] % 12 * 60; guess = true; });
  if (start === null) take(/\s(?:at )?(half past|quarter past|quarter to) (1[0-2]|[1-9])(?=\s)/i, m => { const k = m[1].toLowerCase(); start = (+m[2] % 12 * 60 + (k === 'half past' ? 30 : k === 'quarter past' ? 15 : -15) + 720) % 720; guess = true; });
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
  // "at 8" alone: the next 8 o'clock if it is for today, otherwise the more usual half of the day
  if (guess && start !== null) { const am: number = start; if (date === now && !repeat ? am <= mins || am < 360 : am < 420) start = am + 720; }
  const title = s.trim().replace(/\s+/g, ' ').replace(/ (at|on|every)$/i, '') || raw.trim();
  return { title: title[0].toUpperCase() + title.slice(1), date, start, dur, repeat, ...(guess && { guess }) };
}

const DAYSONLY = new RegExp(`^(?:and )?${D}(?=\\s|$)`, 'i');
/** One thought per line, or several in one sentence: "gym at 8, call Sam at 9, plan the launch". A plain list such as "buy milk, eggs" stays whole. */
export function pieces(text: string, now?: string): string[] {
  return text.split('\n').flatMap(l => {
    const bits: string[] = []; for (const b of l.split(/,\s+(?:and )?|,$/)) { if (!b?.trim()) continue; if (bits.length && DAYSONLY.test(b.trim())) bits[bits.length - 1] += ', ' + b; else bits.push(b); }
    const timed = bits.map(b => parseLine(b, now)?.start != null); return bits.length > 1 && (timed[0] || timed.filter(Boolean).length > 1) ? bits.map(b => b.trim()) : l.trim() ? [l.trim()] : [];
  });
}
const AT = /(\sat )(1[0-2]|[1-9])(?=\s|$)/i, AP = /(\d) ?(am|pm)(?=\s|$)/i;
/** Morning to evening and back, written into the words themselves so what you see is what is saved. */
export const flip = (text: string, piece: string, start: number) => text.replace(piece, () => AP.test(piece) ? piece.replace(AP, (_, d, h) => d + (/a/i.test(h) ? 'pm' : 'am')) : piece.replace(AT, (_, a, h) => a + h + (start < 720 ? 'pm' : 'am')));
export const canFlip = (piece: string) => AP.test(piece) || AT.test(' ' + piece) && AT.test(piece);
