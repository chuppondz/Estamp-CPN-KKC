import { useId, useMemo, useRef, useState } from 'react'

/** Searchable shop selector. Only values from `shops` are accepted. */
export default function ShopPicker({ shops, value, onChange, autoFocus, invalid, placeholder = 'พิมพ์ค้นหาชื่อร้าน...', emptyText = 'ไม่พบร้านนี้ (เพิ่มได้ที่หน้า "ตั้งค่า")', onAdd, label }) {
  const [query, setQuery] = useState(value || '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()
  const listRef = useRef(null)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return shops
    const starts = shops.filter((s) => s.toLowerCase().startsWith(q))
    const contains = shops.filter((s) => !s.toLowerCase().startsWith(q) && s.toLowerCase().includes(q))
    return [...starts, ...contains]
  }, [shops, query])

  const canAdd = onAdd && query.trim() && !shops.some((s) => s.toLowerCase() === query.trim().toLowerCase())

  const choose = (s) => {
    setQuery(s)
    onChange(s)
    setOpen(false)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.min(a + 1, matches.length - 1))
      listRef.current?.children[Math.min(active + 1, matches.length - 1)]?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
      listRef.current?.children[Math.max(active - 1, 0)]?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter' && open && matches[active]) {
      e.preventDefault()
      choose(matches[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="combo">
      <input
        className={invalid ? 'invalid' : ''}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        placeholder={placeholder}
        aria-label={label}
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
          // accept exact (case-insensitive) match while typing
          const exact = shops.find((s) => s.toLowerCase() === e.target.value.trim().toLowerCase())
          onChange(exact || '')
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul className="combo-list" id={listId} role="listbox" ref={listRef}>
          {matches.length === 0 && !canAdd && <li className="empty">{emptyText}</li>}
          {canAdd && (
            <li
              className="add"
              onMouseDown={(e) => {
                e.preventDefault()
                onAdd(query.trim())
                choose(query.trim())
              }}
            >
              + เพิ่ม "{query.trim()}"
            </li>
          )}
          {matches.map((s, i) => (
            <li
              key={s}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseDown={(e) => {
                e.preventDefault()
                choose(s)
              }}
              onMouseEnter={() => setActive(i)}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
