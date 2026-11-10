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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // 시제품 로그인 토큰(ADR-021)을 붙인다. 로그인 요청 자체에는 붙이지 않는다
  const token = path.startsWith('/v1/auth/login') ? null : authToken()
  const headers = new Headers(init?.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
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
  const token = authToken()
  const res = await fetch(path, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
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

/** multipart 업로드 — JSON이 아니라 apiPost를 못 쓴다 */
export async function apiUpload<T>(path: string, fd: FormData): Promise<T> {
  return request<T>(path, { method: 'POST', body: fd })
}
