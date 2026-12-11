import { CASH_REASONS } from './constants.js'
import { newId } from './storage.js'
import { pad } from './format.js'

/** Generate sample cases for the current month (for the mock-up / demo). */
export function makeDemoCases(shops, days = 30) {
  return makeDemo(shops, days).cases
}

/** sample E-stamp cases + cash parking payments */
export function makeDemo(shops, days = 30) {
  const popular = shops.slice(0, 40)
  const rnd = (n) => Math.floor(Math.random() * n)
  const pick = (arr) => arr[rnd(arr.length)]
  const now = new Date()
  const cases = []
  const cash = []
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    for (let k = 0, nc = rnd(5); k < nc; k++) {
      const reason = pick(CASH_REASONS)
      cash.push({
        id: newId(),
        date,
        time: `${pad(10 + rnd(11))}:${pad(rnd(60))}`,
        plate: `${pick(['กข', 'ขก', 'นม', '1กก', '2ขข'])} ${1000 + rnd(9000)}`,
        amount: 20 * (1 + rnd(5)),
        reason,
        reasonNote: reason === 'อื่นๆ' ? 'ลูกค้าไม่สะดวกรอ' : '',
        staff: '',
        createdAt: new Date().toISOString(),
        demo: true,
      })
    }
    const n = 8 + rnd(18)
    for (let k = 0; k < n; k++) {
      const receipts = Array.from({ length: 1 + rnd(3) }, () => ({
        id: newId(),
        shop: Math.random() < 0.5 ? pick(popular.slice(0, 8)) : pick(popular),
        amount: Math.round((100 + Math.random() * 3000) * 100) / 100,
      }))
      const the1 = Math.random() < 0.1
      cases.push({
        id: newId(),
        date,
        time: `${pad(10 + rnd(11))}:${pad(rnd(60))}`,
        plate: `${pick(['กข', 'ขก', 'นม', '1กก', '2ขข'])} ${1000 + rnd(9000)}`,
        receipts,
        the1: the1
          ? { enabled: true, memberId: String(10000000 + rnd(89999999)), name: 'ลูกค้าตัวอย่าง', phone: '', hours: 1 + rnd(3) }
          : { enabled: false },
        note: '',
        staff: '',
        createdAt: new Date().toISOString(),
        demo: true,
      })
    }
  }
  return { cases, cash }
}
