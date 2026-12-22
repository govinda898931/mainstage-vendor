import { TODAY, type Booking, type Deal, type Ev, type World } from './gen.ts'
export const inr = (n: number) => (n < 0 ? '-' : '') + '₹' + Math.abs(Math.round(n)).toLocaleString('en-IN')
export const fee = (n: number, bps: number) => Math.floor(n * bps / 10000 + .5)
export const pct = (a: number, b: number) => b ? (100 * a / b).toFixed(1) + '%' : 'No data'
const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const day = (iso: string) => { const d = new Date(iso + 'T00:00Z'); return iso === TODAY ? 'Today' : `${D[d.getUTCDay()]} ${d.getUTCDate()} ${M[d.getUTCMonth()]}` }
export const short = (iso: string) => iso === TODAY ? 'Today' : `${+iso.slice(8)} ${M[+iso.slice(5, 7) - 1]}`
export const month = (iso: string) => M[+iso.slice(5, 7) - 1] + ' ' + iso.slice(0, 4)
export const by = <T extends { id: string }>(xs: T[], id: string): T => xs.find(x => x.id === id)!
export const entered = (e: Ev) => e.passIn + e.walkins
export const closedOf = (w: World, club: string) => w.events.filter(e => e.club === club && e.status === 'closed').sort((a, b) => b.iso.localeCompare(a.iso))
export const taken = (w: World, e: Ev, tier: string) => w.deals.filter(d => d.ev === e.id && d.tier === tier && ['agreed', 'funded', 'complete'].includes(d.status)).length
export const left = (w: World, e: Ev, tier: string) => e.tiers.find(t => t.id === tier)!.slots - taken(w, e, tier)
export const needsTwo = (n: number) => n > 10000
export const approved = (b: Booking) => b.approvals.length >= (needsTwo(b.amount) ? 2 : 1)
export interface Line { id: string; at: string; label: string; inn: number; out: number; fee: number; kind: 'sponsor' | 'stall' | 'ticket' | 'vendor' | 'bank' }

/** The event's money, worked out from its deals, stalls, tickets and bookings. */
export function money(w: World, evId: string) {
  const e = by(w.events, evId), rows: Line[] = []
  w.deals.filter(d => d.ev === evId && d.paid).forEach(d => rows.push({ id: d.id, at: d.paid!, label: by(w.sponsors, d.sponsor).name + ' sponsorship', inn: d.price, out: 0, fee: fee(d.price, w.fees.club), kind: 'sponsor' }))
  w.stalls.filter(s => s.ev === evId && s.status === 'paid').forEach(s => rows.push({ id: s.id, at: s.at, label: by(w.vendors, s.vendor).name + ' stall fee', inn: s.fee, out: 0, fee: fee(s.fee, w.fees.club), kind: 'stall' }))
  if (e.price && e.passes && e.status !== 'cancelled') rows.push({ id: 'TK-' + evId, at: e.iso < TODAY ? e.iso : TODAY, label: `${e.passes} tickets at ${inr(e.price)}`, inn: e.passes * e.price, out: 0, fee: fee(e.passes * e.price, w.fees.ticket), kind: 'ticket' })
  w.bookings.filter(b => b.ev === evId && ['confirmed', 'delivered', 'completed', 'disputed'].includes(b.status)).forEach(b => rows.push({ id: b.id, at: b.made, label: `${by(w.vendors, b.vendor).name}, ${b.title.toLowerCase()}`, inn: 0, out: b.amount, fee: 0, kind: 'vendor' }))
  w.releases.filter(r => r.ev === evId && r.status === 'approved').forEach(r => rows.push({ id: r.id, at: r.at, label: 'Early release to club', inn: 0, out: r.amount, fee: 0, kind: 'bank' }))
  const inn = rows.reduce((a, r) => a + r.inn, 0), out = rows.reduce((a, r) => a + r.out, 0), fees = rows.reduce((a, r) => a + r.fee, 0), ticketFees = rows.filter(r => r.kind === 'ticket').reduce((a, r) => a + r.fee, 0), rest = inn - out - fees, settled = e.status === 'closed'
  if (settled && rest > 0) rows.push({ id: 'BT-' + evId, at: e.iso, label: 'Balance sent to club bank', inn: 0, out: rest, fee: 0, kind: 'bank' })
  return { rows: rows.sort((a, b) => b.at.localeCompare(a.at)), inn, out, fees, ticketFees, clubFees: fees - ticketFees, rest, balance: settled ? 0 : rest, settled }
}
export const vendorNet = (w: World, b: Booking) => { const f = fee(b.amount, w.fees.vendor), adv = Math.round(b.amount * b.adv / 100), live = ['confirmed', 'delivered', 'disputed'].includes(b.status); return { fee: f, net: b.amount - f, adv, paid: b.status === 'completed' ? b.amount - f : live ? adv : 0 } }
export const tryConfirm = (w: World, b: Booking) => { if (b.status === 'accepted' && approved(b) && money(w, b.ev).balance >= b.amount) { b.status = 'confirmed'; return true } return false }
export const spent = (w: World, sponsor: string) => w.deals.filter(d => d.sponsor === sponsor && d.paid)
export const dealEntries = (w: World, d: Deal) => entered(by(w.events, d.ev))
export const stars = (w: World, id: string) => { const r = w.reviews.filter(x => x.about === id); return { n: r.length, avg: r.length ? (r.reduce((a, x) => a + x.stars, 0) / r.length).toFixed(1) : '' } }
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36).toUpperCase().padStart(7, '0') }
export const token = (ev: string, pass: string) => `MAINSTAGE.${ev}.${pass}.${hash(ev + pass + 'mainstage-demo-key')}`
export const code = (ev: string, pass: string) => hash(ev + pass).slice(-6)

/** A date inside a sentence: "today", but still "21 Dec". */
export const low = (iso: string) => { const s = short(iso); return /\d/.test(s) ? s : s.toLowerCase() }
