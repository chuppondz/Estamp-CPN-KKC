import { useEffect, useRef, useState } from 'react'
import { nowTime, pad } from '../lib/format.js'

const HOURS = Array.from({ length: 24 }, (_, i) => pad(i))
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i))

/** Themed 24-hour time picker. value 'HH:MM'. */
export default function TimePicker({ value, onChange, label }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const [h, m] = (value || nowTime()).split(':')

  useEffect(() => {
    if (!open) return
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    // scroll the selected hour/minute into view
    ref.current?.querySelectorAll('.tp-col .sel').forEach((el) => el.scrollIntoView({ block: 'center' }))
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  return (
    <div className="dp" ref={ref}>
      <button type="button" className="dp-field" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{value ? `${value} น.` : '--:--'}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8 4.2V8l2.6 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div className="dp-pop tp-pop" role="dialog" aria-label={label || 'เลือกเวลา'}>
          <div className="tp-cols">
            <div>
              <div className="dp-wd">ชั่วโมง</div>
              <div className="tp-col">
                {HOURS.map((x) => (
                  <button type="button" key={x} className={x === h ? 'sel' : ''} onClick={() => onChange(`${x}:${m}`)}>
                    {x}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="dp-wd">นาที</div>
              <div className="tp-col">
                {MINUTES.map((x) => (
                  <button type="button" key={x} className={x === m ? 'sel' : ''} onClick={() => onChange(`${h}:${x}`)}>
                    {x}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="dp-foot">
            <button type="button" onClick={() => onChange(nowTime())}>
              ตอนนี้
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              ตกลง
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
