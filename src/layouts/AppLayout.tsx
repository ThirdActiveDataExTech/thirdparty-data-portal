import { Outlet, useLocation } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Footer } from '@/components/layout/Footer'
import { NotReadyProvider } from '@/components/common/NotReady'

// NotReadyProvider는 라우터 **안쪽**에 둔다 — 팝업이 <Link>로 기능 지도를 연다.
export function AppLayout() {
  const location = useLocation()
  const isMain = location.pathname === '/'

  return (
    <NotReadyProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        {!isMain && <Breadcrumb />}
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </NotReadyProvider>
  )
}
