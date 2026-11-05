import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowLeft, Map, ShieldCheck } from 'lucide-react'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { NotReadyProvider } from '@/components/common/NotReady'
import { ADMIN_NAV } from '@/lib/constants'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { usePageChrome } from '@/hooks/usePageChrome'
import { cn } from '@/lib/utils'

// 관리자 페이지 — 사용자 포털과 화면 틀을 나눈다(결정 2026-11-05, 한 앱 안에서 분리).
// [상단: 로고·관리자 표시·사용자 포털로] / [왼쪽: 관리 메뉴] [본문]
// 권한은 아직 없다. 권한이 생기면 이 레이아웃이 걸린 `/admin` 아래만 막는다.
export function AdminLayout() {
  const user = useCurrentUser()
  usePageChrome('ThirdEye 관리자')

  const link = ({ isActive }: { isActive: boolean }) =>
    cn('block rounded px-3 py-1.5 text-sm text-foreground/70 hover:bg-secondary hover:text-foreground',
      isActive && 'bg-secondary font-medium text-primary')

  return (
    <NotReadyProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        본문 바로가기
      </a>
      <div className="min-h-screen flex flex-col bg-muted/30">
        <header className="sticky top-0 z-40 border-b bg-slate-900 text-slate-100">
          <div className="flex h-14 items-center justify-between gap-4 px-4">
            <Link to="/admin" className="flex items-center gap-2 shrink-0">
              <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground">TE</span>
              <span className="font-bold">ThirdEye</span>
              <span className="rounded bg-amber-500/90 px-1.5 py-0.5 text-[11px] font-semibold text-slate-900">관리자</span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link to="/roadmap" className="hidden sm:flex items-center gap-1 text-slate-300 hover:text-white">
                <Map className="h-4 w-4" />기능 지도
              </Link>
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-300">
                <ShieldCheck className="h-4 w-4" />{user.name}
              </span>
              <Link to="/" className="flex items-center gap-1 rounded border border-slate-600 px-2.5 py-1 text-slate-200 hover:bg-slate-800">
                <ArrowLeft className="h-4 w-4" />사용자 포털
              </Link>
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          <aside className="hidden lg:block w-56 shrink-0 border-r bg-background">
            <nav className="sticky top-14 space-y-5 p-4" aria-label="관리 메뉴">
              {ADMIN_NAV.map((g) => (
                <div key={g.label}>
                  <div className="mb-1 px-3 text-xs font-semibold text-muted-foreground">{g.label}</div>
                  {g.items.map((i) => (
                    <NavLink key={i.path} to={i.path} end={i.path === '/admin/datasets'} className={link}>{i.label}</NavLink>
                  ))}
                </div>
              ))}
            </nav>
          </aside>

          <div className="min-w-0 flex-1">
            {/* 좁은 화면 — 왼쪽 메뉴 대신 가로로 흐르는 메뉴 */}
            <nav className="lg:hidden flex gap-1 overflow-x-auto border-b bg-background px-2 py-2" aria-label="관리 메뉴">
              {ADMIN_NAV.flatMap((g) => g.items).map((i) => (
                <NavLink key={i.path} to={i.path} end={i.path === '/admin/datasets'}
                  className={({ isActive }) => cn('shrink-0 rounded px-2.5 py-1 text-sm text-foreground/70', isActive && 'bg-secondary font-medium text-primary')}>
                  {i.label}
                </NavLink>
              ))}
            </nav>
            <Breadcrumb root={{ label: '관리자', path: '/admin' }} />
            <main id="main" tabIndex={-1}>
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </NotReadyProvider>
  )
}
