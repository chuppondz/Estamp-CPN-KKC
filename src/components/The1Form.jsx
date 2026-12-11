import { useState } from 'react'
import DatePicker from './DatePicker.jsx'
import { newId } from '../lib/storage.js'
import { baht, nowTime, numText, thDate, todayStr } from '../lib/format.js'

/** The1 Exclusive customers adding parking hours: just an amount (baht) per entry. */
export default function The1Form({ the1, onSave, onDelete }) {
  const [date, setDate] = useState(todayStr())
  const [amount, setAmount] = useState('')
  const [error, setError] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const n = Number(amount)
    if (!(n > 0)) return setError(true)
    onSave({ id: newId(), date, time: nowTime(), amount: n, createdAt: new Date().toISOString() })
    setAmount('')
    setError(false)
  }

  const list = the1.filter((t) => t.date === date).sort((a, b) => b.time.localeCompare(a.time))
  const total = list.reduce((s, t) => s + (Number(t.amount) || 0), 0)

  return (
    <div className="stack">
      <form className="card form" onSubmit={submit}>
        <h2>ลูกค้า The1 Exclusive มาเพิ่มชั่วโมงจอดรถ</h2>
        <div className="grid3">
          <label>
            วันที่
            <DatePicker value={date} onChange={setDate} label="วันที่" />
          </label>
          <label>
            จำนวนเงิน (บาท)
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              autoFocus
              onChange={(e) => setAmount(numText(e.target.value))}
              placeholder="0"
              className={'num big' + (error ? ' invalid' : '')}
            />
          </label>
          <div className="align-end">
            <button type="submit" className="primary block">
              บันทึก
            </button>
          </div>
        </div>
        {error && <p className="error">กรุณาใส่จำนวนเงิน</p>}
      </form>

      <div className="card">
        <div className="row between wrap">
          <h2>ยอดวันที่ {thDate(date)}</h2>
          <div className="total-pill">รวม {baht(total)} บาท · {list.length} รายการ</div>
        </div>
        {list.length === 0 ? (
          <p className="muted">ยังไม่มีรายการ</p>
        ) : (
          <table className="list">
            <thead>
              <tr>
                <th>เวลาที่บันทึก</th>
                <th className="num">จำนวนเงิน (บาท)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td>{t.time} น.</td>
                  <td className="num">{baht(t.amount)}</td>
                  <td className="num">
                    <button className="link danger" onClick={() => confirm('ลบรายการนี้?') && onDelete(t.id)}>
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
