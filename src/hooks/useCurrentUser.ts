import type { CurrentUser } from '@/types/dataset'

// Mock 고정 사용자 — 기관사용자 데모
export function useCurrentUser(): CurrentUser {
  return { name: '연세의료원', role: 'institution' }
}
