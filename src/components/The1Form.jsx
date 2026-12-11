import { useState } from 'react'
import DatePicker from './DatePicker.jsx'
import { newId } from '../lib/storage.js'
import { nowTime, num, thDate, todayStr } from '../lib/format.js'

/** The1 Exclusive customers adding parking hours: just a count per entry. */
export default function The1Form({ the1, onSave, onDelete }) {
  const [date, setDate] = useState(todayStr())
  const [count, setCount] = useState('')
  const [error, setError] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const n = parseInt(count, 10)
    if (!(n > 0)) return setError(true)
    onSave({ id: newId(), date, time: nowTime(), count: n, createdAt: new Date().toISOString() })
    setCount('')
    setError(false)
  }

  const list = the1.filter((t) => t.date === date).sort((a, b) => b.time.localeCompare(a.time))
  const total = list.reduce((s, t) => s + (Number(t.count) || 0), 0)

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
            จำนวนลูกค้า (ราย)
            <input
              type="text"
              inputMode="numeric"
              value={count}
              autoFocus
              onChange={(e) => setCount(e.target.value.replace(/\D/g, ''))}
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
        {error && <p className="error">กรุณาใส่จำนวนลูกค้า</p>}
      </form>

      <div className="card">
        <div className="row between wrap">
          <h2>ยอดวันที่ {thDate(date)}</h2>
          <div className="total-pill">รวม {num(total)} ราย</div>
        </div>
        {list.length === 0 ? (
          <p className="muted">ยังไม่มีรายการ</p>
        ) : (
          <table className="list">
            <thead>
              <tr>
                <th>เวลาที่บันทึก</th>
                <th className="num">จำนวน (ราย)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td>{t.time} น.</td>
                  <td className="num">{num(t.count)}</td>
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
