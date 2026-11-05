import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Breadcrumb, pageLabel } from '@/components/layout/Breadcrumb'
import { Footer } from '@/components/layout/Footer'
import { NotReadyProvider } from '@/components/common/NotReady'

// NotReadyProvider는 라우터 **안쪽**에 둔다 — 팝업이 <Link>로 기능 지도를 연다.
export function AppLayout() {
  const location = useLocation()
  const isMain = location.pathname === '/'
  const [showTop, setShowTop] = useState(false)

  // 페이지가 바뀌면 맨 위에서 시작하고, 브라우저 탭 제목을 바꾼다
  useEffect(() => {
    window.scrollTo({ top: 0 })
    const label = pageLabel(location.pathname)
    document.title = label ? `${label} · ThirdEye 데이터 포털` : 'ThirdEye 데이터 포털'
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <NotReadyProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        본문 바로가기
      </a>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        {!isMain && <Breadcrumb />}
        <main id="main" className="flex-1" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer />
      </div>
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="맨 위로"
          className="fixed bottom-6 right-6 z-40 rounded-full bg-primary p-3 text-primary-foreground shadow-lg hover:bg-primary/90">
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </NotReadyProvider>
  )
}
