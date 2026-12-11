import { useRef, useState } from 'react'
import { DEFAULT_SHOPS } from '../lib/shops.js'

export default function Settings({ shops, setShops, cases, setCases, onDemo }) {
  const [name, setName] = useState('')
  const [filter, setFilter] = useState('')
  const fileRef = useRef(null)

  const add = (e) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    if (shops.some((s) => s.toLowerCase() === n.toLowerCase())) return alert('มีร้านนี้อยู่แล้ว')
    setShops([...shops, n].sort((a, b) => a.localeCompare(b, 'th')))
    setName('')
  }

  const backup = () => {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), shops, cases }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `estamp-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  const restore = async (file) => {
    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data.cases)) throw new Error()
      if (!confirm(`นำเข้า ${data.cases.length} เคส? ข้อมูลปัจจุบันจะถูกแทนที่`)) return
      setCases(data.cases)
      if (Array.isArray(data.shops)) setShops(data.shops)
    } catch {
      alert('ไฟล์ไม่ถูกต้อง')
    }
  }

  const shown = shops.filter((s) => s.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="grid2">
      <div className="card">
        <h2>รายชื่อร้านค้า ({shops.length})</h2>
        <form className="row" onSubmit={add}>
          <input className="grow" value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อร้านใหม่" />
          <button className="primary">เพิ่มร้าน</button>
        </form>
        <input className="full" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="ค้นหา..." />
        <ul className="shoplist">
          {shown.map((s) => (
            <li key={s}>
              <span>{s}</span>
              <button className="icon danger" title="ลบ" onClick={() => confirm(`ลบร้าน "${s}"?`) && setShops(shops.filter((x) => x !== s))}>
                ✕
              </button>
            </li>
          ))}
        </ul>
        <button className="link" onClick={() => confirm('คืนค่ารายชื่อร้านเริ่มต้น?') && setShops(DEFAULT_SHOPS)}>
          คืนค่ารายชื่อร้านเริ่มต้น
        </button>
      </div>

      <div className="card stack">
        <h2>ข้อมูล</h2>
        <p className="muted">
          เวอร์ชันนี้เก็บข้อมูลไว้ในเบราว์เซอร์ของเครื่องนี้ (localStorage) จำนวน {cases.length} เคส ควรสำรองข้อมูลเป็นประจำ
        </p>
        <div className="row wrap">
          <button className="secondary" onClick={backup}>
            สำรองข้อมูล (JSON)
          </button>
          <button className="secondary" onClick={() => fileRef.current.click()}>
            นำเข้าข้อมูลสำรอง
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && restore(e.target.files[0])} />
        </div>
        <hr />
        <h3>ข้อมูลตัวอย่าง (สำหรับทดลอง)</h3>
        <div className="row wrap">
          <button className="secondary" onClick={onDemo}>
            ใส่ข้อมูลตัวอย่าง 30 วัน
          </button>
          <button className="link danger" onClick={() => confirm('ลบข้อมูลตัวอย่างทั้งหมด?') && setCases(cases.filter((c) => !c.demo))}>
            ลบข้อมูลตัวอย่าง
          </button>
        </div>
      </div>
    </div>
  )
}
