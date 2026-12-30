import pg from 'pg';
import { cookiesOf, makeApi, pgDb } from '../server/core.js';
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const run = url && makeApi({ db: pgDb(new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 5000 })), setup: process.env.SETUP_CODE });
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!run) return res.status(503).json({ error: 'XVII isn’t connected to its database yet.' });
  let body; try { body = req.body; } catch { return res.status(400).json({ error: 'That wasn’t readable.' }); }
  const o = await run({ method: req.method, op: String(req.query.op), query: req.query, headers: req.headers, cookies: cookiesOf(req.headers.cookie), body, ip: String(req.headers['x-real-ip'] || req.socket?.remoteAddress || '') });
  if (o.cookie) res.setHeader('Set-Cookie', o.cookie); res.status(o.status).json(o.body);
}
