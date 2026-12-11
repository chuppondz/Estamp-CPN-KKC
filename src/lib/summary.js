const sum = (arr, f) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0)

/** filter cases by mode ('day' | 'month') and key ('YYYY-MM-DD' | 'YYYY-MM') */
export function filterCases(cases, mode, key) {
  return cases.filter((c) => (mode === 'day' ? c.date === key : c.date.startsWith(key)))
}

export function summarize(cases) {
  const receipts = cases.flatMap((c) => c.receipts.map((r) => ({ ...r, caseId: c.id, date: c.date })))
  const cashCases = cases.filter((c) => Number(c.cashAmount) > 0)
  const the1Cases = cases.filter((c) => c.the1?.enabled)

  const byShop = new Map()
  for (const r of receipts) {
    const s = byShop.get(r.shop) || { shop: r.shop, receipts: 0, amount: 0, cases: new Set() }
    s.receipts += 1
    s.amount += Number(r.amount) || 0
    s.cases.add(r.caseId)
    byShop.set(r.shop, s)
  }
  const shops = [...byShop.values()]
    .map((s) => ({ ...s, cases: s.cases.size }))
    .sort((a, b) => b.receipts - a.receipts || b.amount - a.amount)

  const byReason = new Map()
  for (const c of cashCases) {
    const k = c.cashReason || '(ไม่ระบุ)'
    const r = byReason.get(k) || { reason: k, count: 0, amount: 0 }
    r.count += 1
    r.amount += Number(c.cashAmount) || 0
    byReason.set(k, r)
  }

  return {
    caseCount: cases.length,
    receiptCount: receipts.length,
    totalSpend: sum(receipts, (r) => r.amount),
    cashCount: cashCases.length,
    cashTotal: sum(cashCases, (c) => c.cashAmount),
    the1Count: the1Cases.length,
    the1Hours: sum(the1Cases, (c) => c.the1.hours),
    shops,
    top5: shops.slice(0, 5),
    reasons: [...byReason.values()].sort((a, b) => b.count - a.count),
  }
}

/** per-day breakdown inside a month */
export function dailyBreakdown(cases, ym) {
  const [y, m] = ym.split('-').map(Number)
  const days = new Date(y, m, 0).getDate()
  const rows = []
  for (let d = 1; d <= days; d++) {
    const key = `${ym}-${String(d).padStart(2, '0')}`
    const s = summarize(cases.filter((c) => c.date === key))
    rows.push({ date: key, ...s })
  }
  return rows
}
