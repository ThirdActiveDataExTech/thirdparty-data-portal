import { useEffect, useRef, useState } from 'react'
import { Database, Hash } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { getSuggestions, type Suggestion } from '@/services/searchService'
import { cn } from '@/lib/utils'

/**
 * 검색어 자동완성 입력창 — 볼 수 있는 데이터셋의 제목·키워드에서 고른다(검색 기록은 쓰지 않는다).
 * ↑↓로 고르고 Enter로 검색, Esc로 닫는다. 입력이 멈추고 200ms 뒤에 한 번만 묻는다.
 */
export function SuggestInput({ value, onChange, onSubmit, placeholder, enabled = true }: {
  value: string
  onChange: (v: string) => void
  onSubmit: (v: string) => void
  placeholder?: string
  enabled?: boolean
}) {
  const [items, setItems] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const seq = useRef(0)

  useEffect(() => {
    const q = value.trim()
    if (!enabled || q.length < 1) { setItems([]); return }
    const my = ++seq.current
    const t = setTimeout(() => {
      getSuggestions(q).then((r) => { if (my === seq.current) { setItems(r); setActive(-1) } }).catch(() => setItems([]))
    }, 200)
    return () => clearTimeout(t)
  }, [value, enabled])

  const pick = (s: Suggestion) => {
    onChange(s.text)
    setOpen(false)
    onSubmit(s.text)
  }

  return (
    <div className="relative flex-1">
      <Input
        placeholder={placeholder}
        value={value}
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-autocomplete="list"
        onChange={(e) => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % items.length) }
          else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); setActive((a) => (a <= 0 ? items.length - 1 : a - 1)) }
          else if (e.key === 'Escape') setOpen(false)
          else if (e.key === 'Enter') {
            if (open && active >= 0 && items[active]) pick(items[active])
            else { setOpen(false); onSubmit(value) }
          }
        }}
      />
      {open && items.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border bg-popover py-1 text-sm shadow-md">
          {items.map((s, i) => (
            <li key={`${s.kind}-${s.text}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(s) }}
              onMouseEnter={() => setActive(i)}
              className={cn('flex cursor-pointer items-center gap-2 px-3 py-1.5', i === active && 'bg-secondary')}>
              {s.kind === 'keyword'
                ? <Hash className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                : <Database className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />}
              <span className="min-w-0 flex-1 truncate">{s.text}</span>
              <span className="shrink-0 text-[11px] text-muted-foreground">{s.kind === 'keyword' ? `키워드 · ${s.datasets ?? 0}개 데이터셋` : '데이터셋'}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
