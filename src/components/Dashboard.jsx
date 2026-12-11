import { useMemo, useState } from 'react'
import { dailyBreakdown, filterCases, periodOf, summarize } from '../lib/summary.js'
import { baht, monthStr, num, thDate, thMonth, todayStr } from '../lib/format.js'
import { exportReport } from '../lib/report.js'
import DatePicker from './DatePicker.jsx'

function Kpi({ label, value, sub }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  )
}

export default function Dashboard({ cases, cash, the1 }) {
  const [mode, setMode] = useState('day')
  const [day, setDay] = useState(todayStr())
  const [month, setMonth] = useState(monthStr())
  const [range, setRange] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 6)
    return { from: todayStr(d), to: todayStr() }
  })
  const period = useMemo(() => periodOf(mode, mode === 'day' ? day : mode === 'month' ? month : range), [mode, day, month, range])

  const selected = useMemo(() => filterCases(cases, period), [cases, period])
  const selectedCash = useMemo(() => filterCases(cash, period), [cash, period])
  const selectedThe1 = useMemo(() => filterCases(the1, period), [the1, period])
  const s = useMemo(() => summarize(selected, selectedCash, selectedThe1), [selected, selectedCash, selectedThe1])
  const daily = useMemo(() => (mode !== 'day' ? dailyBreakdown(selected, selectedCash, selectedThe1, period).filter((d) => d.caseCount || d.cashCount || d.the1Count) : []), [selected, selectedCash, selectedThe1, mode, period])
  const title =
    mode === 'day' ? `สรุปวันที่ ${thDate(day)}` : mode === 'month' ? `สรุปเดือน ${thMonth(month)}` : `สรุป ${thDate(period.from)} – ${thDate(period.to)}`
  const maxTop = s.top10[0]?.receipts || 1

  return (
    <div className="stack">
      <div className="card row between wrap">
        <div className="seg">
          <button className={mode === 'day' ? 'on' : ''} onClick={() => setMode('day')}>
            รายวัน
          </button>
          <button className={mode === 'month' ? 'on' : ''} onClick={() => setMode('month')}>
            รายเดือน
          </button>
          <button className={mode === 'range' ? 'on' : ''} onClick={() => setMode('range')}>
            เลือกช่วงวันที่
          </button>
        </div>
        {mode === 'day' && <DatePicker value={day} onChange={setDay} label="วันที่" />}
        {mode === 'month' && <DatePicker type="month" value={month} onChange={setMonth} label="เดือน" />}
        {mode === 'range' && (
          <div className="row">
            <DatePicker value={range.from} label="ตั้งแต่วันที่" onChange={(from) => setRange({ ...range, from })} />
            <span>ถึง</span>
            <DatePicker value={range.to} label="ถึงวันที่" onChange={(to) => setRange({ ...range, to })} />
          </div>
        )}
        <h2 className="grow">{title}</h2>
        <button className="primary" onClick={() => exportReport(selected, selectedCash, selectedThe1, mode, period)}>
          ⬇ Export Excel
        </button>
      </div>

      <div className="kpis">
        <Kpi label="จำนวนเคส E-stamp" value={num(s.caseCount)} sub="เคส" />
        <Kpi label="จำนวนใบเสร็จ" value={num(s.receiptCount)} sub="ใบ" />
        <Kpi label="ยอดใช้จ่ายรวมทุกใบเสร็จ" value={baht(s.totalSpend)} sub="บาท" />
        <Kpi label="ชำระค่าจอดด้วยเงินสด" value={baht(s.cashTotal)} sub={`บาท · ${num(s.cashCount)} รายการ`} />
        <Kpi label="The1 Exclusive เพิ่มชั่วโมง" value={baht(s.the1Total)} sub={`บาท · ${num(s.the1Count)} รายการ`} />
      </div>

      <div className="grid2">
        <div className="card">
          <h3>Top 10 ร้านค้าที่ลูกค้านำใบเสร็จมา E-stamp</h3>
          {s.top10.length === 0 ? (
            <p className="muted">ไม่มีข้อมูล</p>
          ) : (
            <ol className="top5">
              {s.top10.map((t) => (
                <li key={t.shop}>
                  <div className="row between">
                    <strong>{t.shop}</strong>
                    <span>
                      {num(t.receipts)} ใบ · {baht(t.amount)} บาท · เฉลี่ย {baht(t.avg)}/ใบ
                    </span>
                  </div>
                  <div className="bar">
                    <span style={{ width: `${(t.receipts / maxTop) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
          <p className="muted small">จัดอันดับตามจำนวนใบเสร็จ (ถ้าเท่ากันดูยอดเงิน)</p>
        </div>

        <div className="card">
          <h3>เหตุผลที่ชำระค่าจอดด้วยเงินสด</h3>
          {s.reasons.length === 0 ? (
            <p className="muted">ไม่มีเคสชำระเงินสด</p>
          ) : (
            <table className="list">
              <thead>
                <tr>
                  <th>เหตุผล</th>
                  <th className="num">รายการ</th>
                  <th className="num">บาท</th>
                </tr>
              </thead>
              <tbody>
                {s.reasons.map((r) => (
                  <tr key={r.reason}>
                    <td>{r.reason}</td>
                    <td className="num">{num(r.count)}</td>
                    <td className="num">{baht(r.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {mode !== 'day' && (
        <div className="card">
          <h3>สรุปแยกรายวัน</h3>
          {daily.length === 0 ? (
            <p className="muted">ไม่มีข้อมูล</p>
          ) : (
            <div className="table-wrap">
              <table className="list">
                <thead>
                  <tr>
                    <th>วันที่</th>
                    <th className="num">เคส</th>
                    <th className="num">ใบเสร็จ</th>
                    <th className="num">ยอดใช้จ่ายรวม</th>
                    <th className="num">เงินสด (รายการ)</th>
                    <th className="num">ค่าจอดเงินสด</th>
                    <th className="num">The1 Excl. (บาท)</th>
                    <th>Top ร้าน</th>
                  </tr>
                </thead>
                <tbody>
                  {daily.map((d) => (
                    <tr key={d.date}>
                      <td>{thDate(d.date)}</td>
                      <td className="num">{num(d.caseCount)}</td>
                      <td className="num">{num(d.receiptCount)}</td>
                      <td className="num">{baht(d.totalSpend)}</td>
                      <td className="num">{num(d.cashCount)}</td>
                      <td className="num">{baht(d.cashTotal)}</td>
                      <td className="num">{baht(d.the1Total)}</td>
                      <td>{d.top5[0]?.shop}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
