// 백엔드(metadata-ingestion) 호출의 단일 진입점.
// 개발 서버는 /v1을 FastAPI로 프록시한다(vite.config.ts).
import { authToken, clearAuth } from '@/lib/authStore'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Params = Record<string, string | number | boolean | undefined | null>

function toQuery(params?: Params): string {
  if (!params) return ''
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    q.set(k, String(v))
  }
  const s = q.toString()
  return s ? `?${s}` : ''
}

// ── 활용 기록 세션 식별자 ─────────────────────────────────────────
// 탭마다 임의 값을 하나 만들어 모든 요청에 `X-Usage-Session`으로 붙인다(src/api/usage.py).
// 서버는 원문을 저장하지 않고 해시만 남긴다 — 비로그인 방문의 중복 조회를 거르는 용도다.
// sessionStorage라 탭을 닫으면 사라진다. 저장소를 못 쓰면(사생활 보호 모드 등) 메모리 값을 쓴다.
const USAGE_SESSION_KEY = 'thirdeye.usageSession'
const USAGE_SESSION_HEADER = 'X-Usage-Session'
let memorySessionId: string | null = null

function newSessionId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch {
    /* 보안 컨텍스트가 아니면(http 원격 접속) randomUUID가 없다 — 아래로 */
  }
  // 서버 형식(영문·숫자·_·-, 8~64자)에 맞는 대체 값. getRandomValues는 http에서도 된다
  try {
    const b = crypto.getRandomValues(new Uint8Array(16))
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  } catch {
    return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
  }
}

export function usageSessionId(): string {
  try {
    const saved = sessionStorage.getItem(USAGE_SESSION_KEY)
    if (saved) return saved
    const id = memorySessionId ?? newSessionId()
    sessionStorage.setItem(USAGE_SESSION_KEY, id)
    memorySessionId = id
    return id
  } catch {
    memorySessionId ??= newSessionId()
    return memorySessionId
  }
}

/** 모든 요청에 붙이는 공통 헤더 — 로그인 토큰(있으면)과 활용 기록 세션 식별자 */
function commonHeaders(init: HeadersInit | undefined, token: string | null): Headers {
  const headers = new Headers(init)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  headers.set(USAGE_SESSION_HEADER, usageSessionId())
  return headers
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // 시제품 로그인 토큰(ADR-021)을 붙인다. 로그인 요청 자체에는 붙이지 않는다
  const token = path.startsWith('/v1/auth/login') ? null : authToken()
  const headers = commonHeaders(init?.headers, token)
  const res = await fetch(path, { ...init, headers })
  if (res.status === 401 && token) {
    // 만료·무효 토큰 — 지우고 비로그인으로 돌아간다(화면은 AUTH_EVENT로 따라온다)
    clearAuth()
  }
  if (!res.ok) {
    // FastAPI는 {"detail": "..."}로 사유를 준다. 화면에 그대로 보여 준다
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail)
    } catch {
      /* 본문이 JSON이 아니면 상태 문구로 */
    }
    throw new ApiError(res.status, detail)
  }
  return res.json() as Promise<T>
}

export function apiGet<T>(path: string, params?: Params, headers?: Record<string, string>): Promise<T> {
  return request<T>(path + toQuery(params), headers ? { headers } : undefined)
}

export function apiPost<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

export function apiPut<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
  return request<T>(path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function apiDelete<T>(path: string, params?: Params): Promise<T> {
  return request<T>(path + toQuery(params), { method: 'DELETE' })
}

/** URN에 콜론·슬래시가 섞여 있어도 경로 한 칸으로 안전하게 넣는다. */
export const enc = (id: string) => encodeURIComponent(id)

/** 파일 내려받기 — 토큰을 붙여야 해서 <a href>를 쓰지 못한다(로그인해야 보이는 데이터셋). */
export async function downloadWithAuth(path: string, filename: string): Promise<void> {
  // 내려받기 기록은 서버가 남긴다 — 비로그인이면 세션 식별자로 사람을 구분하므로 헤더가 필요하다
  const token = authToken()
  const res = await fetch(path, { headers: commonHeaders(undefined, token) })
  if (res.status === 401 && token) clearAuth()
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }))
    throw new ApiError(res.status, typeof body.detail === 'string' ? body.detail : res.statusText)
  }
  const blob = await res.blob()
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

/** POST로 파일을 받는다(묶음 패키지처럼 본문이 필요한 내려받기) */
export async function downloadPostWithAuth(path: string, body: unknown, filename: string): Promise<void> {
  const token = authToken()
  const res = await fetch(path, { method: 'POST', body: JSON.stringify(body),
    headers: commonHeaders({ 'Content-Type': 'application/json' }, token) })
  if (res.status === 401 && token) clearAuth()
  if (!res.ok) {
    const b = await res.json().catch(() => ({ detail: res.statusText }))
    throw new ApiError(res.status, typeof b.detail === 'string' ? b.detail : res.statusText)
  }
  const blob = await res.blob()
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

/** multipart 업로드 — JSON이 아니라 apiPost를 못 쓴다 */
export async function apiUpload<T>(path: string, fd: FormData): Promise<T> {
  return request<T>(path, { method: 'POST', body: fd })
}
