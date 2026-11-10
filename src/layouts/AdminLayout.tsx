import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeft, LogOut, Map, ShieldCheck } from 'lucide-react'
import { BrandMark } from '@/components/layout/Header'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { NotReadyProvider } from '@/components/common/NotReady'
import { ADMIN_NAV } from '@/lib/constants'
import { useAuth } from '@/hooks/useAuth'
import { usePageChrome } from '@/hooks/usePageChrome'
import { cn } from '@/lib/utils'

// 관리자 페이지 — 사용자 포털과 화면 틀을 나눈다(결정 2026-11-05, 한 앱 안에서 분리).
// [상단: 로고·관리자 표시·사용자 포털로] / [왼쪽: 관리 메뉴] [본문]
// `/admin` 아래는 관리자만 — 비로그인은 로그인으로, 사용자는 안내(시제품 로그인, ADR-021).
// 화면만 막는 것이 아니다. 백엔드 관리자 API도 require_admin으로 막혀 있다.
export function AdminLayout() {
  const { user, isAdmin, logout } = useAuth()
  const location = useLocation()
  usePageChrome('ThirdEye 관리자')

  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <ShieldCheck className="h-8 w-8 text-muted-foreground" />
        <p className="font-semibold">관리자만 이용할 수 있는 페이지입니다</p>
        <p className="text-sm text-muted-foreground">{user.name} 님은 일반 사용자 계정으로 로그인되어 있습니다. 관리자 계정으로 다시 로그인해 주세요.</p>
        <div className="flex gap-2">
          <Link to="/" className="rounded border px-3 py-1.5 text-sm">포털 홈으로</Link>
          <button onClick={logout} className="rounded border px-3 py-1.5 text-sm">다른 계정으로 로그인</button>
        </div>
      </div>
    )
  }

  const link = ({ isActive }: { isActive: boolean }) =>
    cn('block rounded px-3 py-1.5 text-sm text-foreground/70 hover:bg-secondary hover:text-foreground',
      isActive && 'bg-secondary font-medium text-primary')

  return (
    <NotReadyProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        본문 바로가기
      </a>
      <div className="min-h-screen flex flex-col bg-canvas">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-slate-100">
          <div className="flex h-14 items-center justify-between gap-4 px-4">
            <Link to="/admin" className="flex items-center gap-2 shrink-0">
              <BrandMark className="h-8 w-8" />
              <span className="font-bold tracking-tight">ThirdEye</span>
              <span className="rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-semibold text-slate-900">관리자</span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link to="/roadmap" className="hidden sm:flex items-center gap-1 text-slate-300 hover:text-white">
                <Map className="h-4 w-4" />기능 지도
              </Link>
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-300">
                <ShieldCheck className="h-4 w-4" />{user.name}
              </span>
              <button onClick={logout} className="flex items-center gap-1 text-slate-300 hover:text-white">
                <LogOut className="h-4 w-4" />로그아웃
              </button>
              <Link to="/" className="flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-slate-200 transition-colors hover:bg-white/10">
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
