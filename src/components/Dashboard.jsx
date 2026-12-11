import { useMemo, useState } from 'react'
import { dailyBreakdown, filterCases, summarize } from '../lib/summary.js'
import { baht, monthStr, num, thDate, thMonth, todayStr } from '../lib/format.js'
import { exportReport } from '../lib/report.js'

function Kpi({ label, value, sub }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  )
}

export default function Dashboard({ cases }) {
  const [mode, setMode] = useState('day')
  const [day, setDay] = useState(todayStr())
  const [month, setMonth] = useState(monthStr())
  const key = mode === 'day' ? day : month

  const selected = useMemo(() => filterCases(cases, mode, key), [cases, mode, key])
  const s = useMemo(() => summarize(selected), [selected])
  const daily = useMemo(() => (mode === 'month' ? dailyBreakdown(selected, month).filter((d) => d.caseCount) : []), [selected, mode, month])
  const maxTop = s.top5[0]?.receipts || 1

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
        </div>
        {mode === 'day' ? (
          <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        ) : (
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        )}
        <h2 className="grow">{mode === 'day' ? `สรุปวันที่ ${thDate(day)}` : `สรุปเดือน ${thMonth(month)}`}</h2>
        <button className="primary" onClick={() => exportReport(selected, mode, key)}>
          ⬇ Export Excel
        </button>
      </div>

      <div className="kpis">
        <Kpi label="จำนวนเคส E-stamp" value={num(s.caseCount)} sub="เคส" />
        <Kpi label="จำนวนใบเสร็จ" value={num(s.receiptCount)} sub="ใบ" />
        <Kpi label="ยอดใช้จ่ายรวมทุกใบเสร็จ" value={baht(s.totalSpend)} sub="บาท" />
        <Kpi label="ชำระค่าจอดด้วยเงินสด" value={baht(s.cashTotal)} sub={`บาท · ${num(s.cashCount)} เคส`} />
        <Kpi label="The1 Exclusive เพิ่มชั่วโมง" value={num(s.the1Count)} sub={`ราย · รวม ${num(s.the1Hours)} ชม.`} />
      </div>

      <div className="grid2">
        <div className="card">
          <h3>Top 5 ร้านค้าที่ลูกค้านำใบเสร็จมา E-stamp</h3>
          {s.top5.length === 0 ? (
            <p className="muted">ไม่มีข้อมูล</p>
          ) : (
            <ol className="top5">
              {s.top5.map((t) => (
                <li key={t.shop}>
                  <div className="row between">
                    <strong>{t.shop}</strong>
                    <span>
                      {num(t.receipts)} ใบ · {baht(t.amount)} บาท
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
                  <th className="num">เคส</th>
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

      {mode === 'month' && (
        <div className="card">
          <h3>สรุปรายวันในเดือน</h3>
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
                    <th className="num">เงินสด (เคส)</th>
                    <th className="num">ค่าจอดเงินสด</th>
                    <th className="num">The1 Excl.</th>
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
                      <td className="num">{num(d.the1Count)}</td>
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
