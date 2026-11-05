import { useCallback, useEffect, useState } from 'react'

// 최근 본 데이터셋 — 이 브라우저에만 남는 편의 기능이다.
// 사생활 모드·저장소 차단에서는 접근이 예외를 던지므로 전부 감싼다.
const KEY = 'thirdeye.recentlyViewed'
const MAX = 8
const EVENT = 'thirdeye:recently-viewed'

export interface RecentItem {
  dataset_id: string
  title: string
  dataType: string
}

function read(): RecentItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as RecentItem[]) : []
  } catch {
    return []
  }
}

export function rememberDataset(item: RecentItem) {
  try {
    const next = [item, ...read().filter((r) => r.dataset_id !== item.dataset_id)].slice(0, MAX)
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(EVENT))
  } catch {
    /* 저장 못 해도 화면은 정상 동작한다 */
  }
}

export function useRecentlyViewed() {
  const [items, setItems] = useState<RecentItem[]>(read)
  useEffect(() => {
    const sync = () => setItems(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const clear = useCallback(() => {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* 무시 */
    }
    setItems([])
  }, [])
  return { items, clear }
}
