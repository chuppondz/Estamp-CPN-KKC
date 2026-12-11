import { useState } from 'react'
import DatePicker from './DatePicker.jsx'
import TimePicker from './TimePicker.jsx'
import ShopPicker from './ShopPicker.jsx'
import { CASH_REASONS } from '../lib/constants.js'
import { newId } from '../lib/storage.js'
import { baht, nowTime, numText, thDate, todayStr } from '../lib/format.js'

const empty = (staff = '') => ({ id: newId(), date: todayStr(), time: nowTime(), plate: '', amount: '', reason: '', reasonNote: '', staff })

/** Cash parking payment: its own record, separate from E-stamp cases. */
export default function CashForm({ cash, staffList, onAddStaff, onSave, onDelete }) {
  const [c, setC] = useState(() => empty())
  const [errors, setErrors] = useState({})
  const [formKey, setFormKey] = useState(0)
  const [listDate, setListDate] = useState(todayStr())
  const set = (patch) => setC((prev) => ({ ...prev, ...patch }))

  const submit = (ev) => {
    ev.preventDefault()
    const e = {}
    if (!(Number(c.amount) > 0)) e.amount = true
    if (!c.reason) e.reason = true
    if (c.reason === 'อื่นๆ' && !c.reasonNote.trim()) e.reasonNote = true
    setErrors(e)
    if (Object.keys(e).length) return
    onSave({
      ...c,
      amount: Number(c.amount),
      reasonNote: c.reason === 'อื่นๆ' ? c.reasonNote.trim() : '',
      createdAt: new Date().toISOString(),
    })
    setListDate(c.date)
    setC(empty(c.staff))
    setErrors({})
    setFormKey((k) => k + 1)
  }

  const list = cash.filter((x) => !listDate || x.date === listDate).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
  const total = list.reduce((s, x) => s + (Number(x.amount) || 0), 0)

  return (
    <div className="stack">
      <form className="card form" onSubmit={submit} key={formKey}>
        <h2>บันทึกการชำระค่าที่จอดรถด้วยเงินสด</h2>
        <div className="grid3">
          <label>
            วันที่
            <DatePicker value={c.date} onChange={(date) => set({ date })} label="วันที่" />
          </label>
          <label>
            เวลา
            <TimePicker value={c.time} onChange={(time) => set({ time })} label="เวลา" />
          </label>
          <label>
            <span>
              ทะเบียนรถ <span className="muted">(ไม่บังคับ)</span>
            </span>
            <input value={c.plate} onChange={(e) => set({ plate: e.target.value })} placeholder="เช่น กข 1234" />
          </label>
        </div>

        <div className="grid3 gap-top">
          <label>
            จำนวนเงินที่ชำระเงินสด (บาท)
            <input type="text" inputMode="decimal" value={c.amount} onChange={(e) => set({ amount: numText(e.target.value) })} placeholder="0" className={'num' + (errors.amount ? ' invalid' : '')} />
          </label>
        </div>

        <fieldset className={errors.reason ? 'invalid-box' : ''}>
          <legend>เหตุผลที่ชำระด้วยเงินสด</legend>
          <div className="choices">
            {CASH_REASONS.map((r) => (
              <label key={r} className={'choice' + (c.reason === r ? ' on' : '')}>
                <input type="radio" name="reason" checked={c.reason === r} onChange={() => set({ reason: r })} />
                {r}
              </label>
            ))}
          </div>
          {c.reason === 'อื่นๆ' && (
            <label className="gap-top">
              ระบุเหตุผล
              <input value={c.reasonNote} onChange={(e) => set({ reasonNote: e.target.value })} className={errors.reasonNote ? 'invalid' : ''} />
            </label>
          )}
        </fieldset>

        <div className="grid3">
          <label>
            ผู้บันทึก
            <ShopPicker
              shops={staffList}
              value={c.staff}
              label="ผู้บันทึก"
              placeholder="เลือกหรือพิมพ์ชื่อ..."
              emptyText="ยังไม่มีรายชื่อ พิมพ์ชื่อเพื่อเพิ่ม"
              onAdd={onAddStaff}
              onChange={(staff) => set({ staff })}
            />
          </label>
        </div>

        {Object.keys(errors).length > 0 && <p className="error">กรุณากรอกจำนวนเงินและเลือกเหตุผล</p>}
        <div className="actions">
          <button type="submit" className="primary">
            บันทึกรายการเงินสด
          </button>
        </div>
      </form>

      <div className="card">
        <div className="row between wrap">
          <h2>รายการชำระเงินสด</h2>
          <label className="inline">
            วันที่ <DatePicker value={listDate} onChange={setListDate} label="วันที่รายการเงินสด" allowEmpty />
          </label>
        </div>
        {list.length === 0 ? (
          <p className="muted">ยังไม่มีรายการ{listDate ? `ในวันที่ ${thDate(listDate)}` : ''}</p>
        ) : (
          <div className="table-wrap">
            <table className="list">
              <thead>
                <tr>
                  <th>วันที่</th>
                  <th>เวลา</th>
                  <th>ทะเบียน</th>
                  <th className="num">จำนวนเงิน</th>
                  <th>เหตุผล</th>
                  <th>ผู้บันทึก</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    <td>{thDate(x.date)}</td>
                    <td>{x.time}</td>
                    <td>{x.plate}</td>
                    <td className="num">{baht(x.amount)}</td>
                    <td>{x.reason === 'อื่นๆ' ? `อื่นๆ: ${x.reasonNote}` : x.reason}</td>
                    <td>{x.staff}</td>
                    <td>
                      <button className="link danger" onClick={() => confirm('ลบรายการนี้?') && onDelete(x.id)}>
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="strong">
                    รวม {list.length} รายการ
                  </td>
                  <td className="num strong">{baht(total)}</td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
