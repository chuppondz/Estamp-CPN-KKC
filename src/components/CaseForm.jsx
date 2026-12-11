import { useState } from 'react'
import ShopPicker from './ShopPicker.jsx'
import DatePicker from './DatePicker.jsx'
import TimePicker from './TimePicker.jsx'
import { CASH_REASONS } from '../lib/constants.js'
import { newId } from '../lib/storage.js'
import { baht, nowTime, todayStr } from '../lib/format.js'

/** keep only digits and one decimal point (commas typed by users are dropped) */
const numText = (v) => v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')

const emptyReceipt = () => ({ id: newId(), shop: '', amount: '' })
const emptyCase = () => ({
  id: newId(),
  date: todayStr(),
  time: nowTime(),
  plate: '',
  receipts: [emptyReceipt()],
  cashAmount: '',
  cashReason: '',
  cashReasonNote: '',
  the1: { enabled: false, memberId: '', name: '', phone: '', hours: '' },
  note: '',
  staff: '',
})

export default function CaseForm({ shops, staffList = [], onAddStaff, initial, onSave, onCancel }) {
  const [c, setC] = useState(() => initial ? structuredClone(initial) : emptyCase())
  const [errors, setErrors] = useState({})
  const [formKey, setFormKey] = useState(0)

  const set = (patch) => setC((prev) => ({ ...prev, ...patch }))
  const setReceipt = (id, patch) => set({ receipts: c.receipts.map((r) => (r.id === id ? { ...r, ...patch } : r)) })
  const setThe1 = (patch) => set({ the1: { ...c.the1, ...patch } })

  const total = c.receipts.reduce((s, r) => s + (Number(r.amount) || 0), 0)
  const hasCash = Number(c.cashAmount) > 0

  const validate = () => {
    const e = {}
    if (!c.date) e.date = true
    c.receipts.forEach((r) => {
      if (!r.shop) e[`shop-${r.id}`] = true
      if (!(Number(r.amount) > 0)) e[`amount-${r.id}`] = true
    })
    if (hasCash && !c.cashReason) e.cashReason = true
    if (hasCash && c.cashReason === 'อื่นๆ' && !c.cashReasonNote.trim()) e.cashReasonNote = true
    if (c.the1.enabled && !c.the1.memberId.trim()) e.the1Id = true
    if (c.the1.enabled && !(Number(c.the1.hours) > 0)) e.the1Hours = true
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (ev) => {
    ev.preventDefault()
    if (!validate()) return
    const clean = {
      ...c,
      receipts: c.receipts.map((r) => ({ ...r, amount: Number(r.amount) })),
      cashAmount: hasCash ? Number(c.cashAmount) : '',
      cashReason: hasCash ? c.cashReason : '',
      cashReasonNote: hasCash && c.cashReason === 'อื่นๆ' ? c.cashReasonNote.trim() : '',
      the1: c.the1.enabled ? { ...c.the1, hours: Number(c.the1.hours) } : { enabled: false },
      createdAt: c.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    onSave(clean)
    if (!initial) {
      setC({ ...emptyCase(), staff: c.staff }) // keep the same recorder for the next case
      setErrors({})
      setFormKey((k) => k + 1)
    }
  }

  return (
    <form className="card form" onSubmit={submit} key={formKey}>
      <h2>{initial ? 'แก้ไขเคส E-stamp' : 'บันทึกเคส E-stamp'}</h2>

      <div className="grid3">
        <label>
          วันที่
          <DatePicker value={c.date} onChange={(date) => set({ date })} label="วันที่" invalid={errors.date} />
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

      <fieldset>
        <legend>ใบเสร็จที่ลูกค้านำมา E-stamp</legend>
        <table className="receipts">
          <thead>
            <tr>
              <th style={{ width: 36 }}>#</th>
              <th>ชื่อร้าน</th>
              <th style={{ width: 160 }}>จำนวนเงิน (บาท)</th>
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {c.receipts.map((r, i) => (
              <tr key={r.id}>
                <td className="muted">{i + 1}</td>
                <td>
                  <ShopPicker
                    shops={shops}
                    value={r.shop}
                    invalid={errors[`shop-${r.id}`]}
                    onChange={(shop) => setReceipt(r.id, { shop })}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={r.amount}
                    className={'num' + (errors[`amount-${r.id}`] ? ' invalid' : '')}
                    onChange={(e) => setReceipt(r.id, { amount: numText(e.target.value) })}
                    placeholder="0.00"
                  />
                </td>
                <td>
                  {c.receipts.length > 1 && (
                    <button type="button" className="icon danger" title="ลบใบเสร็จนี้" onClick={() => set({ receipts: c.receipts.filter((x) => x.id !== r.id) })}>
                      ✕
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td></td>
              <td>
                <button type="button" className="secondary" onClick={() => set({ receipts: [...c.receipts, emptyReceipt()] })}>
                  + เพิ่มใบเสร็จ
                </button>
              </td>
              <td className="num strong">รวม {baht(total)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
        <p className="muted small">จำนวนใบเสร็จในเคสนี้: {c.receipts.length} ใบ</p>
      </fieldset>

      <fieldset>
        <legend>ชำระค่าที่จอดรถด้วยเงินสด</legend>
        <div className="grid3">
          <label>
            จำนวนเงินที่ชำระเงินสด (บาท)
            <input type="text" inputMode="decimal" value={c.cashAmount} onChange={(e) => set({ cashAmount: numText(e.target.value) })} placeholder="เว้นว่างถ้าไม่มี" className="num" />
          </label>
          <label className="span2">
            เหตุผลที่ชำระด้วยเงินสด
            <select value={c.cashReason} disabled={!hasCash} onChange={(e) => set({ cashReason: e.target.value })} className={errors.cashReason ? 'invalid' : ''}>
              <option value="">— เลือกเหตุผล —</option>
              {CASH_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
        </div>
        {hasCash && c.cashReason === 'อื่นๆ' && (
          <label>
            ระบุเหตุผล
            <input value={c.cashReasonNote} onChange={(e) => set({ cashReasonNote: e.target.value })} className={errors.cashReasonNote ? 'invalid' : ''} />
          </label>
        )}
      </fieldset>

      <fieldset>
        <legend>
          <label className="inline">
            <input type="checkbox" checked={c.the1.enabled} onChange={(e) => setThe1({ enabled: e.target.checked })} /> ลูกค้า The1 Exclusive มาเพิ่มชั่วโมงจอดรถ
          </label>
        </legend>
        {c.the1.enabled && (
          <div className="grid4">
            <label>
              เลขสมาชิก The1
              <input value={c.the1.memberId} onChange={(e) => setThe1({ memberId: e.target.value })} className={errors.the1Id ? 'invalid' : ''} />
            </label>
            <label>
              ชื่อลูกค้า
              <input value={c.the1.name} onChange={(e) => setThe1({ name: e.target.value })} />
            </label>
            <label>
              เบอร์โทร
              <input type="tel" value={c.the1.phone} onChange={(e) => setThe1({ phone: e.target.value })} />
            </label>
            <label>
              ชั่วโมงที่เพิ่ม
              <input type="text" inputMode="decimal" value={c.the1.hours} onChange={(e) => setThe1({ hours: numText(e.target.value) })} className={'num' + (errors.the1Hours ? ' invalid' : '')} />
            </label>
          </div>
        )}
      </fieldset>

      <div className="grid3">
        <label className="span2">
          หมายเหตุ
          <input value={c.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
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

      {Object.keys(errors).length > 0 && <p className="error">กรุณากรอกช่องที่เป็นสีแดงให้ครบ</p>}

      <div className="actions">
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            ยกเลิก
          </button>
        )}
        <button type="submit" className="primary">
          {initial ? 'บันทึกการแก้ไข' : 'บันทึกเคส'}
        </button>
      </div>
    </form>
  )
}
