import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Logo from './Logo.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
  }

  return (
    <div className="login-wrap">
      <form className="card form login" onSubmit={submit}>
        <div className="login-head">
          <Logo size={56} />
          <div>
            <h2>E-stamp Central Khonkaen Campus</h2>
            <p className="muted">เข้าสู่ระบบเพื่อบันทึกและดูข้อมูล</p>
          </div>
        </div>
        <label>
          อีเมล
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          รหัสผ่าน
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="primary block" disabled={busy}>
          {busy ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
        </button>
      </form>
    </div>
  )
}
