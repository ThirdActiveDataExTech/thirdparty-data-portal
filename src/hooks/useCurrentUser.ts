import type { CurrentUser } from '@/types/dataset'

// 인증은 아직 없다. 지금은 **총괄 관리자 시점**으로 모든 데이터를 본다
// (백엔드 /v1/console/*도 권한을 거르지 않는다). 권한 체계가 붙으면 여기서 받아온다.
export function useCurrentUser(): CurrentUser {
  return { name: '총괄 관리자', role: 'admin' }
}
