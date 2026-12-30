export const pad = (n: number) => String(n).padStart(2, '0');
/** Local calendar date as YYYY-MM-DD (never UTC). */
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s: string, n: number) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a: string, b: string) => Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 864e5);
export const dow = (s: string) => fromIso(s).getDay();
export const weekStart = (s: string) => addDays(s, -((dow(s) + 6) % 7));
export const lastN = (n: number, end = today()) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAYL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = (s: string) => { const d = fromIso(s); return `${DAYL[d.getDay()]} ${d.getDate()} ${MONL[d.getMonth()]}`; };
export const shortDate = (s: string) => { const d = fromIso(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const clock = (m: number) => { const h = Math.floor(m / 60) % 24, x = m % 60; return `${h % 12 || 12}${x ? ':' + pad(x) : ''}${h < 12 ? 'am' : 'pm'}`; };
