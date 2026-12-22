import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'
import * as I from 'lucide-react'
import { APP } from './config'
import type { Ev, Msg, World } from './gen'
import { closedOf, entered, stars } from './rules'
import { by } from './rules'

export interface Page { p: string; id?: string }
export interface Person { id: string; name: string; label: string; org: string; ref: string; side: 'student' | 'club' | 'sponsor' | 'vendor' | 'ops'; role?: string }
export interface Ctx { w: World; act: (f: (w: World) => void, msg?: string) => void; go: (p: string, id?: string) => void; back: () => void; tab: (p: string) => void; me: Person; as: (id: string) => void; toast: (m: string) => void; depth: number; home: boolean }
export const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)

/* images: put a file with the right name in core/images and it replaces the placeholder */
const files = import.meta.glob('./images/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default', query: '?inline' }) as Record<string, string>
const names = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop()!.replace(/\.\w+$/, ''), v]))
export const file = (n: string): string | undefined => names[n]
const slug = (s: string) => s.toLowerCase().replaceAll(' ', '-')
const HERO: Record<string, string> = { encore: 'encore-night', sundowner: 'unplugged-sundowner', dance: 'dance-battle', hackathon: 'hackathon', openmic: 'comedy-open-mic', carnival: 'food-carnival' }
const OLD: Record<string, string> = { Music: 'encore-night', Dance: 'dance-battle', Tech: 'hackathon', Comedy: 'comedy-open-mic', Food: 'food-carnival' }
const LOOK: Record<string, [string, string, typeof I.Music]> = { Music: ['#2a0f52', '#ff8a4c', I.Music], Dance: ['#ffd21f', '#1b1033', I.PartyPopper], Tech: ['#0d2b3e', '#5df0b2', I.Cpu], Comedy: ['#8e1f2f', '#ffd9a0', I.Mic], Drama: ['#4a1530', '#ffc9d9', I.Drama], Sports: ['#0f6b46', '#eaff8f', I.Trophy], Food: ['#ff8a3d', '#3a1200', I.Utensils], Literary: ['#f1dfc0', '#5a3312', I.BookOpen], Photography: ['#1d1f27', '#ffd34d', I.Camera], Startup: ['#1f4ed8', '#ffffff', I.Rocket], Gaming: ['#5a1fc2', '#7dffcf', I.Gamepad2], Social: ['#0c7c7c', '#ffe7a8', I.HeartHandshake] }
export const imgOf = (e: Ev) => { const n = [...e.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 2, s = 'event-' + slug(e.cat); return file(HERO[e.id] ?? '') ?? file(n ? s + '-2' : s) ?? file(s) ?? file(OLD[e.cat] ?? '') }
export function EvImg({ e, h, children }: { e: Ev; h?: number; children?: ReactNode }) {
  const src = imgOf(e), [bg, c, Ic] = LOOK[e.cat]
  return <span className="img" style={{ height: h }}>{src ? <img src={src} alt="" /> : <span className="ph" style={{ background: bg, color: c }}><Ic size={56} strokeWidth={1.6} /></span>}{children}</span>
}
const FOCUS: Record<string, string> = { 'home-banner': '100% 50%', 'club-cover': '50% 15%' }
export function Photo({ name, h, children, r = 0 }: { name: string; h: number; children?: ReactNode; r?: number }) { const src = file(name); return <span className="img" style={{ height: h, borderRadius: r }}>{src ? <img src={src} alt="" style={{ objectPosition: FOCUS[name] }} /> : <span className="ph" style={{ background: '#d9d9e2', color: 'var(--ink2)' }}><I.Image size={34} /></span>}{children}</span> }
const VLOOK: Record<string, [string, typeof I.Music, string, string]> = { Sound: ['vendor-sound', I.Speaker, '#e6dcfa', '#3d1f6b'], Lights: ['vendor-lights', I.Lightbulb, '#fff1d6', '#8a4b00'], Decor: ['vendor-decor', I.Flower2, '#ffd9ea', '#8c1450'], Printing: ['vendor-print', I.Printer, '#dff0fb', '#0b4f73'], 'Food stalls': ['vendor-food', I.Store, '#dffbef', '#116649'], Photography: ['vendor-photography', I.Camera, '#e4e4ea', '#22242c'], Security: ['vendor-security', I.ShieldCheck, '#dbe7ff', '#173a8a'], Merchandise: ['vendor-merch', I.Shirt, '#ffe0cf', '#a83500'], Transport: ['vendor-transport', I.Truck, '#e3f2d4', '#33590c'], Furniture: ['vendor-furniture', I.Armchair, '#f4e3d0', '#6b3d10'], food: ['', I.Utensils, '#ffede3', '#a83500'], biryani: ['crew-biryani', I.Utensils, '#ffede3', '#a83500'] }
export function Thumb({ k, size = 56 }: { k: string; size?: number }) { const [f, Ic, bg, c] = VLOOK[k] ?? VLOOK.food, src = file(f); return <span className="thumb" style={{ background: bg, color: c, width: size, height: size }}>{src ? <img src={src} alt="" /> : <Ic size={size * .46} />}</span> }
const HUES = [['#ffe0cf', '#a83500'], ['#dff0fb', '#0b4f73'], ['#e6dcfa', '#4a1aa8'], ['#dffbef', '#116649'], ['#ffd9ea', '#8c1450'], ['#fff1d6', '#8a4b00']]
export function Mark({ text, size = 46 }: { text: string; size?: number }) { const [bg, c] = HUES[[...text].reduce((a, x) => a + x.charCodeAt(0), 0) % 6], w = text.replace(/^(The|Dr\.) /, '').split(' ').filter(x => /\w/.test(x)); return <span className="thumb b" aria-hidden="true" style={{ width: size, height: size, background: bg, color: c, fontSize: size * .34 }}>{w.slice(0, 2).map(x => x[0]).join('').toUpperCase()}</span> }
export function WideLogo({ h = 44 }: { h?: number }) { return <img src={file('app-logo-wide')} alt={APP.name} style={{ height: h, display: 'block' }} /> }
export function AppLogo({ size = 44 }: { size?: number }) { return <img src={file('app-logo')} alt={APP.name} style={{ width: size, height: size }} /> }

/* page frame */
export function Page({ title, sub, right, bar, children, top, plain }: { title?: string; sub?: ReactNode; right?: ReactNode; bar?: ReactNode; children: ReactNode; top?: ReactNode; plain?: boolean }) {
  const { back, depth, home } = useApp()
  return <><div className="scroll">{title && <header className={home ? 'hd home' : 'hd'}>{home && <span className="brand"><WideLogo h={42} /></span>}{depth > 1 && <button className="ic" style={{ marginLeft: -8 }} onClick={back} aria-label="Back"><I.ArrowLeft /></button>}<div className="t"><h2>{title}</h2>{sub && <div className="mut sm">{sub}</div>}</div>{right}</header>}{top}{plain ? children : <div className="sec">{children}</div>}</div>{bar && <div className="bar">{bar}</div>}</>
}
export const Card = ({ title, children, right, style }: { title?: string; children: ReactNode; right?: ReactNode; style?: React.CSSProperties }) => <div className="card col" style={style}>{title && <div className="row btw"><h2>{title}</h2>{right}</div>}{children}</div>
export const Btn = ({ children, on, k = '', off }: { children: ReactNode; on: () => void; k?: string; off?: boolean }) => <button className={'btn ' + k} disabled={off} onClick={on}>{children}</button>
export const Tag = ({ k = '', children }: { k?: string; children: ReactNode }) => <span className={'tag ' + k}>{children}</span>
export const Empty = ({ t, d, b, on }: { t: string; d?: string; b?: string; on?: () => void }) => <div className="card col"><h2>{t}</h2>{d && <p className="mut">{d}</p>}{b && <Btn on={on!}>{b}</Btn>}</div>
export function Line({ left, t, d, e, tag, on }: { left?: ReactNode; t: ReactNode; d?: ReactNode; e?: ReactNode; tag?: [string, string]; on?: () => void }) {
  const inner = <>{left}<span className="m"><b>{t}</b>{d && <span className="mut">{d}</span>}{tag && <span style={{ display: 'block', marginTop: 4 }}><Tag k={tag[0]}>{tag[1]}</Tag></span>}</span>{e != null && <span className="e">{e}</span>}{on && <I.ChevronRight size={18} style={{ flex: 'none' }} />}</>
  return on ? <button className="ln" onClick={on}>{inner}</button> : <div className="ln">{inner}</div>
}
export const List = ({ children }: { children: ReactNode }) => <div className="card list">{children}</div>
export const Stats = ({ xs }: { xs: [string, ReactNode, (() => void)?][] }) => <div className="stats">{xs.map(([l, n, on]) => on ? <button key={l} onClick={on}><span className="n">{n}</span><span className="l">{l}</span></button> : <div key={l}><span className="n">{n}</span><span className="l">{l}</span></div>)}</div>
export function Pills<S extends string>({ xs, v, on }: { xs: readonly S[]; v: S; on: (x: S) => void }) { return <div className="pills" role="tablist">{xs.map(x => <button key={x} role="tab" aria-selected={x === v} className={x === v ? 'on' : ''} onClick={() => on(x)}>{x}</button>)}</div> }
export const Chips = ({ xs, v, on }: { xs: readonly string[]; v: string; on: (x: string) => void }) => <div className="hs">{xs.map(c => <button key={c} aria-pressed={c === v} className={'chip' + (c === v ? ' on' : '')} onClick={() => on(c)}>{c}</button>)}</div>
export const Bar = ({ v, max, g }: { v: number; max: number; g?: boolean }) => <div className={'track' + (g ? ' g' : '')}><i style={{ width: Math.min(100, 100 * v / Math.max(1, max)) + '%' }} /></div>
export const KV = ({ k, v }: { k: ReactNode; v: ReactNode }) => <div className="kv"><span className="mut">{k}</span><span>{v}</span></div>
export const Note = ({ tone = '', children, icon }: { tone?: string; children: ReactNode; icon?: ReactNode }) => <div className={'note ' + tone}>{icon ?? <I.Info size={19} />}<div>{children}</div></div>
export const Split = ({ rows, n }: { rows: [string, number][]; n: number }) => <>{rows.map(([k, v]) => <div key={k} className="col" style={{ gap: 5 }}><KV k={k} v={v < 10 ? 'Fewer than 10' : v} />{v >= 10 && <Bar v={v} max={n} />}</div>)}<p className="mut sm">Groups under 10 stay hidden so nobody can be picked out.</p></>
export const Cols = ({ xs, label }: { xs: number[]; label: string }) => <div className="bars" role="img" aria-label={label}>{xs.map((v, i) => <i key={i} title={String(v)} style={{ height: `${Math.max(3, v / Math.max(...xs, 1) * 100)}%` }} />)}</div>
export const Steps = ({ xs, at }: { xs: string[]; at: number }) => <List>{xs.map((t, i) => <div className="row" key={t}>{i <= at ? <I.Check size={20} color="var(--go)" /> : <I.Clock size={20} color="var(--ink3)" />}<span className={i <= at ? 'b' : 'mut'}>{t}</span></div>)}</List>
export const Stars = ({ id }: { id: string }) => { const { w } = useApp(), s = stars(w, id); return <span className="row" style={{ gap: 4 }}><I.Star size={15} fill="var(--go)" color="var(--go)" /><b>{s.n >= 3 ? s.avg : 'New'}</b><span className="mut sm">{s.n} review{s.n === 1 ? '' : 's'}</span></span> }
export function StarPick({ v, on }: { v: number; on: (n: number) => void }) { return <div className="row" style={{ gap: 0 }}>{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} className="star" aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={v === n} onClick={() => on(n)}><I.Star size={30} color="var(--brand)" fill={n <= v ? 'var(--brand)' : 'none'} /></button>)}</div> }
export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', f); return () => removeEventListener('keydown', f) })
  return <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.target === e.currentTarget && close()}><div><div className="row btw"><h2>{title}</h2><button className="ic" aria-label="Close" onClick={close}><I.X /></button></div>{children}</div></div>
}
export interface Field { k: string; label: string; type?: 'text' | 'num' | 'area' | 'date' | 'select'; opts?: string[]; hint?: string; optional?: boolean; ph?: string; min?: number | string; max?: number; dec?: boolean }
export type Vals = Record<string, string>
export function Form({ fields, init = {}, submit, on, note }: { fields: Field[]; init?: Vals; submit: string; on: (v: Vals) => void; note?: ReactNode }) {
  const [v, set] = useState<Vals>(() => Object.fromEntries(fields.map(f => [f.k, init[f.k] ?? (f.type === 'select' ? f.opts![0] : '')])))
  const ok = fields.every(f => f.optional || (f.type === 'num' ? +v[f.k] >= (+(f.min ?? 1)) && +v[f.k] <= (f.max ?? 1e9) : v[f.k].trim() && (f.type !== 'date' || !f.min || v[f.k] >= String(f.min))))
  return <form className="col" onSubmit={e => { e.preventDefault(); if (ok) on(v) }}>{fields.map(f => { const p = { id: 'f-' + f.k, value: v[f.k], placeholder: f.ph, onChange: (e: { target: { value: string } }) => set({ ...v, [f.k]: f.type === 'num' ? e.target.value.replace(f.dec ? /[^\d.]/g : /\D/g, '') : e.target.value }) }
    return <label className="field" key={f.k}>{f.label}{f.type === 'area' ? <textarea rows={3} {...p} /> : f.type === 'select' ? <select {...p}>{f.opts!.map(o => <option key={o}>{o}</option>)}</select> : <input {...p} type={f.type === 'date' ? 'date' : 'text'} min={f.type === 'date' ? f.min : undefined} inputMode={f.type === 'num' ? 'numeric' : undefined} />}{f.hint && <span className="mut sm" style={{ fontWeight: 500 }}>{f.hint}</span>}</label> })}{note}<button className="btn" disabled={!ok}>{submit}</button></form>
}
/** Search, filters, sort and "show more" for any long list. */
export function Browse<X>({ items, text, filters = {}, sorts = {}, render, empty = 'Nothing matches', ph = 'Search', wrap, size = 12, noun = 'results' }: { items: X[]; text: (x: X) => string; filters?: Record<string, { opts: string[]; ok: (x: X, o: string) => boolean }>; sorts?: Record<string, (a: X, b: X) => number>; render: (x: X) => ReactNode; empty?: string; ph?: string; wrap?: boolean; size?: number; noun?: string }) {
  const [q, setQ] = useState(''), [f, setF] = useState<Record<string, string>>({}), [s, setS] = useState(Object.keys(sorts)[0] ?? ''), [open, setOpen] = useState(false), [n, setN] = useState(size)
  let xs = items.filter(x => text(x).toLowerCase().includes(q.trim().toLowerCase()) && Object.entries(f).every(([k, o]) => !o || filters[k].ok(x, o))); if (sorts[s]) xs = [...xs].sort(sorts[s])
  const on = Object.values(f).filter(Boolean).length, more = Object.keys(filters).length + Object.keys(sorts).length > 0, body = xs.slice(0, n).map(render)
  return <><div className="row"><label className="search f1"><I.Search size={20} /><input value={q} onChange={e => { setQ(e.target.value); setN(size) }} placeholder={ph} aria-label={ph} /></label>{more && <button className="chip" style={{ minHeight: 50, position: 'relative' }} aria-label="Filter and sort" onClick={() => setOpen(true)}><I.SlidersHorizontal size={20} />{on > 0 && <span className="dotn">{on}</span>}</button>}</div>
    <div className="row btw sm mut"><span>{xs.length} {noun}</span>{on > 0 && <button className="link" onClick={() => setF({})}>Clear filters</button>}</div>
    {body.length ? wrap ? <List>{body}</List> : body : <Empty t={empty} d="Try a different search or clear the filters." />}{xs.length > n && <Btn k="out full" on={() => setN(n + size)}>Show more</Btn>}
    {open && <Sheet title="Filter and sort" close={() => setOpen(false)}>{Object.keys(sorts).length > 0 && <><h3>Sort by</h3><div className="row" style={{ flexWrap: 'wrap' }}>{Object.keys(sorts).map(k => <button key={k} aria-pressed={k === s} className={'chip' + (k === s ? ' on' : '')} onClick={() => setS(k)}>{k}</button>)}</div></>}{Object.entries(filters).map(([k, d]) => <div key={k} className="col"><h3>{k}</h3><div className="row" style={{ flexWrap: 'wrap' }}>{d.opts.map(o => <button key={o} aria-pressed={f[k] === o} className={'chip' + (f[k] === o ? ' on' : '')} onClick={() => setF({ ...f, [k]: f[k] === o ? '' : o })}>{o}</button>)}</div></div>)}<Btn on={() => setOpen(false)}>Show {xs.length} {noun}</Btn></Sheet>}</>
}
export function Chat({ msgs, add }: { msgs: Msg[]; add?: (t: string) => void }) {
  const { me } = useApp(), [t, set] = useState('')
  return <Card title="Messages"><div className="msgs">{msgs.map((m, i) => <div key={i} className={m.by === me.name || m.by === me.org ? 'me' : ''}><small>{m.by}</small>{m.text}</div>)}{!msgs.length && <span className="mut">No messages yet.</span>}</div>{add && <form className="sendrow" onSubmit={e => { e.preventDefault(); if (t.trim()) { add(t.trim()); set('') } }}><input value={t} onChange={e => set(e.target.value)} placeholder="Write a message" aria-label="Write a message" /><button className="btn" aria-label="Send" disabled={!t.trim()}><I.Send size={19} /></button></form>}</Card>
}
export function Month({ ym, mark, off, sel, on }: { ym: string; mark: Set<string>; off?: Set<string>; sel?: string; on: (iso: string) => void }) {
  const first = new Date(ym + '-01T00:00Z'), n = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate(), pad = (first.getUTCDay() + 6) % 7
  return <div className="cal">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span className="hd0" key={i}>{d}</span>)}{Array.from({ length: pad }, (_, i) => <span key={'p' + i} />)}{Array.from({ length: n }, (_, i) => { const iso = `${ym}-${String(i + 1).padStart(2, '0')}`; return <button key={iso} aria-label={iso} className={sel === iso ? 'on' : off?.has(iso) ? 'off' : mark.has(iso) ? 'has' : ''} onClick={() => on(iso)}>{i + 1}</button> })}</div>
}
/** The three numbers always sit in separate boxes with fixed labels. */
export function Three({ e }: { e: Ev }) {
  const { w } = useApp(), c = by(w.clubs, e.club), last = closedOf(w, e.club).find(x => x.id !== e.id && x.iso < e.iso), done = ['live', 'closed'].includes(e.status)
  return <div className="three"><div><span className="l">Reported by the club</span><span className="n">{c.claim?.people ?? 'None'}</span><span className="s">{c.claim ? `${c.claim.title}. ${c.claim.proof === 'No proof added' ? 'No proof added' : c.claim.proof + ' as proof'}` : 'No past event added'}</span></div>
    <div className="i"><span className="l">{e.status === 'closed' ? 'Interested before the event' : 'Interested now'}</span><span className="n">{e.interest}</span><span className="s">One tap per verified student</span></div>
    <div className="v"><span className="l">Verified at the gate</span><span className="n">{done ? entered(e) : last ? entered(last) : 'None'}</span><span className="s">{done ? 'This event, scanned entries' : last ? `Last event, ${last.title}` : 'Starts with their first event'}</span></div></div>
}
export function QR({ text }: { text: string }) { const [src, set] = useState(''); useEffect(() => { QRCode.toDataURL(text, { margin: 1, width: 432 }).then(set) }, [text]); return src ? <img src={src} alt="QR entry pass" /> : <div style={{ width: 216, height: 216 }} /> }
/** Saves a spreadsheet, or copies it where the window blocks downloads. */
export function Export({ name, rows, label = 'Download spreadsheet' }: { name: string; rows: (string | number)[][]; label?: string }) {
  const { toast } = useApp(), csv = rows.map(r => r.map(c => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\r\n'), framed = window.self !== window.top
  return <button className="btn out full" onClick={() => { if (framed) navigator.clipboard.writeText(csv).then(() => toast('Copied. Paste it into any spreadsheet.'), () => toast('Copying is blocked in this window.')); else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = name + '.csv'; a.click(); toast('Saved to your downloads') } }}><I.Download size={19} />{framed ? 'Copy as spreadsheet' : label}</button>
}
