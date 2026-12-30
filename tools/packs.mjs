/* For the single-page preview: node tools/packs.mjs, after build:single. Writes dist-single/3d. */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const S = 'public/3d', O = 'dist-single/3d', b64 = f => readFileSync(`${S}/${f}`).toString('base64'); rmSync(O, { recursive: true, force: true }); mkdirSync(O + '/packs', { recursive: true }); for (const f of ['moves.json', 'LICENSE.txt', 'skins']) cpSync(`${S}/${f}`, `${O}/${f}`, { recursive: true });
const write = (n, l) => writeFileSync(`${O}/packs/${n}.json`, JSON.stringify(Object.fromEntries([...new Set(l)].map(f => [f, b64(f)]))));
for (const s of ['male', 'female']) write(s, readdirSync(S + '/rigs').filter(f => f.replace(/\.\w+$/, '').endsWith('-' + s)).map(f => 'rigs/' + f));
for (const id of Object.keys(JSON.parse(readFileSync(S + '/moves.json', 'utf8')))) { const l = []; for (const s of ['male', 'female']) { const f = `clips/${id}-${s}.bin`, b = gunzipSync(readFileSync(`${S}/${f}`)), h = JSON.parse(b.subarray(8, b.readUInt32LE(4)).toString()); l.push(f); for (const n of [h.prop, h.stationary, ...(h.pieces || []).map(p => p[0]), ...(h.rigid || [])]) if (n) l.push(`equipment/${n}.bin`, `equipment/${n}.json`); } write(id, l); }
