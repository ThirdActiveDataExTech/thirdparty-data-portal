import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { pageLabel } from '@/components/layout/Breadcrumb'

/** 페이지가 바뀌면 맨 위에서 시작하고, 브라우저 탭 제목을 바꾼다 — 사용자·관리자 레이아웃 공통 */
export function usePageChrome(siteName: string) {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
    const label = pageLabel(location.pathname)
    document.title = label ? `${label} · ${siteName}` : siteName
  }, [location.pathname, siteName])
}
