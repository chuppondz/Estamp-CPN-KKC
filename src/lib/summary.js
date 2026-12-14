const sum = (arr, f) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0)

/** period for a mode: day 'YYYY-MM-DD', month 'YYYY-MM', range {from,to} -> { from, to } (inclusive ISO dates) */
export function periodOf(mode, value) {
  if (mode === 'day') return { from: value, to: value }
  if (mode === 'month') {
    const [y, m] = value.split('-').map(Number)
    return { from: `${value}-01`, to: `${value}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}` }
  }
  return value.from <= value.to ? value : { from: value.to, to: value.from }
}

/** works for any records with a `date` field (cases, cash payments) */
export function filterCases(records, { from, to }) {
  return records.filter((c) => c.date >= from && c.date <= to)
}

/** cases: E-stamp cases; cash: cash parking payments (separate records) */
export function summarize(cases, cash = [], the1 = []) {
  const receipts = cases.flatMap((c) => c.receipts.map((r) => ({ ...r, caseId: c.id, date: c.date })))

  const byShop = new Map()
  for (const r of receipts) {
    const s = byShop.get(r.shop) || { shop: r.shop, receipts: 0, amount: 0, cases: new Set() }
    s.receipts += 1
    s.amount += Number(r.amount) || 0
    s.cases.add(r.caseId)
    byShop.set(r.shop, s)
  }
  const shops = [...byShop.values()]
    .map((s) => ({ ...s, cases: s.cases.size, avg: s.receipts ? s.amount / s.receipts : 0 }))
    .sort((a, b) => b.receipts - a.receipts || b.amount - a.amount)

  const byReason = new Map()
  for (const c of cash) {
    // Keep each user-specified 'อื่นๆ' detail distinct in the dashboard summary.
    // Older records without a note continue to display simply as 'อื่นๆ'.
    const note = c.reason === 'อื่นๆ' ? (c.reasonNote || '').trim() : ''
    const label = c.reason === 'อื่นๆ' && note ? `อื่นๆ: ${note}` : (c.reason || '(ไม่ระบุ)')
    const key = c.reason === 'อื่นๆ' ? `อื่นๆ::${note}` : label
    const r = byReason.get(key) || { reason: label, count: 0, amount: 0 }
    r.count += 1
    r.amount += Number(c.amount) || 0
    byReason.set(key, r)
  }

  return {
    caseCount: cases.length,
    receiptCount: receipts.length,
    totalSpend: sum(receipts, (r) => r.amount),
    cashCount: cash.length,
    cashTotal: sum(cash, (c) => c.amount),
    the1Count: the1.length,
    the1Total: sum(the1, (t) => t.amount),
    shops,
    top5: shops.slice(0, 5),
    top10: shops.slice(0, 10),
    reasons: [...byReason.values()].sort((a, b) => b.count - a.count),
  }
}

const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** per-day breakdown for every date in { from, to } */
export function dailyBreakdown(cases, cash, the1, { from, to }) {
  const rows = []
  const [y, m, d] = from.split('-').map(Number)
  for (let cur = new Date(y, m - 1, d); isoOf(cur) <= to; cur.setDate(cur.getDate() + 1)) {
    const key = isoOf(cur)
    rows.push({ date: key, ...summarize(cases.filter((c) => c.date === key), cash.filter((c) => c.date === key), the1.filter((t) => t.date === key)) })
  }
  return rows
}
