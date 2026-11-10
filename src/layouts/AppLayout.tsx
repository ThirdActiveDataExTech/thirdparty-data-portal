import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Footer } from '@/components/layout/Footer'
import { NotReadyProvider } from '@/components/common/NotReady'
import { usePageChrome } from '@/hooks/usePageChrome'

// NotReadyProvider는 라우터 **안쪽**에 둔다 — 팝업이 <Link>로 기능 지도를 연다.
export function AppLayout() {
  const location = useLocation()
  const isMain = location.pathname === '/'
  const [showTop, setShowTop] = useState(false)

  usePageChrome('ThirdEye 데이터 포털')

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
      <div className="min-h-screen flex flex-col bg-canvas">
        <Header />
        {!isMain && <Breadcrumb />}
        <main id="main" className="flex-1" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer />
      </div>
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="맨 위로"
          className="fixed bottom-6 right-6 z-40 rounded-full bg-primary p-3 text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5 hover:bg-primary/90">
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </NotReadyProvider>
  )
}
