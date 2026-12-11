import { summarize, dailyBreakdown } from './summary.js'
import { thDate, thMonth } from './format.js'
import { downloadXlsx } from './xlsx.js'

/** Export the selected period (day or month) as an Excel workbook. */
/** period = { from, to }; mode decides title and whether a per-day sheet is added */
export function exportReport(cases, cash, mode, period) {
  const s = summarize(cases, cash)
  const { from, to } = period
  const title =
    mode === 'day'
      ? `สรุป E-stamp ประจำวันที่ ${thDate(from)}`
      : mode === 'month'
        ? `สรุป E-stamp ประจำเดือน ${thMonth(from.slice(0, 7))}`
        : `สรุป E-stamp วันที่ ${thDate(from)} ถึง ${thDate(to)}`

  const summaryRows = [
    [title],
    [],
    ['หัวข้อ', 'ค่า'],
    ['จำนวนเคส E-stamp', s.caseCount],
    ['จำนวนใบเสร็จ', s.receiptCount],
    ['ยอดใช้จ่ายรวมทุกใบเสร็จ (บาท)', s.totalSpend],
    ['จำนวนรายการชำระค่าจอดด้วยเงินสด', s.cashCount],
    ['ยอดค่าจอดชำระเงินสดรวม (บาท)', s.cashTotal],
    ['จำนวนลูกค้า The1 Exclusive เพิ่มชั่วโมงจอด', s.the1Count],
    ['ชั่วโมงจอดที่เพิ่มให้ The1 Exclusive รวม', s.the1Hours],
    [],
    ['Top 5 ร้านค้า', 'จำนวนใบเสร็จ', 'ยอดเงิน (บาท)'],
    ...s.top5.map((t, i) => [`${i + 1}. ${t.shop}`, t.receipts, t.amount]),
    [],
    ['เหตุผลชำระค่าจอดด้วยเงินสด', 'จำนวนรายการ', 'ยอดเงิน (บาท)'],
    ...s.reasons.map((r) => [r.reason, r.count, r.amount]),
  ]
  const headerRows = [0, 2, 11, 13 + s.top5.length]

  const sheets = [{ name: 'สรุป', rows: summaryRows, widths: [42, 16, 16], headerRows }]

  if (from !== to) {
    const daily = dailyBreakdown(cases, cash, period)
    sheets.push({
      name: 'รายวัน',
      widths: [16, 12, 14, 18, 14, 18, 16, 16],
      rows: [
        ['วันที่', 'จำนวนเคส', 'จำนวนใบเสร็จ', 'ยอดใช้จ่ายรวม', 'รายการเงินสด', 'ค่าจอดเงินสดรวม', 'The1 Exclusive', 'ชั่วโมงที่เพิ่ม'],
        ...daily.map((d) => [thDate(d.date), d.caseCount, d.receiptCount, d.totalSpend, d.cashCount, d.cashTotal, d.the1Count, d.the1Hours]),
        ['รวม', s.caseCount, s.receiptCount, s.totalSpend, s.cashCount, s.cashTotal, s.the1Count, s.the1Hours],
      ],
      headerRows: [0, daily.length + 1],
    })
  }

  sheets.push({
    name: 'ร้านค้าทั้งหมด',
    widths: [8, 32, 14, 16],
    rows: [['อันดับ', 'ร้านค้า', 'จำนวนใบเสร็จ', 'ยอดเงิน (บาท)'], ...s.shops.map((t, i) => [i + 1, t.shop, t.receipts, t.amount])],
  })

  const sorted = [...cases].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  sheets.push({
    name: 'รายการเคส',
    widths: [14, 8, 14, 12, 14, 14, 28, 12, 16, 20, 10, 24, 16],
    rows: [
      ['วันที่', 'เวลา', 'ทะเบียนรถ', 'จำนวนใบเสร็จ', 'ยอดรวมใบเสร็จ', 'The1 Exclusive', 'ร้านค้า', 'เลขสมาชิก The1', 'ชื่อลูกค้า The1', 'เบอร์โทร The1', 'ชม.ที่เพิ่ม', 'หมายเหตุ', 'ผู้บันทึก'],
      ...sorted.map((c) => [
        thDate(c.date),
        c.time,
        c.plate || '',
        c.receipts.length,
        c.receipts.reduce((t, r) => t + (Number(r.amount) || 0), 0),
        c.the1?.enabled ? 'ใช่' : '',
        [...new Set(c.receipts.map((r) => r.shop))].join(', '),
        c.the1?.enabled ? c.the1.memberId || '' : '',
        c.the1?.enabled ? c.the1.name || '' : '',
        c.the1?.enabled ? c.the1.phone || '' : '',
        c.the1?.enabled ? Number(c.the1.hours) || 0 : '',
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

  downloadXlsx(sheets, `Estamp_${name}.xlsx`)
}
