import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { SCHEMA } from './schema.js';
const kdf = promisify(scrypt), P = { N: 32768, r: 8, p: 1, maxmem: 64 << 20 }, DAYS = 180, MAX = 3_000_000;
const sha = s => createHash('sha256').update(s).digest('hex');
class Stop extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const stop = (st, m) => { throw new Stop(st, m); };
export async function hashPass(p, salt = randomBytes(16)) { return `${salt.toString('base64')}.${(await kdf(p.normalize('NFKC'), salt, 32, P)).toString('base64')}`; }
export async function checkPass(p, stored) { const [s, h] = stored.split('.'), a = Buffer.from(h, 'base64'), b = await kdf(p.normalize('NFKC'), Buffer.from(s, 'base64'), 32, P); return timingSafeEqual(a, b); }
const DUMMY = hashPass(randomBytes(12).toString('hex'));
const AB = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; // 30 letters, none that look alike
const newCode = () => { let o = ''; while (o.length < 12) for (const b of randomBytes(24)) if (b < 240 && o.length < 12) o += AB[b % 30]; return o; };
const cleanCode = c => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const str = (v, a, b, what) => { if (typeof v !== 'string') stop(400, `${what} is missing.`); v = v.trim(); if (v.length < a || v.length > b) stop(400, `${what} needs ${a} to ${b} characters.`); return v; };
const pass = v => { if (typeof v !== 'string' || v.length < 10 || v.length > 200) stop(400, 'Use a password of at least 10 characters.'); return v; };
const handleOf = v => { const h = str(v, 3, 30, 'Username').toLowerCase(); if (!/^[a-z0-9._-]+$/.test(h)) stop(400, 'Usernames use letters, numbers, dots and dashes only.'); return h; };

/** db: { query(sql, args), tx(fn) }. setup: code that makes the very first person the owner. */
export function makeApi({ db, setup, secure = true }) {
  let ready; const init = () => ready ??= db.tx(async q => { await q.query('select pg_advisory_xact_lock(1717)'); await q.query(SCHEMA); }).catch(e => { ready = undefined; throw e; });
  const NAME = secure ? '__Host-xvii' : 'xvii';
  const cookie = (t, age) => `${NAME}=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;
  const open = async (q, person) => { const t = randomBytes(32).toString('base64url'); await q.query('insert into sessions (token, person) values ($1,$2)', [sha(t), person]); return cookie(t, DAYS * 86400); };
  const slow = async (key, max) => { const { rows } = await db.query("select count(*)::int n from hits where key=$1 and at > now() - interval '15 minutes'", [key]); if (rows[0].n >= max) stop(429, 'Too many tries. Wait 15 minutes and try again.'); };
  const hit = async (...keys) => { for (const k of keys) await db.query('insert into hits (key) values ($1)', [k]); if (Math.random() < .05) await db.query("delete from hits where at < now() - interval '1 day'"); };
  const pub = p => ({ id: p.id, handle: p.handle, name: p.name, owner: p.owner });
  const need = async r => { const t = r.cookies[NAME]; if (!t) stop(401, 'Please sign in.'); const { rows: [p] } = await db.query(`select p.* from sessions s join people p on p.id=s.person where s.token=$1 and s.seen > now() - interval '${DAYS} days'`, [sha(t)]); if (!p) stop(401, 'Please sign in.'); return p; };
  const boss = async r => { const p = await need(r); if (!p.owner) stop(403, 'Only the owner can do that.'); return p; };
  const tooBig = b => { if (!b || typeof b !== 'object' || Array.isArray(b) || b.v !== 1) stop(400, 'That is not XVII data.'); if (Buffer.byteLength(JSON.stringify(b)) > MAX) stop(413, 'Your data has grown too large to sync.'); };

  const ops = {
    'GET me': async r => { const p = await need(r); await db.query("update sessions set seen=now() where token=$1 and seen < now() - interval '1 day'", [sha(r.cookies[NAME])]); return { me: pub(p) }; },
    'POST peek': async r => { await slow('code:' + r.ip, 20); const c = cleanCode(r.body.code); if (setup && c === cleanCode(setup) && !(await db.query('select 1 from people limit 1')).rows.length) return { kind: 'owner' };
      const { rows: [i] } = await db.query('select i.resets, i.label, p.handle from invites i left join people p on p.id=i.resets where i.code=$1 and i.used is null and i.expires > now()', [sha(c)]); if (!i) { await hit('code:' + r.ip); stop(404, 'That invite has been used, has run out, or was mistyped.'); } return i.resets ? { kind: 'reset', handle: i.handle } : { kind: 'join', label: i.label }; },
    'POST join': async r => { await slow('code:' + r.ip, 20); const c = cleanCode(r.body.code), h = handleOf(r.body.handle), n = str(r.body.name, 1, 40, 'Your name'), pw = await hashPass(pass(r.body.password));
      try { return await db.tx(async q => { let owner = false; await q.query('select pg_advisory_xact_lock(1718)');
        if (setup && c === cleanCode(setup) && !(await q.query('select 1 from people limit 1')).rows.length) owner = true;
        else { const { rowCount } = await q.query('update invites set used=now() where code=$1 and used is null and resets is null and expires > now()', [sha(c)]); if (!rowCount) stop(404, 'That invite has been used, has run out, or was mistyped.'); }
        const { rows: [p] } = await q.query('insert into people (handle, name, pass, owner) values ($1,$2,$3,$4) returning *', [h, n, pw, owner]); return { me: pub(p), $cookie: await open(q, p.id) }; }); }
      catch (e) { if (e.code === '23505') stop(409, 'That username is taken.'); if (e.status === 404) await hit('code:' + r.ip); throw e; } },
    'POST login': async r => { const h = String(r.body.handle ?? '').trim().toLowerCase().slice(0, 60), k = [`in:${h}:${r.ip}`, 'in:' + r.ip, 'in:' + h]; await slow(k[0], 8); await slow(k[1], 30); await slow(k[2], 60);
      const { rows: [p] } = await db.query('select * from people where handle=$1', [h]), ok = await checkPass(String(r.body.password ?? '').slice(0, 200), p?.pass || await DUMMY); if (!p || !ok) { await hit(...k); stop(401, 'That username and password don’t match.'); } return { me: pub(p), $cookie: await open(db, p.id) }; },
    'POST logout': async r => { const t = r.cookies[NAME]; if (t) await db.query('delete from sessions where token=$1', [sha(t)]); return { ok: true, $cookie: cookie('', 0) }; },
    'POST reset': async r => { await slow('code:' + r.ip, 20); const pw = await hashPass(pass(r.body.password)); const out = await db.tx(async q => { const { rows: [i] } = await q.query('update invites set used=now() where code=$1 and used is null and resets is not null and expires > now() returning resets', [sha(cleanCode(r.body.code))]); if (!i) return null; const { rows: [p] } = await q.query('update people set pass=$1 where id=$2 returning *', [pw, i.resets]); await q.query('delete from sessions where person=$1', [p.id]); return { me: pub(p), $cookie: await open(q, p.id) }; }); if (!out) { await hit('code:' + r.ip); stop(404, 'That link has been used or has run out.'); } return out; },
    'POST password': async r => { const p = await need(r); await slow('pw:' + p.id, 8); if (!await checkPass(String(r.body.old ?? '').slice(0, 200), p.pass)) { await hit('pw:' + p.id); stop(403, 'That isn’t your current password.'); } const pw = await hashPass(pass(r.body.password)); await db.query('update people set pass=$1 where id=$2', [pw, p.id]); await db.query('delete from sessions where person=$1 and token<>$2', [p.id, sha(r.cookies[NAME])]); return { ok: true }; },
    'POST leave': async r => { const p = await need(r); await slow('pw:' + p.id, 8); if (!await checkPass(String(r.body.password ?? '').slice(0, 200), p.pass)) { await hit('pw:' + p.id); stop(403, 'That isn’t your password.'); } if (p.owner && (await db.query('select 1 from people where id<>$1 limit 1', [p.id])).rows.length) stop(409, 'You’re the owner. Remove the others first.'); await db.query('delete from people where id=$1', [p.id]); return { ok: true, $cookie: cookie('', 0) }; },
    'GET doc': async r => { const p = await need(r), { rows: [d] } = await db.query('select rev, body from docs where person=$1', [p.id]); return d && Number(r.query.since) === d.rev ? { rev: d.rev, same: true } : { rev: d?.rev || 0, body: d?.body || null }; },
    'PUT doc': async r => { const p = await need(r), { rev, body } = r.body; tooBig(body); if (!Number.isInteger(rev) || rev < 0) stop(400, 'Bad version.'); const j = JSON.stringify(body);
      const { rows: [d] } = rev === 0 ? await db.query('insert into docs (person, rev, body) values ($1,1,$2) on conflict do nothing returning rev', [p.id, j]) : await db.query('update docs set rev=rev+1, body=$2, updated=now() where person=$1 and rev=$3 returning rev', [p.id, j, rev]);
      if (d) return { rev: d.rev }; const { rows: [c] } = await db.query('select rev, body from docs where person=$1', [p.id]); return { $status: 409, rev: c?.rev || 0, body: c?.body || null }; },
    'GET people': async r => { await boss(r); return { people: (await db.query('select id, handle, name, owner, created from people order by created')).rows, invites: (await db.query('select id, label, expires from invites where used is null and resets is null and expires > now() order by created')).rows }; },
    'POST invite': async r => { await boss(r); const { rows: [{ n }] } = await db.query('select count(*)::int n from invites where used is null and expires > now()'); if (n >= 30) stop(409, 'There are 30 open invites already. Cancel one first.'); const c = newCode(), to = r.body.person || null; if (to && !(/^[0-9a-f-]{36}$/.test(to) && (await db.query('select 1 from people where id=$1', [to])).rows.length)) stop(404, 'That person isn’t here.');
      await db.query(`insert into invites (code, label, resets, expires) values ($1,$2,$3, now() + interval '${to ? 2 : 14} days')`, [sha(c), String(r.body.label ?? '').trim().slice(0, 40), to]); return { code: c }; },
    'POST cancel': async r => { await boss(r); if (!/^[0-9a-f-]{36}$/.test(r.body.id)) stop(400, 'Which invite?'); await db.query('delete from invites where id=$1 and used is null', [r.body.id]); return { ok: true }; },
    'POST remove': async r => { const p = await boss(r); if (!/^[0-9a-f-]{36}$/.test(r.body.id) || r.body.id === p.id) stop(400, 'Pick someone else.'); await db.query('delete from people where id=$1', [r.body.id]); return { ok: true }; },
  };
  /** r: { method, op, query, headers, cookies, body, ip } */
  return async r => {
    try {
      const f = Object.hasOwn(ops, `${r.method} ${r.op}`) && ops[`${r.method} ${r.op}`]; if (!f) stop(404, 'Nothing here.');
      if (r.headers['x-xvii'] !== '1') stop(403, 'Open XVII to do that.'); // other sites can't send this header
      if (r.method !== 'GET' && (!r.body || typeof r.body !== 'object')) stop(400, 'Nothing was sent.');
      await init(); const { $cookie, $status = 200, ...out } = await f(r); return { status: $status, body: out, cookie: $cookie };
    } catch (e) { if (e instanceof Stop) return { status: e.status, body: { error: e.message } }; console.error('xvii', r.op, e?.code || '', e?.message); return { status: 500, body: { error: 'Something went wrong on our side. Your data is safe on this device.' } }; }
  };
}
export const cookiesOf = h => Object.fromEntries(String(h || '').split(/; */).filter(Boolean).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
export function pgDb(pool) { return { query: (s, a) => pool.query(s, a), tx: async f => { const c = await pool.connect(); try { await c.query('begin'); const o = await f(c); await c.query('commit'); return o; } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); } } }; }
