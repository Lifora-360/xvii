import { useEffect, useState } from 'react';
import { api, enter, forget, sync, unsaved, useCloud } from '../cloud';
import { longDate, iso } from '../dates';
import { SceneView, slotNow, SLOTS } from '../scenes/SceneView';
import { toast } from '../store';
import { Icon, Sheet } from '../ui/bits';
import { greet } from './Today';
const codeIn = () => /^#join=([\w-]+)/.exec(location.hash)?.[1] || '';
const Field = ({ id, label, v, set, ...x }: { id: string; label: string; v: string; set: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'id'>) => <label className="fld" htmlFor={id}><span>{label}</span><input id={id} value={v} onChange={e => set(e.target.value)} autoCapitalize="none" spellCheck={false} required {...x} /></label>;
type Found = { kind: 'owner' | 'join' | 'reset'; handle?: string; label?: string };
/** The front door: sign in, or come in with an invite. */
export function Door() {
  const c = useCloud(), [mode, setMode] = useState<'in' | 'code' | 'new'>(codeIn() ? 'code' : 'in'), [code, setCode] = useState(codeIn()), [found, setFound] = useState<Found | null>(null), [h, setH] = useState(''), [n, setN] = useState(''), [p, setP] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const go = async (f: () => Promise<void>) => { setErr(''); setBusy(true); try { await f(); } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const peek = () => go(async () => { const f: Found = await api('POST', 'peek', { code }); setFound(f); if (f.handle) setH(f.handle); setMode('new'); });
  useEffect(() => { if (codeIn()) void peek(); }, []);
  const done = async (r: { me: Parameters<typeof enter>[0] }) => { if (codeIn()) history.replaceState(null, '', location.pathname); await enter(r.me); };
  const send = (e: React.FormEvent) => { e.preventDefault(); if (busy) return; if (mode === 'code') return void peek(); void go(async () => done(await (mode === 'in' ? api('POST', 'login', { handle: h, password: p }) : found!.kind === 'reset' ? api('POST', 'reset', { code, password: p }) : api('POST', 'join', { code, handle: h, name: n, password: p })))); };
  const reset = found?.kind === 'reset';
  return <div className="hi door"><SceneView world={SLOTS[slotNow()][1]} states={[1, 1, 1, 1, 1, 1, 1, 1].map(Boolean)} /><form onSubmit={send}><small className="lg">XVII</small>
    <h1>{mode === 'in' ? `${greet()}. Welcome back.` : mode === 'code' ? 'Have an invite?' : reset ? 'Choose a new password.' : 'Come on in.'}</h1>
    {c.note && mode === 'in' && <p>{c.note}</p>}
    {mode === 'code' && <Field id="code" label="Invite code" v={code} set={setCode} autoComplete="off" />}
    {mode === 'new' && !reset && <Field id="nname" label="Your name" v={n} set={setN} autoComplete="given-name" autoCapitalize="words" maxLength={40} />}
    {mode !== 'code' && <Field id="handle" label="Username" v={h} set={setH} autoComplete="username" readOnly={reset} maxLength={30} />}
    {mode !== 'code' && <Field id="pass" label={mode === 'in' ? 'Password' : 'Password, at least 10 characters'} v={p} set={setP} type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} minLength={mode === 'in' ? undefined : 10} />}
    {err && <p className="err" role="alert">{err}</p>}
    <div className="row"><button className="solid" type="submit" disabled={busy}>{busy ? 'One moment' : mode === 'in' ? 'Sign in' : mode === 'code' ? 'Continue' : reset ? 'Save and sign in' : 'Join'}</button><button className="ghost" type="button" onClick={() => { setErr(''); setMode(mode === 'in' ? 'code' : 'in'); }}>{mode === 'in' ? 'I have an invite' : 'Sign in instead'}</button></div>
    <p className="fine">{mode === 'in' ? 'Forgot your password? Ask the person who invited you for a new link.' : 'What you write here is kept in XVII’s private database so it can follow you to a new phone. Other members can’t see it. The person who runs XVII looks after that database. No ads, no tracking.'}</p></form></div>;
}
type Row = { id: string; handle: string; name: string; owner: boolean }; type Inv = { id: string; label: string; expires: string };
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };
export function Account() {
  const c = useCloud(), [sheet, setSheet] = useState<'' | 'pass' | 'leave' | 'out'>(''), [a, setA] = useState(''), [b, setB] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false); if (!c.on || !c.me) return null;
  const close = () => { setSheet(''); setA(''); setB(''); setErr(''); }, go = async (f: () => Promise<void>) => { setErr(''); setBusy(true); try { await f(); } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const out = (force = false) => go(async () => { await sync(); if (!force && unsaved()) { setSheet('out'); return; } try { await api('POST', 'logout', {}); } catch (e) { if (!force) throw e; } forget(); });
  return <><section className="card"><h3>Your account</h3><p>Signed in as <b>{c.me.handle}</b>. {c.status === 'offline' ? 'You’re offline. Changes will sync when you’re back.' : c.status === 'error' ? c.note : c.status === 'busy' ? 'Syncing.' : c.at ? `Synced ${ago(c.at)}.` : ''}</p>
    <div className="row"><button className="ghost" onClick={() => void sync()} disabled={c.status === 'busy'}>Sync now</button><button className="ghost" onClick={() => setSheet('pass')}>Change password</button><button className="ghost" onClick={() => void out()} disabled={busy}>Sign out</button></div>{err && !sheet && <p className="err" role="alert">{err}</p>}<button className="link" onClick={() => setSheet('leave')}>Delete my account</button></section>
    {c.me.owner && <Friends me={c.me.id} at={c.at} />}
    {sheet === 'pass' && <Sheet title="Change password" onClose={close} foot={<button className="solid" disabled={busy || b.length < 10} onClick={() => go(async () => { await api('POST', 'password', { old: a, password: b }); close(); toast('Password changed. Other devices are signed out.'); })}>Save</button>}><Field id="oldp" label="Current password" v={a} set={setA} type="password" autoComplete="current-password" /><Field id="newp" label="New password, at least 10 characters" v={b} set={setB} type="password" autoComplete="new-password" />{err && <p className="err" role="alert">{err}</p>}</Sheet>}
    {sheet === 'leave' && <Sheet title="Delete my account" onClose={close} foot={<button className="solid" disabled={busy || !a} onClick={() => go(async () => { await api('POST', 'leave', { password: a }); forget(); })}>Delete everything</button>}><p>This erases your account and all your data, here and in the database. It can’t be undone, so save a backup first if you might want it.</p><Field id="lvp" label="Your password" v={a} set={setA} type="password" autoComplete="current-password" />{err && <p className="err" role="alert">{err}</p>}</Sheet>}
    {sheet === 'out' && <Sheet title="Some changes haven’t synced" onClose={close} foot={<><button className="ghost" onClick={close}>Stay signed in</button><button className="solid" disabled={busy} onClick={() => void out(true)}>Sign out anyway</button></>}><p>If you sign out now, what you added since the last sync will be lost from this device.</p></Sheet>}</>;
}
function Friends({ me, at }: { me: string; at: number }) {
  const [d, setD] = useState<{ people: Row[]; invites: Inv[] } | null>(null), [label, setL] = useState(''), [link, setLink] = useState<{ t: string; u: string } | null>(null), [sure, setSure] = useState(''), [err, setErr] = useState('');
  const load = () => api('GET', 'people').then(setD), go = async (f: () => Promise<unknown>) => { setErr(''); try { await f(); await load(); } catch (e) { setErr((e as Error).message); } }; useEffect(() => { load().then(() => setErr(''), e => setErr(e.message)); }, [at]);
  const make = (t: string, body: object) => go(async () => { const r = await api('POST', 'invite', body); setLink({ t, u: `${location.origin}/#join=${r.code}` }); setL(''); });
  const share = async () => { if (!link) return; try { if (navigator.share) await navigator.share({ text: link.t, url: link.u }); else { await navigator.clipboard.writeText(link.u); toast('Link copied'); } } catch (e) { if ((e as Error).name !== 'AbortError') toast('Copy the link by hand'); } };
  return <section className="card"><h3>Friends</h3><p>Only people you invite can join. This list shows their names, never what they write.</p>
    {d?.people.map(p => <div className="hrow frow" key={p.id}><b>{p.name}</b><small>{p.handle}{p.owner ? ', owner' : ''}</small>{p.id !== me && (sure === p.id ? <><button className="chip" onClick={() => { setSure(''); void go(() => api('POST', 'remove', { id: p.id })); }}>Erase their data</button><button className="chip" onClick={() => setSure('')}>Keep</button></> : <><button className="chip" onClick={() => void make(`A new XVII password link for ${p.name}. It works once, for 2 days.`, { person: p.id })}>New password link</button><button className="ib sm" aria-label={`Remove ${p.name}`} onClick={() => setSure(p.id)}><Icon n="x" s={16} /></button></>)}</div>)}
    {d?.invites.map(i => <div className="hrow frow" key={i.id}><b>{i.label || 'Invite'}</b><small>waiting, ends {longDate(iso(new Date(i.expires)))}</small><button className="chip" onClick={() => void go(() => api('POST', 'cancel', { id: i.id }))}>Cancel</button></div>)}
    {link && <div className="linkb"><p>{link.t}</p><input readOnly value={link.u} aria-label="Invite link" onFocus={e => e.target.select()} /><button className="solid" onClick={() => void share()}>Share link</button></div>}
    <form className="addline" onSubmit={e => { e.preventDefault(); void make(`Join me on XVII. This link works once, for 14 days.`, { label }); }}><input id="invl" value={label} onChange={e => setL(e.target.value)} placeholder="Who is it for?" aria-label="Who is the invite for" autoComplete="off" maxLength={40} /><button aria-label="Make an invite"><Icon n="plus" s={18} /></button></form>
    {err && <p className="err" role="alert">{err}</p>}</section>;
}
