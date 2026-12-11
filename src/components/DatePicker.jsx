import { useEffect, useRef, useState } from 'react'
import { pad, thDate, thMonth, todayStr } from '../lib/format.js'

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

/**
 * Themed calendar picker (Thai, Buddhist year).
 * type="date": value 'YYYY-MM-DD'; type="month": value 'YYYY-MM'.
 */
export default function DatePicker({ value, onChange, type = 'date', label, invalid, allowEmpty }) {
  const [open, setOpen] = useState(false)
  const base = value || todayStr()
  const [view, setView] = useState(() => ({ y: Number(base.slice(0, 4)), m: Number(base.slice(5, 7)) - 1 }))
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      const b = value || todayStr()
      setView({ y: Number(b.slice(0, 4)), m: Number(b.slice(5, 7)) - 1 })
    }
    setOpen(!open)
  }
  const pick = (v) => {
    onChange(v)
    setOpen(false)
  }
  const shift = (n) =>
    setView(({ y, m }) => (type === 'month' ? { y: y + n, m } : { y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }))

  const today = todayStr()
  let body
  if (type === 'month') {
    body = (
      <div className="dp-months">
        {MONTHS.map((name, i) => {
          const v = `${view.y}-${pad(i + 1)}`
          return (
            <button type="button" key={v} className={v === value ? 'sel' : v === today.slice(0, 7) ? 'today' : ''} onClick={() => pick(v)}>
              {name}
            </button>
          )
        })}
      </div>
    )
  } else {
    const first = new Date(view.y, view.m, 1).getDay()
    const days = new Date(view.y, view.m + 1, 0).getDate()
    const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
    body = (
      <div className="dp-grid">
        {WEEKDAYS.map((w) => (
          <span key={w} className="dp-wd">
            {w}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={'e' + i} />
          const v = `${view.y}-${pad(view.m + 1)}-${pad(d)}`
          return (
            <button type="button" key={v} className={v === value ? 'sel' : v === today ? 'today' : ''} onClick={() => pick(v)}>
              {d}
            </button>
          )
        })}
      </div>
    )
  }

  const text = value ? (type === 'month' ? thMonth(value) : thDate(value)) : 'ทุกวัน'
  return (
    <div className="dp" ref={ref}>
      <button type="button" className={'dp-field' + (invalid ? ' invalid' : '')} aria-label={label} aria-expanded={open} onClick={toggle}>
        <span>{text}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1.5" y="3" width="13" height="11.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M1.5 6.5h13M5 1.5v3M11 1.5v3" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open && (
        <div className="dp-pop" role="dialog" aria-label={label || 'เลือกวันที่'}>
          <div className="dp-head">
            <button type="button" onClick={() => shift(-1)} aria-label="ก่อนหน้า">
              ‹
            </button>
            <strong>{type === 'month' ? view.y + 543 : `${thMonth(`${view.y}-${pad(view.m + 1)}`)}`}</strong>
            <button type="button" onClick={() => shift(1)} aria-label="ถัดไป">
              ›
            </button>
          </div>
          {body}
          <div className="dp-foot">
            <button type="button" onClick={() => pick(type === 'month' ? today.slice(0, 7) : today)}>
              {type === 'month' ? 'เดือนนี้' : 'วันนี้'}
            </button>
            {allowEmpty && (
              <button type="button" onClick={() => pick('')}>
                ล้าง
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
