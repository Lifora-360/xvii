/** Three-way merge of two copies of the same data that both grew from `base`. Neither side's work is lost; if both changed the very same value, this device wins. */
type J = any;
const obj = (x: J) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const same = (a: J, b: J): boolean => { if (a === b) return true; if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i])); if (!obj(a) || !obj(b)) return false; const k = Object.keys(a).filter(x => a[x] !== undefined), l = Object.keys(b).filter(x => b[x] !== undefined); return k.length === l.length && k.every(x => same(a[x], b[x])); };
const keyOf = (x: J): string | null => obj(x) ? (typeof x.id === 'string' ? 'i' + x.id : typeof x.ex === 'string' ? 'e' + x.ex : null) : null;
const keyed = (...ls: J[][]) => ls.some(l => l.length) && ls.every(l => { const k = l.map(keyOf); return k.every(x => x !== null) && new Set(k).size === k.length; });
export function merge(base: J, mine: J, theirs: J, path = ''): J {
  if (path === '.xp') return Math.max(0, mine + theirs - (base || 0)); // both earned some
  if (same(mine, theirs) || same(base, theirs)) return mine;
  if (same(base, mine)) return theirs;
  if (path === '.seenLevel') return Math.max(mine, theirs);
  if (path.startsWith('.since.') && path.endsWith('.best')) return Math.max(mine, theirs);
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b: J[] = Array.isArray(base) ? base : [];
    if (keyed(b, mine, theirs)) { const B = new Map(b.map(x => [keyOf(x), x])), M = new Map(mine.map(x => [keyOf(x), x])), T = new Map(theirs.map(x => [keyOf(x), x])), out: J[] = [];
      for (const k of new Set([...M.keys(), ...T.keys()])) { const m = M.get(k), t = T.get(k), o = B.get(k); if (m !== undefined && t !== undefined) out.push(merge(o, m, t, path + '.*')); else if (o === undefined) out.push(m ?? t); else if (!same(o, m ?? t)) out.push(m ?? t); } return out; }
    if (path.endsWith('.sets') && b.length === mine.length && b.length === theirs.length) return mine.map((x, i) => merge(b[i], x, theirs[i], path + '.*'));
    if (mine.every(x => typeof x === 'number' || typeof x === 'string') && (path.endsWith('.days') || path.endsWith('.repeat') || path.endsWith('.grat') || path.endsWith('.topics'))) return mine;
    const out = [...theirs], drop = [...b]; const cut = (l: J[], x: J) => { const i = l.findIndex(y => same(x, y)); if (i >= 0) l.splice(i, 1); return i >= 0; };
    const added = mine.filter(x => !cut(drop, x)); drop.forEach(x => cut(out, x)); return [...out, ...added]; // drop now holds what I removed
  }
  if (obj(mine) && obj(theirs)) { const b = obj(base) ? base : {}, out: J = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) { const m = mine[k], t = theirs[k], o = b[k]; let v; if (m !== undefined && t !== undefined) v = merge(o, m, t, path + '.' + k); else if (o === undefined) v = m ?? t; else v = same(o, m ?? t) ? undefined : m ?? t; if (v !== undefined) out[k] = v; } return out; }
  return mine;
}
