import { useSyncExternalStore } from 'react';
import { merge, same } from './merge';
import { fresh, get, hydrate, onChange, replace, S, storageOk, swap } from './store';
export type Person = { id: string; handle: string; name: string; owner: boolean };
type State = { on: boolean; me: Person | null; status: 'idle' | 'busy' | 'offline' | 'error'; at: number; note: string };
const ME = 'xvii.me', BASE = 'xvii.base';
const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const put = (k: string, v: unknown) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or private */ } };
/** The website has accounts. The single page used for previews has none and stays on the device. */
let st: State = { on: import.meta.env.MODE !== 'single', me: read<Person>(ME), status: 'idle', at: 0, note: '' };
const subs = new Set<() => void>(), upd = (p: Partial<State>) => { st = { ...st, ...p }; subs.forEach(f => f()); };
export const useCloud = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => st);
export class ApiError extends Error { constructor(public status: number, m: string, public data: any = {}) { super(m); } }
export async function api(method: 'GET' | 'POST' | 'PUT', op: string, body?: unknown): Promise<any> {
  let r: Response; try { r = await fetch('/api/' + op, { method, headers: { 'x-xvii': '1', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout?.(25000) }); } catch { throw new ApiError(0, 'You seem to be offline. Try again in a moment.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new ApiError(r.status, d.error || 'Something went wrong. Try again.', d); return d;
}
/* What the server last held for this person. Whose data sits on this device is part of it, so one person's never mixes into another's. */
type Base = { who: string; rev: number; body: S | null }; let base: Base | null = read<Base>(BASE);
const setBase = (b: Base | null) => { base = b; put(BASE, b); };
const real = (s: S) => s.ready && !s.sample;
let busy: Promise<void> | null = null, again = false, timer = 0;
export function sync(): Promise<void> { if (!st.on || !st.me) return Promise.resolve(); if (busy) { again = true; return busy; } busy = (navigator.locks ? navigator.locks.request('xvii', run) as Promise<void> : run()).finally(() => { busy = null; if (again) { again = false; void sync(); } }); return busy; }
async function run() {
  const me = st.me; if (!me) return; if (storageOk()) base = read<Base>(BASE); upd({ status: 'busy' });
  try {
    const got = await api('GET', `doc?since=${base?.who === me.id ? base.rev : 0}`); if (st.me?.id !== me.id) return;
    let theirs: S | null = got.same ? base!.body : got.body && hydrate(got.body), rev: number = got.rev;
    for (let i = 0; i < 5; i++) {
      const cur = get(); let next: S;
      if (!theirs) next = cur; else if (!real(cur)) next = theirs; else next = merge(base?.who === me.id && base.body ? base.body : fresh(), cur, theirs);
      if (theirs) { if (!same(next, cur)) swap(next); setBase({ who: me.id, rev, body: theirs }); }
      if (!real(next) || (theirs && same(next, theirs))) break;
      try { const o = await api('PUT', 'doc', { rev, body: next }); if (st.me?.id !== me.id) return; setBase({ who: me.id, rev: o.rev, body: next }); break; }
      catch (e) { if (!(e instanceof ApiError) || e.status !== 409 || i === 4) throw e; theirs = e.data.body && hydrate(e.data.body); rev = e.data.rev; }
    }
    upd({ status: 'idle', at: Date.now(), note: '' });
  } catch (e) { const x = e as ApiError; if (x.status === 401) { put(ME, null); upd({ me: null, status: 'idle', note: 'Please sign in again. What you added here is still safe.' }); } else upd({ status: x.status === 0 ? 'offline' : 'error', note: x.message }); }
}
const later = () => { if (!st.me) return; clearTimeout(timer); timer = window.setTimeout(() => void sync(), 2500); };
if (st.on) { onChange(later); addEventListener('online', () => void sync()); addEventListener('storage', e => { if (e.key === ME) upd({ me: read<Person>(ME) }); }); document.addEventListener('visibilitychange', () => { clearTimeout(timer); void sync(); }); void sync(); }
/** Someone has signed in on this device. */
export async function enter(me: Person) {
  if (base && base.who !== me.id) { replace(fresh()); setBase(null); } // the last person's data leaves with them
  put(ME, me); upd({ me, note: '' }); await sync(); if (!get().name) { const s = get(); if (!s.ready) swap({ ...s, name: me.name }); }
}
/** Forget this person here. Their data stays on the server. */
export function forget() { clearTimeout(timer); put(ME, null); setBase(null); upd({ me: null, status: 'idle', note: '' }); replace(fresh()); }
export const unsaved = () => real(get()) && !(base && same(base.body, get()));
