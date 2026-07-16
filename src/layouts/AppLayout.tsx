import { Outlet, useLocation } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Breadcrumb } from '@/components/layout/Breadcrumb'

export function AppLayout() {
  const location = useLocation()
  const isMain = location.pathname === '/'

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      {!isMain && <Breadcrumb />}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
