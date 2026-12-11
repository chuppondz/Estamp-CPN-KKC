import { useEffect, useState } from 'react'
import CaseForm from './components/CaseForm.jsx'
import Logo from './components/Logo.jsx'
import CaseList from './components/CaseList.jsx'
import CashForm from './components/CashForm.jsx'
import The1Form from './components/The1Form.jsx'
import Dashboard from './components/Dashboard.jsx'
import Settings from './components/Settings.jsx'
import { loadCases, loadCash, loadShops, loadStaff, loadThe1, saveCases, saveCash, saveShops, saveStaff, saveThe1 } from './lib/storage.js'
import { makeDemo } from './lib/demo.js'
import { todayStr } from './lib/format.js'

const TABS = [
  ['form', 'บันทึกเคส'],
  ['cash', 'ชำระค่าจอดเงินสด'],
  ['the1', 'The1 Exclusive'],
  ['list', 'รายการเคส'],
  ['dashboard', 'สรุปข้อมูล'],
  ['settings', 'ตั้งค่า'],
]

export default function App() {
  const [tab, setTab] = useState('form')
  // VITE_DEMO=1 build (mock-up): start with sample data when empty
  const [initial] = useState(() => {
    const saved = { cases: loadCases(), cash: loadCash(), the1: loadThe1() }
    return saved.cases.length || !import.meta.env.VITE_DEMO ? saved : makeDemo(loadShops())
  })
  const [cases, setCases] = useState(initial.cases)
  const [cash, setCash] = useState(initial.cash)
  const [the1, setThe1] = useState(initial.the1)
  const [shops, setShops] = useState(loadShops)
  const [staff, setStaff] = useState(loadStaff)
  const addStaff = (n) => setStaff((prev) => (prev.includes(n) ? prev : [...prev, n].sort((a, b) => a.localeCompare(b, 'th'))))
  const [toast, setToast] = useState('')

  useEffect(() => saveCases(cases), [cases])
  useEffect(() => saveCash(cash), [cash])
  useEffect(() => saveThe1(the1), [the1])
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
          <Logo />
          <div>
            <div className="title">E-stamp Central Khonkaen Campus</div>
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
        {tab === 'cash' && (
          <CashForm
            cash={cash}
            staffList={staff}
            onAddStaff={addStaff}
            onSave={(x) => {
              setCash((prev) => [...prev, x])
              setToast('บันทึกรายการเงินสดเรียบร้อย')
            }}
            onDelete={(id) => setCash((prev) => prev.filter((x) => x.id !== id))}
          />
        )}
        {tab === 'the1' && (
          <The1Form
            the1={the1}
            onSave={(t) => {
              setThe1((prev) => [...prev, t])
              setToast('บันทึกยอด The1 Exclusive เรียบร้อย')
            }}
            onDelete={(id) => setThe1((prev) => prev.filter((x) => x.id !== id))}
          />
        )}
        {tab === 'dashboard' && <Dashboard cases={cases} cash={cash} the1={the1} />}
        {tab === 'settings' && (
          <Settings
            shops={shops}
            setShops={setShops}
            staff={staff}
            setStaff={setStaff}
            cases={cases}
            setCases={(next) => {
              setCases(next)
              setCash((prev) => prev.filter((c) => !c.demo))
              setThe1((prev) => prev.filter((c) => !c.demo))
            }}
            onDemo={() => {
              const d = makeDemo(shops)
              setCases((prev) => [...prev.filter((c) => !c.demo), ...d.cases])
              setCash((prev) => [...prev.filter((c) => !c.demo), ...d.cash])
              setThe1((prev) => [...prev.filter((c) => !c.demo), ...d.the1])
              setToast('ใส่ข้อมูลตัวอย่างแล้ว ดูได้ที่หน้าสรุป')
            }}
          />
        )}
      </main>
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}
