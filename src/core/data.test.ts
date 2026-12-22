import assert from 'node:assert/strict'
import { build, TODAY } from './gen.ts'
import { money, entered, by, vendorNet, taken, fee } from './rules.ts'
const w = build(), w2 = build()
assert.ok(JSON.stringify(w) === JSON.stringify(w2), 'same world every time')
const uniq = (k: string, xs: { id: string }[]) => assert.equal(new Set(xs.map(x => x.id)).size, xs.length, k + ' ids')
for (const [k, v] of Object.entries(w)) if (Array.isArray(v) && v[0]?.id) uniq(k, v as { id: string }[])
const has = (xs: { id: string }[], id: string, m: string) => assert.ok(xs.some(x => x.id === id), m + ' ' + id)
for (const c of w.clubs) has(w.colleges, c.college, 'club college')
for (const e of w.events) {
  has(w.clubs, e.club, 'event club'); assert.equal(e.college, by(w.clubs, e.club).college); assert.ok(e.title, 'title')
  assert.ok(e.passes <= e.cap && e.passIn <= e.passes && entered(e) <= e.cap && e.intIn <= Math.min(e.passIn + e.walkins, e.interest), 'numbers ' + e.id)
  for (const k in e.split) assert.equal(e.split[k].reduce((a, x) => a + x[1], 0), e.interest, 'split ' + e.id + k)
  assert.equal(new Set(e.split.College.map(x => x[0])).size, e.split.College.length, 'college split names ' + e.id)
  assert.ok(e.status !== 'closed' || e.iso < TODAY); assert.ok(e.status !== 'live' || e.iso === TODAY); assert.ok(!['open', 'registration', 'draft'].includes(e.status) || e.iso > TODAY, e.id)
  if (e.hours.length) assert.equal(e.hours.reduce((a, b) => a + b, 0), entered(e))
  const m = money(w, e.id); assert.ok(m.rest >= 0, 'balance ' + e.id + ' ' + m.rest)
  for (const t of e.tiers) assert.ok(taken(w, e, t.id) <= t.slots, 'slots ' + e.id + t.id)
}
assert.equal(new Set(w.events.map(e => e.title)).size, w.events.length, 'titles unique')
for (const d of w.deals) { has(w.events, d.ev, 'deal'); has(w.sponsors, d.sponsor, 'deal'); assert.ok(!d.paid || d.paid <= TODAY, 'paid date ' + d.paid) }
for (const b of w.bookings) { has(w.events, b.ev, 'bk'); has(w.vendors, b.vendor, 'bk'); vendorNet(w, b) }
for (const r of w.rfqs) r.replies.forEach(x => has(w.vendors, x.vendor, 'rfq'))
for (const s of w.stalls) has(w.vendors, s.vendor, 'stall')
for (const d of w.disputes) has(d.kind === 'deal' ? w.deals : w.bookings, d.ref, 'dispute')
const s = by(w.events, 'sundowner'); assert.equal(entered(s), 110); assert.equal(by(w.events, 'encore').interest, 247); assert.equal(fee(100000, 100), 1000)
const mine = (id: string) => w.events.filter(e => e.club === by(w.events, 'encore').club).length
assert.equal(fee(100000, w.fees.ticket), 3750)
for (const e of w.events) { const m = money(w, e.id), sales = e.price && e.status !== 'cancelled' ? e.price * e.passes : 0; assert.equal(m.ticketFees, fee(sales, 375), 'ticket fee ' + e.id); assert.equal(m.rest, m.inn - m.out - m.clubFees - m.ticketFees) }
const vinyl = by(w2.events, 'vinyl'); assert.equal(money(w2, 'vinyl').ticketFees, 226); vinyl.status = 'cancelled'; assert.equal(money(w2, 'vinyl').ticketFees, 0, 'refunded tickets carry no fee')
console.log('Data is consistent.', Object.fromEntries(Object.entries(w).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, (v as unknown[]).length])), 'BassLine jobs', w.bookings.filter(b => b.vendor === 'v1').length, 'Volt deals', w.deals.filter(d => d.sponsor === 's1').length, 'MC events', mine(''), 'live', w.events.filter(e => e.status === 'live').length)
