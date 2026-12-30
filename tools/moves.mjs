/* Copies the 3D movements XVII uses out of a clone of github.com/cihataykas/talktofit-3d-exercises (MIT) into public/3d, compressed.
   node tools/moves.mjs <clone> */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const from = process.argv[2], out = 'public/3d', src = readFileSync('src/data/moves.ts', 'utf8'), ids = [...new Set([...src.matchAll(/: '([a-z0-9-]+)'/g)].map(m => m[1]))], cat = JSON.parse(readFileSync(`${from}/data/catalog.json`, 'utf8')), info = {}, rigs = new Set(), gear = new Set(); let size = 0;
rmSync(out, { recursive: true, force: true }); for (const d of ['clips', 'rigs', 'equipment', 'skins']) mkdirSync(`${out}/${d}`, { recursive: true });
const zip = p => { const b = gzipSync(readFileSync(`${from}/data/${p}`), { level: 9 }); size += b.length; writeFileSync(`${out}/${p}`, b); };
for (const id of ids) { const c = cat.find(x => x.id === id); if (!c) throw new Error('No movement ' + id); info[id] = { muscles: c.muscles, mistakes: c.mistakes };
  for (const sex of ['male', 'female']) { const f = `clips/${id}-${sex}.bin`, b = readFileSync(`${from}/data/${f}`), h = JSON.parse(b.subarray(8, b.readUInt32LE(4)).toString()); zip(f); rigs.add(h.rig); for (const n of [h.prop, h.stationary, ...(h.pieces || []).map(p => p[0]), ...(h.rigid || [])]) if (n) gear.add(n); } }
for (const [d, l] of [['rigs', rigs], ['equipment', gear]]) for (const n of l) { zip(`${d}/${n}.bin`); copyFileSync(`${from}/data/${d}/${n}.json`, `${out}/${d}/${n}.json`); }
for (const s of ['male', 'female']) { copyFileSync(`${from}/data/skins/${s}.jpg`, `${out}/skins/${s}.jpg`); size += readFileSync(`${out}/skins/${s}.jpg`).length; }
writeFileSync(`${out}/moves.json`, JSON.stringify(info)); writeFileSync(`${out}/LICENSE.txt`, `3D movements, bodies and player: github.com/cihataykas/talktofit-3d-exercises\n\n${readFileSync(`${from}/LICENSE`, 'utf8')}\n\nGym machines and benches (equipment/gym-*): github.com/devteamdrew/gym3d\n\n${readFileSync(`${from}/data/equipment/gym3d-LICENSE.txt`, 'utf8')}`);
console.log(ids.length, 'movements,', rigs.size, 'bodies,', gear.size, 'pieces of gear,', (size / 1e6).toFixed(1), 'MB');
