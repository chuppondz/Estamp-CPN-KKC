import { useEffect, useState } from 'react'
import CaseForm from './components/CaseForm.jsx'
import CaseList from './components/CaseList.jsx'
import Dashboard from './components/Dashboard.jsx'
import Settings from './components/Settings.jsx'
import { loadCases, loadShops, loadStaff, saveCases, saveShops, saveStaff } from './lib/storage.js'
import { makeDemoCases } from './lib/demo.js'
import { todayStr } from './lib/format.js'

const TABS = [
  ['form', 'บันทึกเคส'],
  ['list', 'รายการเคส'],
  ['dashboard', 'สรุปข้อมูล'],
  ['settings', 'ตั้งค่า'],
]

export default function App() {
  const [tab, setTab] = useState('form')
  const [cases, setCases] = useState(() => {
    const saved = loadCases()
    // VITE_DEMO=1 build (mock-up): start with sample data when empty
    return saved.length || !import.meta.env.VITE_DEMO ? saved : makeDemoCases(loadShops())
  })
  const [shops, setShops] = useState(loadShops)
  const [staff, setStaff] = useState(loadStaff)
  const addStaff = (n) => setStaff((prev) => (prev.includes(n) ? prev : [...prev, n].sort((a, b) => a.localeCompare(b, 'th'))))
  const [toast, setToast] = useState('')

  useEffect(() => saveCases(cases), [cases])
  useEffect(() => saveShops(shops), [shops])
  useEffect(() => saveStaff(staff), [staff])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const today = todayStr()
  const todayCount = cases.filter((c) => c.date === today).length

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="logo">E</span>
          <div>
            <div className="title">E-stamp CPN Khon Kaen</div>
            <div className="subtitle">ระบบบันทึกและสรุปเคส E-stamp ค่าที่จอดรถ</div>
          </div>
        </div>
        <div className="today">วันนี้ {todayCount} เคส</div>
      </header>
      <nav className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      <main>
        {tab === 'form' && (
          <CaseForm
            shops={shops}
            staffList={staff}
            onAddStaff={addStaff}
            onSave={(c) => {
              setCases((prev) => [...prev, c])
              setToast('บันทึกเคสเรียบร้อย')
            }}
          />
        )}
        {tab === 'list' && (
          <CaseList
            cases={cases}
            shops={shops}
            staffList={staff}
            onAddStaff={addStaff}
            onUpdate={(c) => {
              setCases((prev) => prev.map((x) => (x.id === c.id ? c : x)))
              setToast('แก้ไขเรียบร้อย')
            }}
            onDelete={(id) => setCases((prev) => prev.filter((x) => x.id !== id))}
          />
        )}
        {tab === 'dashboard' && <Dashboard cases={cases} />}
        {tab === 'settings' && (
          <Settings
            shops={shops}
            setShops={setShops}
            staff={staff}
            setStaff={setStaff}
            cases={cases}
            setCases={setCases}
            onDemo={() => {
              setCases((prev) => [...prev.filter((c) => !c.demo), ...makeDemoCases(shops)])
              setToast('ใส่ข้อมูลตัวอย่างแล้ว ดูได้ที่หน้าสรุป')
            }}
          />
        )}
      </main>
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}
