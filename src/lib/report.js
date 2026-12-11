import { summarize, dailyBreakdown } from './summary.js'
import { thDate, thMonth } from './format.js'
import { downloadXlsx, S } from './xlsx.js'

/** Build the workbook for a period: cases, cash payments, The1 entries. period = { from, to }. */
export function buildReport(cases, cash, the1, mode, period) {
  const s = summarize(cases, cash, the1)
  const { from, to } = period
  const title =
    mode === 'day'
      ? `รายงาน E-stamp Central Khonkaen Campus ประจำวันที่ ${thDate(from)}`
      : mode === 'month'
        ? `รายงาน E-stamp Central Khonkaen Campus ประจำเดือน ${thMonth(from.slice(0, 7))}`
        : `รายงาน E-stamp Central Khonkaen Campus วันที่ ${thDate(from)} ถึง ${thDate(to)}`

  const top10 = s.shops.slice(0, 10)
  const pct = (a, b) => ({ v: b ? a / b : 0, s: S.pct })
  const money = (v) => ({ v, s: S.money })
  const top10Receipts = top10.reduce((t, x) => t + x.receipts, 0)
  const top10Amount = top10.reduce((t, x) => t + x.amount, 0)

  const rows = []
  const headerRows = []
  const header = (...cells) => {
    headerRows.push(rows.length)
    rows.push(cells)
  }
  rows.push([{ v: title, s: S.title }])
  rows.push([`ข้อมูลวันที่ ${thDate(from)} – ${thDate(to)}`])
  rows.push([])

  header('Top 10 ร้านค้าที่ลูกค้านำใบเสร็จมา E-stamp มากที่สุด', '', '', '', '', '', '')
  header('ร้านค้า (เรียงตามจำนวนใบเสร็จ)', 'จำนวนใบเสร็จ', '% ของใบเสร็จทั้งหมด', 'ยอดเงินรวม (บาท)', '% ของยอดรวม', 'เฉลี่ยต่อใบเสร็จ (บาท)', 'จำนวนเคส')
  top10.forEach((t, i) =>
    rows.push([`${i + 1}. ${t.shop}`, t.receipts, pct(t.receipts, s.receiptCount), money(t.amount), pct(t.amount, s.totalSpend), money(t.avg), t.cases]),
  )
  if (top10.length === 0) rows.push(['ไม่มีข้อมูล'])
  rows.push([
    { v: 'รวม Top 10', s: 1 },
    { v: top10Receipts, s: S.boldInt },
    { v: s.receiptCount ? top10Receipts / s.receiptCount : 0, s: S.pct },
    { v: top10Amount, s: S.boldMoney },
    { v: s.totalSpend ? top10Amount / s.totalSpend : 0, s: S.pct },
    { v: top10Receipts ? top10Amount / top10Receipts : 0, s: S.boldMoney },
  ])
  rows.push([])

  header('ภาพรวม', 'ค่า')
  rows.push(['จำนวนเคส E-stamp', s.caseCount])
  rows.push(['จำนวนใบเสร็จ', s.receiptCount])
  rows.push(['ยอดใช้จ่ายรวมทุกใบเสร็จ (บาท)', money(s.totalSpend)])
  rows.push(['ยอดเฉลี่ยต่อใบเสร็จ (บาท)', money(s.receiptCount ? s.totalSpend / s.receiptCount : 0)])
  rows.push(['ยอดเฉลี่ยต่อเคส (บาท)', money(s.caseCount ? s.totalSpend / s.caseCount : 0)])
  rows.push(['ใบเสร็จเฉลี่ยต่อเคส (ใบ)', money(s.caseCount ? s.receiptCount / s.caseCount : 0)])
  rows.push(['จำนวนร้านค้าที่มีใบเสร็จ', s.shops.length])
  rows.push(['จำนวนรายการชำระค่าจอดด้วยเงินสด', s.cashCount])
  rows.push(['ยอดค่าจอดชำระเงินสดรวม (บาท)', money(s.cashTotal)])
  rows.push(['จำนวนรายการ The1 Exclusive เพิ่มชั่วโมงจอด', s.the1Count])
  rows.push(['ยอดเงิน The1 Exclusive เพิ่มชั่วโมงจอดรวม (บาท)', money(s.the1Total)])
  rows.push([])

  header('เหตุผลชำระค่าจอดด้วยเงินสด', 'จำนวนรายการ', 'ยอดเงิน (บาท)')
  s.reasons.forEach((r) => rows.push([r.reason, r.count, money(r.amount)]))
  if (s.reasons.length === 0) rows.push(['ไม่มีข้อมูล'])

  const sheets = [{ name: 'สรุป', rows, widths: [46, 14, 18, 18, 14, 20, 12], headerRows }]

  if (from !== to) {
    const daily = dailyBreakdown(cases, cash, the1, period)
    sheets.push({
      name: 'รายวัน',
      widths: [16, 12, 14, 18, 14, 18, 16, 16],
      rows: [
        ['วันที่', 'จำนวนเคส', 'จำนวนใบเสร็จ', 'ยอดใช้จ่ายรวม', 'รายการเงินสด', 'ค่าจอดเงินสดรวม', 'The1 Exclusive (บาท)'],
        ...daily.map((d) => [thDate(d.date), d.caseCount, d.receiptCount, d.totalSpend, d.cashCount, d.cashTotal, d.the1Total]),
        ['รวม', s.caseCount, s.receiptCount, s.totalSpend, s.cashCount, s.cashTotal, s.the1Total],
      ],
      headerRows: [0, daily.length + 1],
    })
  }

  sheets.push({
    name: 'ร้านค้าทั้งหมด',
    widths: [8, 32, 14, 18, 18, 14, 20, 12],
    rows: [
      ['อันดับ', 'ร้านค้า', 'จำนวนใบเสร็จ', '% ของใบเสร็จทั้งหมด', 'ยอดเงินรวม (บาท)', '% ของยอดรวม', 'เฉลี่ยต่อใบเสร็จ (บาท)', 'จำนวนเคส'],
      ...s.shops.map((t, i) => [i + 1, t.shop, t.receipts, pct(t.receipts, s.receiptCount), money(t.amount), pct(t.amount, s.totalSpend), money(t.avg), t.cases]),
    ],
  })

  const sorted = [...cases].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  sheets.push({
    name: 'รายการเคส',
    widths: [14, 8, 14, 12, 14, 32, 24, 16],
    rows: [
      ['วันที่', 'เวลา', 'ทะเบียนรถ', 'จำนวนใบเสร็จ', 'ยอดรวมใบเสร็จ', 'ร้านค้า', 'หมายเหตุ', 'ผู้บันทึก'],
      ...sorted.map((c) => [
        thDate(c.date),
        c.time,
        c.plate || '',
        c.receipts.length,
        c.receipts.reduce((t, r) => t + (Number(r.amount) || 0), 0),
        [...new Set(c.receipts.map((r) => r.shop))].join(', '),
        c.note || '',
        c.staff || '',
      ]),
    ],
  })

  sheets.push({
    name: 'รายการใบเสร็จ',
    widths: [14, 8, 14, 32, 16],
    rows: [
      ['วันที่', 'เวลา', 'ทะเบียนรถ', 'ร้านค้า', 'ยอดเงิน (บาท)'],
      ...sorted.flatMap((c) => c.receipts.map((r) => [thDate(c.date), c.time, c.plate || '', r.shop, Number(r.amount) || 0])),
    ],
  })

  const byHour = new Map()
  for (const c of cases) {
    const h = (c.time || '').slice(0, 2)
    if (!h) continue
    const x = byHour.get(h) || { cases: 0, receipts: 0, amount: 0 }
    x.cases += 1
    x.receipts += c.receipts.length
    x.amount += c.receipts.reduce((t, r) => t + (Number(r.amount) || 0), 0)
    byHour.set(h, x)
  }
  const hours = [...byHour.keys()].sort()
  sheets.push({
    name: 'รายชั่วโมง',
    widths: [16, 12, 14, 18],
    rows: [
      ['ช่วงเวลา', 'จำนวนเคส', 'จำนวนใบเสร็จ', 'ยอดใช้จ่ายรวม (บาท)'],
      ...hours.map((h) => [`${h}:00–${h}:59`, byHour.get(h).cases, byHour.get(h).receipts, money(byHour.get(h).amount)]),
    ],
  })

  const name = mode === 'day' ? `Daily_${from}` : mode === 'month' ? `Monthly_${from.slice(0, 7)}` : `${from}_to_${to}`
  const sortedCash = [...cash].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  sheets.push({
    name: 'ค่าจอดเงินสด',
    widths: [14, 8, 14, 14, 40, 16],
    rows: [
      ['วันที่', 'เวลา', 'ทะเบียนรถ', 'จำนวนเงิน (บาท)', 'เหตุผล', 'ผู้บันทึก'],
      ...sortedCash.map((c) => [thDate(c.date), c.time, c.plate || '', Number(c.amount) || 0, c.reason === 'อื่นๆ' ? `อื่นๆ: ${c.reasonNote || ''}` : c.reason, c.staff || '']),
      ['รวม', '', '', s.cashTotal, '', ''],
    ],
    headerRows: [0, sortedCash.length + 1],
  })

  const t1 = [...the1].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  sheets.push({
    name: 'The1 Exclusive',
    widths: [14, 8, 14],
    rows: [['วันที่', 'เวลา', 'จำนวนเงิน (บาท)'], ...t1.map((t) => [thDate(t.date), t.time, Number(t.amount) || 0]), ['รวม', '', s.the1Total]],
    headerRows: [0, t1.length + 1],
  })

  return { sheets, filename: `Estamp_${name}.xlsx` }
}

export function exportReport(cases, cash, the1, mode, period) {
  const { sheets, filename } = buildReport(cases, cash, the1, mode, period)
  downloadXlsx(sheets, filename)
}
