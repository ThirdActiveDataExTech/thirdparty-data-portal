import { useAuth } from '@/hooks/useAuth'
import type { AuthUser } from '@/lib/authStore'

// 로그인 사용자 (시제품 로그인, metadata-ingestion ADR-021). 로그인 전이면 null.
export function useCurrentUser(): AuthUser | null {
  return useAuth().user
}
