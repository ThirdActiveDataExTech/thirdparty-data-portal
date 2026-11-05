import { useCallback, useEffect, useState } from 'react'
import type { RecentItem } from '@/hooks/useRecentlyViewed'

// 관심 데이터 — 계정이 없어서 이 브라우저에만 둔다. 저장소가 막혀 있어도 화면은 동작한다.
const KEY = 'thirdeye.favorites'
const EVENT = 'thirdeye:favorites'

function read(): (RecentItem & { added_at: string })[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function useFavorites() {
  const [items, setItems] = useState(read)
  useEffect(() => {
    const sync = () => setItems(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  const has = useCallback((id: string) => items.some((i) => i.dataset_id === id), [items])
  const toggle = useCallback((item: RecentItem) => {
    const cur = read()
    const next = cur.some((i) => i.dataset_id === item.dataset_id)
      ? cur.filter((i) => i.dataset_id !== item.dataset_id)
      : [{ ...item, added_at: new Date().toISOString() }, ...cur]
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* 저장 못 해도 화면은 동작한다 */
    }
    setItems(next)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return { items, has, toggle }
}
