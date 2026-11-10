// 시제품 로그인 상태 (metadata-ingestion ADR-021) — 케이웨어 K4 인증이 오면 이 파일과 LoginPage만 바뀐다.
// 토큰은 이 브라우저(localStorage)에 둔다. 임시 구현의 한계: XSS에 약하고, 로그아웃은 토큰을 지우는 것뿐이다.

export interface AuthUser {
  id: string
  name: string
  role: 'admin' | 'user'
  org: string
  org_name: string
}

interface Stored {
  token: string
  expires_at: number
  user: AuthUser
}

const KEY = 'thirdeye.auth'
export const AUTH_EVENT = 'thirdeye:auth'

export function readAuth(): Stored | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Stored | null
    if (!s?.token || !s.user) return null
    if (s.expires_at * 1000 <= Date.now()) {
      localStorage.removeItem(KEY)
      return null
    }
    return s
  } catch {
    return null
  }
}

export function saveAuth(s: Stored) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* 저장이 막힌 브라우저 — 이 탭에서는 아래 이벤트로 반영되지만 새로고침하면 로그아웃된다 */
    memory = s
  }
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function clearAuth() {
  memory = null
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* 무시 */
  }
  window.dispatchEvent(new Event(AUTH_EVENT))
}

// localStorage가 막혔을 때만 쓰는 대체 저장
let memory: Stored | null = null

export function currentAuth(): Stored | null {
  return readAuth() ?? memory
}

export function authToken(): string | null {
  return currentAuth()?.token ?? null
}
