import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import './theme.css'
import './app.css'
import * as I from 'lucide-react'
import { APP } from './config'
import { build, type World } from './gen'
import { C, Mark, WideLogo, type Page, type Person } from './ui'

export interface View { name: string; about: string; people: Person[]; tabs: (p: Person) => [string, string, typeof I.House][]; pages: Record<string, (id: string) => ReactNode>; tour: { t: string; who?: string; to: Page[] }[]; dark?: string[] }
interface Nav { who: string; stacks: Record<string, Page[]> }

function App({ v }: { v: View }) {
  const world = useRef<World>(null!); world.current ??= build()
  const [, bump] = useState(0), [nav, setNav] = useState<Nav>({ who: v.people[0].id, stacks: {} }), [msg, setMsg] = useState(''), [guide, setGuide] = useState(false), pos = useRef<Record<string, number>>({}), box = useRef<HTMLDivElement>(null)
  const me = v.people.find(p => p.id === nav.who)!, tabs = v.tabs(me), first: Page[] = [{ p: tabs[0][0] }], stack = nav.stacks[me.id] ?? first, page = stack.at(-1)!, key = [me.id, stack.length, page.p, page.id].join()
  const scroller = () => box.current?.querySelector('.scroll')
  const keep = () => { const s = scroller(); if (s) pos.current[key] = s.scrollTop }
  const move = (f: (x: Page[]) => Page[]) => { keep(); setNav(n => ({ ...n, stacks: { ...n.stacks, [n.who]: f(n.stacks[n.who] ?? first) } })) }
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2800); return () => clearTimeout(t) }, [msg])
  useEffect(() => { scroller()?.scrollTo(0, pos.current[key] ?? 0) }, [key])
  const as = (id: string, to?: Page[]) => { keep(); setNav(n => ({ who: id, stacks: { ...n.stacks, ...(to ? { [id]: to } : {}) } })) }
  const jump = (t: View['tour'][number]) => { pos.current = {}; as(t.who ?? me.id, t.to); setGuide(false) }
  const reset = () => { world.current = build(); pos.current = {}; setNav({ who: v.people[0].id, stacks: {} }); setMsg('Back to the start') }
  const Tour = <div className="gsteps">{v.tour.map(t => <button key={t.t} className="gstep" onClick={() => jump(t)}><span className="f1">{t.t}</span><I.ChevronRight size={18} /></button>)}</div>
  const Who = <div className={'who' + (v.people.length < 2 ? ' one' : '')}>{v.people.map(p => <button key={p.id} className={p.id === me.id ? 'on' : ''} aria-pressed={p.id === me.id} onClick={() => as(p.id)}>{p.label}</button>)}</div>
  const render = v.pages[page.p]
  return <C.Provider value={{ w: world.current, act: (f, m) => { f(world.current); bump(n => n + 1); if (m) setMsg(m) }, me, as, toast: setMsg, depth: stack.length, home: stack.length === 1 && page.p === tabs[0][0], go: (p, id) => move(x => [...x, { p, id }]), back: () => { delete pos.current[key]; setNav(n => ({ ...n, stacks: { ...n.stacks, [n.who]: (n.stacks[n.who] ?? first).slice(0, -1).length ? n.stacks[n.who].slice(0, -1) : first } })) }, tab: p => { pos.current = {}; move(() => [{ p }]) } }}>
    <main className="stage"><aside className="guide"><h1><WideLogo h={66} /></h1><h2>{v.name}</h2><p className="lede">{v.about}</p>{Who}{Tour}<p className="fine">Sample data only. No real orders, payments or sign-ins. Changes last until you reload. <button onClick={reset}>Start again</button></p></aside>
      <div className="phone"><div className={'status' + (v.dark?.includes(page.p) ? ' light' : '')} aria-hidden="true"><span>2:20</span><i /><span className="row" style={{ gap: 5 }}><I.Wifi size={15} /><I.BatteryFull size={18} /></span></div>
        <div key={key} ref={box} style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{render ? render(page.id ?? '') : <p style={{ padding: 60 }}>Missing page: {page.p}</p>}</div>
        {msg && <div className="toast" role="status">{msg}</div>}
        {stack.length === 1 && <nav className="nav">{tabs.map(([p, l, Ic]) => <button key={p} className={page.p === p ? 'on' : ''} aria-current={page.p === p ? 'page' : undefined} onClick={() => { pos.current = {}; move(() => [{ p }]) }}><Ic size={22} />{l}</button>)}</nav>}
        <div className="concept">Student concept, sample data. Not an official app.</div><button className="mobileguide" onClick={() => setGuide(true)}><I.ListChecks size={18} />Explore</button>
        {guide && <div className="sheet" role="dialog" aria-modal="true" aria-label="Explore"><div><div className="row btw"><h2>{v.name}</h2><button className="ic" aria-label="Close" onClick={() => setGuide(false)}><I.X /></button></div>{v.people.length > 1 && <div className="list">{v.people.map(p => <button key={p.id} className="row" onClick={() => { as(p.id); setGuide(false) }}><Mark text={p.name} size={40} /><span className="f1"><b>{p.name}</b><br /><span className="mut sm">{p.label}</span></span>{p.id === me.id && <I.Check size={18} />}</button>)}</div>}{Tour}<button className="btn out" onClick={() => { reset(); setGuide(false) }}>Start again</button></div></div>}
      </div><div id="behind" /></main></C.Provider>
}
export function mount(v: View) { document.title = `${APP.name}: ${v.name}`; createRoot(document.getElementById('root')!).render(<App v={v} />) }
