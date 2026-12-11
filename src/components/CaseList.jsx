import { useState } from 'react'
import CaseForm from './CaseForm.jsx'
import DatePicker from './DatePicker.jsx'
import { baht, thDate, todayStr } from '../lib/format.js'

export default function CaseList({ cases, shops, staffList, onAddStaff, onUpdate, onDelete }) {
  const [date, setDate] = useState(todayStr())
  const [editing, setEditing] = useState(null)
  const list = cases.filter((c) => !date || c.date === date).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))

  if (editing) {
    return (
      <CaseForm
        shops={shops}
        staffList={staffList}
        onAddStaff={onAddStaff}
        initial={editing}
        onCancel={() => setEditing(null)}
        onSave={(c) => {
          onUpdate(c)
          setEditing(null)
        }}
      />
    )
  }

  return (
    <div className="card">
      <div className="row between">
        <h2>รายการเคส</h2>
        <label className="inline">
          วันที่ <DatePicker value={date} onChange={setDate} label="วันที่" allowEmpty />
        </label>
      </div>
      {list.length === 0 ? (
        <p className="muted">ยังไม่มีเคส{date ? `ในวันที่ ${thDate(date)}` : ''}</p>
      ) : (
        <div className="table-wrap">
          <table className="list">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>เวลา</th>
                <th>ทะเบียน</th>
                <th>ร้านค้า</th>
                <th className="num">ใบเสร็จ</th>
                <th className="num">ยอดรวม</th>
                <th className="num">เงินสด</th>
                <th>The1 Excl.</th>
                <th>ผู้บันทึก</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td>{thDate(c.date)}</td>
                  <td>{c.time}</td>
                  <td>{c.plate}</td>
                  <td className="shops">{[...new Set(c.receipts.map((r) => r.shop))].join(', ')}</td>
                  <td className="num">{c.receipts.length}</td>
                  <td className="num">{baht(c.receipts.reduce((s, r) => s + r.amount, 0))}</td>
                  <td className="num" title={c.cashReason === 'อื่นๆ' ? c.cashReasonNote : c.cashReason}>
                    {c.cashAmount ? baht(c.cashAmount) : '-'}
                  </td>
                  <td>{c.the1?.enabled ? `+${c.the1.hours} ชม.` : ''}</td>
                  <td>{c.staff}</td>
                  <td className="nowrap">
                    <button className="link" onClick={() => setEditing(c)}>
                      แก้ไข
                    </button>
                    <button
                      className="link danger"
                      onClick={() => {
                        if (confirm('ลบเคสนี้?')) onDelete(c.id)
                      }}
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
