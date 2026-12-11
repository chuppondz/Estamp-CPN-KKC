import { DEFAULT_SHOPS } from './shops.js'

const CASES_KEY = 'estamp.cases.v1'
const SHOPS_KEY = 'estamp.shops.v1'
const STAFF_KEY = 'estamp.staff.v1'
const CASH_KEY = 'estamp.cash.v1'
const THE1_KEY = 'estamp.the1.v1'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const loadCases = () => read(CASES_KEY, [])
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable (private mode / sandbox) — keep data in memory only
  }
}

export const saveCases = (cases) => write(CASES_KEY, cases)
export const loadShops = () => read(SHOPS_KEY, DEFAULT_SHOPS)
export const saveShops = (shops) => write(SHOPS_KEY, shops)
export const loadCash = () => read(CASH_KEY, [])
export const saveCash = (cash) => write(CASH_KEY, cash)
export const loadThe1 = () => read(THE1_KEY, [])
export const saveThe1 = (the1) => write(THE1_KEY, the1)
export const loadStaff = () => read(STAFF_KEY, [])
export const saveStaff = (staff) => write(STAFF_KEY, staff)

export const newId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))
