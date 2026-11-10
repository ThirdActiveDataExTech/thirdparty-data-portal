import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Map, ShieldCheck, LogIn, LogOut, Menu, X, Bell, Globe, Settings, User as UserIcon } from 'lucide-react'
import { useNotReady } from '@/components/common/NotReady'
import { NAV_ITEMS } from '@/lib/constants'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

// [로고] | [메인 메뉴] | [기능 지도 · 관리자 페이지 · 사용자]
// 하위 메뉴가 있는 항목(데이터 검색·고객 지원)은 그 경로에 있을 때 2단 메뉴를 펼친다.
// 관리 화면은 사용자 메뉴에 두지 않는다 — '관리자 페이지'(/admin, AdminLayout)로 들어간다.
export function Header() {
  const { user, isAdmin, logout } = useAuth()
  const location = useLocation()
  const activeParent = NAV_ITEMS.find((i) => i.children?.length && location.pathname.startsWith(i.path))
  const [mobileOpen, setMobileOpen] = useState(false)
  const notReady = useNotReady()
  useEffect(() => setMobileOpen(false), [location.pathname])

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            TE
          </span>
          <span className="text-lg font-bold tracking-tight text-primary">ThirdEye</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 h-full">
          {NAV_ITEMS.map((item) => {
            const to = item.children?.length ? item.children[0].path : item.path
            const parentActive = activeParent?.path === item.path
            return (
              <NavLink
                key={item.path}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center px-3 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground',
                    (isActive || parentActive) && 'text-primary font-semibold',
                  )
                }
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button className="lg:hidden p-1" onClick={() => setMobileOpen((o) => !o)} aria-label="메뉴" aria-expanded={mobileOpen}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button onClick={() => notReady('web.notify')} aria-label="알림" className="text-foreground/70 hover:text-foreground"><Bell className="h-4 w-4" /></button>
          <button onClick={() => notReady('web.i18n')} aria-label="언어" className="hidden sm:block text-foreground/70 hover:text-foreground"><Globe className="h-4 w-4" /></button>
          <Link to="/roadmap" className="flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground">
            <Map className="h-4 w-4" />
            <span className="hidden sm:inline">기능 지도</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">관리자 페이지</span>
            </Link>
          )}
          {user ? (
            <>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium" title={`${user.id} · ${user.org_name}`}>
                {isAdmin ? <ShieldCheck className="h-3.5 w-3.5 text-primary" /> : <UserIcon className="h-3.5 w-3.5 text-primary" />}
                {user.name}
              </span>
              <button onClick={logout} className="flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </>
          ) : (
            <Link to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} className="flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground">
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">로그인</span>
            </Link>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t bg-background" aria-label="모바일 메뉴">
          <div className="container max-h-[70vh] overflow-auto py-3">
            {NAV_ITEMS.map((item) => (
              <div key={item.path} className="border-b py-2 last:border-0">
                <Link to={item.children?.[0].path ?? item.path} className="block py-1 font-medium">{item.label}</Link>
                {item.children && (
                  <div className="mt-1 grid grid-cols-2 gap-1 pl-3">
                    {item.children.map((c) => <Link key={c.path} to={c.path} className="py-1 text-sm text-muted-foreground">{c.label}</Link>)}
                  </div>
                )}
              </div>
            ))}
            {isAdmin && <Link to="/admin" className="block py-2 text-sm font-medium">관리자 페이지</Link>}
            <Link to="/roadmap" className="block py-1 text-sm">기능 지도</Link>
            <Link to="/sitemap" className="block py-1 text-sm">사이트맵</Link>
          </div>
        </nav>
      )}

      {activeParent?.children && (
        <div className="hidden lg:block border-t bg-background">
          <nav className="container flex h-11 items-center justify-center gap-10">
            {activeParent.children.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={({ isActive }) =>
                  cn('text-sm text-foreground/70 transition-colors hover:text-foreground', isActive && 'text-primary font-medium')
                }
              >
                {child.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
