import { useCallback, useEffect, useState } from 'react'
import CaseForm from './components/CaseForm.jsx'
import Logo from './components/Logo.jsx'
import CaseList from './components/CaseList.jsx'
import CashForm from './components/CashForm.jsx'
import The1Form from './components/The1Form.jsx'
import Dashboard from './components/Dashboard.jsx'
import Settings from './components/Settings.jsx'
import Login from './components/Login.jsx'
import { isRemote, store } from './lib/store.js'
import { supabase } from './lib/supabase.js'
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
const byName = (a, b) => a.localeCompare(b, 'th')

// Login is off unless VITE_REQUIRE_LOGIN=true (then also run supabase/require-login.sql)
const requireLogin = isRemote && import.meta.env.VITE_REQUIRE_LOGIN === 'true'

/** Auth gate: only when login is required; otherwise go straight in. */
export default function App() {
  const [session, setSession] = useState(requireLogin ? undefined : 'open')

  useEffect(() => {
    if (!requireLogin) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="center-msg">กำลังโหลด...</div>
  if (!session) return <Login />
  return <Main onLogout={requireLogin ? () => supabase.auth.signOut() : null} />
}

function Main({ onLogout }) {
  const [tab, setTab] = useState('form')
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [toast, setToast] = useState(null)

  const reload = useCallback(() => {
    store
      .loadAll()
      .then((d) => {
        setData(d)
        setLoadError('')
      })
      .catch((e) => setLoadError(e.message || String(e)))
  }, [])
  useEffect(reload, [reload])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.err ? 5000 : 2500)
    return () => clearTimeout(t)
  }, [toast])

  /** optimistic update, then persist; on failure tell the user and reload from the server */
  const run = (update, persist, okMsg) => {
    setData((d) => ({ ...d, ...update(d) }))
    persist()
      .then(() => okMsg && setToast({ msg: okMsg }))
      .catch((e) => {
        console.error(e)
        setToast({ msg: 'บันทึกไม่สำเร็จ กรุณาลองใหม่ (ตรวจสอบอินเทอร์เน็ต)', err: true })
        reload()
      })
  }
  const setNames = (key, next) => {
    const prev = data[key]
    run(() => ({ [key]: next }), () => store.setNames(key, prev, next))
  }
  const addStaff = (n) => !data.staff.includes(n) && setNames('staff', [...data.staff, n].sort(byName))

  if (loadError)
    return (
      <div className="center-msg">
        <div>
          <p>โหลดข้อมูลไม่สำเร็จ: {loadError}</p>
          <button className="primary" onClick={reload}>
            ลองใหม่
          </button>
        </div>
      </div>
    )
  if (!data) return <div className="center-msg">กำลังโหลดข้อมูล...</div>

  const { cases, cash, the1, shops, staff } = data
  const todayCount = cases.filter((c) => c.date === todayStr()).length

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
        <div className="right">
          <div className="today">วันนี้ {todayCount} เคส</div>
          {onLogout && (
            <button className="logout" onClick={onLogout}>
              ออกจากระบบ
            </button>
          )}
        </div>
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
            onSave={(c) => run((d) => ({ cases: [...d.cases, c] }), () => store.saveCase(c), 'บันทึกเคสเรียบร้อย')}
          />
        )}
        {tab === 'list' && (
          <CaseList
            cases={cases}
            shops={shops}
            staffList={staff}
            onAddStaff={addStaff}
            onUpdate={(c) => run((d) => ({ cases: d.cases.map((x) => (x.id === c.id ? c : x)) }), () => store.saveCase(c), 'แก้ไขเรียบร้อย')}
            onDelete={(id) => run((d) => ({ cases: d.cases.filter((x) => x.id !== id) }), () => store.deleteCase(id), 'ลบเคสแล้ว')}
          />
        )}
        {tab === 'cash' && (
          <CashForm
            cash={cash}
            staffList={staff}
            onAddStaff={addStaff}
            onSave={(x) => run((d) => ({ cash: [...d.cash, x] }), () => store.addCash(x), 'บันทึกรายการเงินสดเรียบร้อย')}
            onDelete={(id) => run((d) => ({ cash: d.cash.filter((x) => x.id !== id) }), () => store.deleteCash(id), 'ลบรายการแล้ว')}
          />
        )}
        {tab === 'the1' && (
          <The1Form
            the1={the1}
            onSave={(t) => run((d) => ({ the1: [...d.the1, t] }), () => store.addThe1(t), 'บันทึกยอด The1 Exclusive เรียบร้อย')}
            onDelete={(id) => run((d) => ({ the1: d.the1.filter((x) => x.id !== id) }), () => store.deleteThe1(id), 'ลบรายการแล้ว')}
          />
        )}
        {tab === 'dashboard' && <Dashboard cases={cases} cash={cash} the1={the1} />}
        {tab === 'settings' && (
          <Settings
            shops={shops}
            setShops={(next) => setNames('shops', next)}
            staff={staff}
            setStaff={(next) => setNames('staff', next)}
            demo={
              isRemote
                ? null
                : {
                    add: () => {
                      const dm = makeDemo(shops)
                      const keep = (arr) => arr.filter((x) => !x.demo)
                      const next = { cases: [...keep(cases), ...dm.cases], cash: [...keep(cash), ...dm.cash], the1: [...keep(the1), ...dm.the1] }
                      run(() => next, () => store.replaceAll(next), 'ใส่ข้อมูลตัวอย่างแล้ว ดูได้ที่หน้าสรุป')
                    },
                    clear: () => {
                      const keep = (arr) => arr.filter((x) => !x.demo)
                      const next = { cases: keep(cases), cash: keep(cash), the1: keep(the1) }
                      run(() => next, () => store.replaceAll(next), 'ลบข้อมูลตัวอย่างแล้ว')
                    },
                  }
            }
          />
        )}
      </main>
      {toast && <div className={'toast' + (toast.err ? ' err' : '')}>{toast.msg}</div>}
    </>
  )
}
