import { useCallback, useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AUTH_EVENT, clearAuth, currentAuth, saveAuth, type AuthUser } from '@/lib/authStore'
import { apiPost } from '@/services/api'

/** 로그인 사용자(없으면 null)와 로그인·로그아웃. 다른 탭·만료(401)도 이벤트로 따라간다. */
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => currentAuth()?.user ?? null)
  const qc = useQueryClient()

  useEffect(() => {
    const sync = () => setUser(currentAuth()?.user ?? null)
    window.addEventListener(AUTH_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(AUTH_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const r = await apiPost<{ token: string; expires_at: number; user: AuthUser }>('/v1/auth/login', { username, password })
    saveAuth(r)
    // 볼 수 있는 데이터가 사람마다 다르다 — 이전 사람의 캐시를 버린다
    qc.clear()
    return r.user
  }, [qc])

  const logout = useCallback(() => {
    clearAuth()
    qc.clear()
  }, [qc])

  return { user, isAdmin: user?.role === 'admin', login, logout }
}
