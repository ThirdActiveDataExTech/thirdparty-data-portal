import { useCallback, useEffect, useState } from 'react'

// 시제품 사용자 — 로그인(K4 인증, 케이웨어)이 붙기 전까지 "내가 등록한 데이터"를 보여 줄 사용자.
// 백엔드는 X-User-Id 헤더를 그대로 믿는다(src/api/my.py). 인증이 붙으면 이 훅만 로그인 사용자로 바꾼다.
// DB에 이미 있는 시제품 사용자(demo-user-0001~0005) 중 하나를 고른다. 이 브라우저에만 저장한다.
export const DEMO_USERS = ['demo-user-0001', 'demo-user-0002', 'demo-user-0003', 'demo-user-0004', 'demo-user-0005']
const KEY = 'thirdeye.demoUser'
const EVENT = 'thirdeye:demoUser'

function read(): string {
  try {
    const v = localStorage.getItem(KEY)
    return v && DEMO_USERS.includes(v) ? v : DEMO_USERS[0]
  } catch {
    return DEMO_USERS[0]
  }
}

export function useDemoUser() {
  const [user, setUserState] = useState(read)
  useEffect(() => {
    const sync = () => setUserState(read())
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])
  const setUser = useCallback((u: string) => {
    try {
      localStorage.setItem(KEY, u)
    } catch {
      /* 저장이 막혀 있어도 이 화면에서는 바뀐다 */
    }
    setUserState(u)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return { user, setUser }
}
