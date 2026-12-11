// Data layer. Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set, otherwise browser localStorage (mock-up / offline demo).
import { supabase } from './supabase.js'
import * as local from './storage.js'
import { makeDemo } from './demo.js'

export const isRemote = !!supabase

// ---------- mapping between app objects and table rows ----------
const caseToRow = (c) => ({
  id: c.id,
  date: c.date,
  time: c.time,
  plate: c.plate || '',
  receipts: c.receipts.map(({ id, shop, amount }) => ({ id, shop, amount: Number(amount) })),
  note: c.note || '',
  staff: c.staff || '',
  created_at: c.createdAt,
  updated_at: c.updatedAt || c.createdAt,
})
const rowToCase = (r) => ({
  id: r.id,
  date: r.date,
  time: (r.time || '').slice(0, 5),
  plate: r.plate || '',
  receipts: (r.receipts || []).map((x) => ({ ...x, amount: Number(x.amount) })),
  note: r.note || '',
  staff: r.staff || '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})
const cashToRow = (c) => ({
  id: c.id,
  date: c.date,
  time: c.time,
  plate: c.plate || '',
  amount: Number(c.amount),
  reason: c.reason,
  reason_note: c.reasonNote || '',
  staff: c.staff || '',
  created_at: c.createdAt,
})
const rowToCash = (r) => ({
  id: r.id,
  date: r.date,
  time: (r.time || '').slice(0, 5),
  plate: r.plate || '',
  amount: Number(r.amount),
  reason: r.reason,
  reasonNote: r.reason_note || '',
  staff: r.staff || '',
  createdAt: r.created_at,
})
const the1ToRow = (t) => ({ id: t.id, date: t.date, time: t.time, amount: Number(t.amount), created_at: t.createdAt })
const rowToThe1 = (r) => ({ id: r.id, date: r.date, time: (r.time || '').slice(0, 5), amount: Number(r.amount), createdAt: r.created_at })

const byName = (a, b) => a.localeCompare(b, 'th')

// ---------- Supabase ----------
async function fetchAll(table, order = 'date') {
  const out = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select('*').order(order).range(from, from + 999)
    if (error) throw error
    out.push(...data)
    if (data.length < 1000) return out
  }
}
const check = ({ error }) => {
  if (error) throw error
}

const remote = {
  async loadAll() {
    const [cases, cash, the1, shops, staff] = await Promise.all([
      fetchAll('estamp_cases'),
      fetchAll('cash_payments'),
      fetchAll('the1_entries'),
      fetchAll('shops', 'name'),
      fetchAll('staff', 'name'),
    ])
    return {
      cases: cases.map(rowToCase),
      cash: cash.map(rowToCash),
      the1: the1.map(rowToThe1),
      shops: shops.map((r) => r.name).sort(byName),
      staff: staff.map((r) => r.name).sort(byName),
    }
  },
  saveCase: async (c) => check(await supabase.from('estamp_cases').upsert(caseToRow(c))),
  deleteCase: async (id) => check(await supabase.from('estamp_cases').delete().eq('id', id)),
  addCash: async (x) => check(await supabase.from('cash_payments').insert(cashToRow(x))),
  deleteCash: async (id) => check(await supabase.from('cash_payments').delete().eq('id', id)),
  addThe1: async (t) => check(await supabase.from('the1_entries').insert(the1ToRow(t))),
  deleteThe1: async (id) => check(await supabase.from('the1_entries').delete().eq('id', id)),
  /** table: 'shops' | 'staff'; applies the difference between two name lists */
  async setNames(table, prev, next) {
    const added = next.filter((n) => !prev.includes(n))
    const removed = prev.filter((n) => !next.includes(n))
    if (added.length) check(await supabase.from(table).upsert(added.map((name) => ({ name }))))
    if (removed.length) check(await supabase.from(table).delete().in('name', removed))
  },
}

// ---------- localStorage ----------
const localStore = {
  async loadAll() {
    let data = { cases: local.loadCases(), cash: local.loadCash(), the1: local.loadThe1() }
    // VITE_DEMO=1 build (mock-up): start with sample data when empty
    if (!data.cases.length && import.meta.env.VITE_DEMO) {
      data = makeDemo(local.loadShops())
      local.saveCases(data.cases)
      local.saveCash(data.cash)
      local.saveThe1(data.the1)
    }
    return { ...data, shops: local.loadShops(), staff: local.loadStaff() }
  },
  saveCase: async (c) => {
    const all = local.loadCases()
    const i = all.findIndex((x) => x.id === c.id)
    local.saveCases(i < 0 ? [...all, c] : all.map((x) => (x.id === c.id ? c : x)))
  },
  deleteCase: async (id) => local.saveCases(local.loadCases().filter((x) => x.id !== id)),
  addCash: async (x) => local.saveCash([...local.loadCash(), x]),
  deleteCash: async (id) => local.saveCash(local.loadCash().filter((x) => x.id !== id)),
  addThe1: async (t) => local.saveThe1([...local.loadThe1(), t]),
  deleteThe1: async (id) => local.saveThe1(local.loadThe1().filter((x) => x.id !== id)),
  setNames: async (table, prev, next) => (table === 'shops' ? local.saveShops(next) : local.saveStaff(next)),
  // demo helpers (local mode only)
  replaceAll: async ({ cases, cash, the1 }) => {
    local.saveCases(cases)
    local.saveCash(cash)
    local.saveThe1(the1)
  },
}

export const store = isRemote ? remote : localStore
