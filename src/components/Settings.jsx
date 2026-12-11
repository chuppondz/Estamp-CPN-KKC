import { useState } from 'react'
import { DEFAULT_SHOPS } from '../lib/shops.js'

/** Editable list of names (shops, staff). */
function ListCard({ title, items, setItems, placeholder, addLabel, noun, onReset }) {
  const [name, setName] = useState('')
  const [filter, setFilter] = useState('')
  const [msg, setMsg] = useState('')

  const add = (e) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    if (items.some((s) => s.toLowerCase() === n.toLowerCase())) return setMsg(`มี "${n}" อยู่แล้ว`)
    setItems([...items, n].sort((a, b) => a.localeCompare(b, 'th')))
    setName('')
    setMsg('')
  }

  const shown = items.filter((s) => s.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="card">
      <h2>
        {title} ({items.length})
      </h2>
      <form className="row" onSubmit={add}>
        <input className="grow" value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} />
        <button className="primary">{addLabel}</button>
      </form>
      {msg && <p className="error">{msg}</p>}
      {items.length > 8 && <input className="full" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="ค้นหา..." />}
      {items.length === 0 ? (
        <p className="muted">ยังไม่มีรายชื่อ</p>
      ) : (
        <ul className="shoplist">
          {shown.map((s) => (
            <li key={s}>
              <span>{s}</span>
              <button className="icon danger" title={`ลบ${noun}`} onClick={() => confirm(`ลบ${noun} "${s}"?`) && setItems(items.filter((x) => x !== s))}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {onReset && (
        <button className="link" onClick={onReset}>
          คืนค่ารายชื่อเริ่มต้น
        </button>
      )}
    </div>
  )
}

export default function Settings({ shops, setShops, staff, setStaff, demo }) {
  return (
    <div className="grid2">
      <ListCard
        title="รายชื่อร้านค้า"
        items={shops}
        setItems={setShops}
        placeholder="ชื่อร้านใหม่"
        addLabel="เพิ่มร้าน"
        noun="ร้าน"
        onReset={() => confirm('คืนค่ารายชื่อร้านเริ่มต้น?') && setShops(DEFAULT_SHOPS)}
      />
      <div className="stack">
        <ListCard title="รายชื่อผู้บันทึก" items={staff} setItems={setStaff} placeholder="ชื่อพนักงานใหม่" addLabel="เพิ่มชื่อ" noun="ชื่อ" />
        {demo && (
          <div className="card stack">
            <h2>ข้อมูลตัวอย่าง (สำหรับทดลอง)</h2>
            <div className="row wrap">
              <button className="secondary" onClick={demo.add}>
                ใส่ข้อมูลตัวอย่าง 30 วัน
              </button>
              <button className="link danger" onClick={() => confirm('ลบข้อมูลตัวอย่างทั้งหมด?') && demo.clear()}>
                ลบข้อมูลตัวอย่าง
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
