export const pad = (n) => String(n).padStart(2, '0')
export const todayStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const nowTime = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
export const monthStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const TH_MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']

/** "2026-12-11" -> "11 ธ.ค. 2569" */
export function thDate(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${TH_MONTHS[m - 1]} ${y + 543}`
}
/** "2026-12" -> "ธันวาคม 2569" */
export function thMonth(ym) {
  const [y, m] = ym.split('-').map(Number)
  return `${TH_MONTHS_FULL[m - 1]} ${y + 543}`
}

const nf = new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const nf0 = new Intl.NumberFormat('th-TH')
export const baht = (n) => nf.format(n || 0)
export const num = (n) => nf0.format(n || 0)

/** keep only digits and one decimal point (commas typed by users are dropped) */
export const numText = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')
