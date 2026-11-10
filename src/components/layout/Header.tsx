import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Eye, Map, ShieldCheck, LogIn, LogOut, Menu, X, Bell, Globe, Settings, User as UserIcon } from 'lucide-react'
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
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-2.5 shrink-0" aria-label="ThirdEye 홈">
          <BrandMark />
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-bold tracking-tight text-foreground">ThirdEye</span>
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Data Portal</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 h-full">
          {/* 홈 — `end`: 메인(/)에 있을 때만 강조한다(없으면 모든 경로에서 켜진다) */}
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              cn(
                'flex h-9 items-center rounded-full px-3.5 text-[15px] font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground',
                isActive && 'bg-primary/[0.08] text-primary font-semibold hover:bg-primary/10 hover:text-primary',
              )
            }
          >
            홈
          </NavLink>
          {NAV_ITEMS.map((item) => {
            const to = item.children?.length ? item.children[0].path : item.path
            const parentActive = activeParent?.path === item.path
            return (
              <NavLink
                key={item.path}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex h-9 items-center rounded-full px-3.5 text-[15px] font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground',
                    (isActive || parentActive) && 'bg-primary/[0.08] text-primary font-semibold hover:bg-primary/10 hover:text-primary',
                  )
                }
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-1 shrink-0">
          <button className={iconBtn + ' lg:hidden'} onClick={() => setMobileOpen((o) => !o)} aria-label="메뉴" aria-expanded={mobileOpen}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button onClick={() => notReady('web.notify')} aria-label="알림" className={iconBtn}><Bell className="h-[18px] w-[18px]" /></button>
          <button onClick={() => notReady('web.i18n')} aria-label="언어" className={iconBtn + ' hidden sm:inline-flex'}><Globe className="h-[18px] w-[18px]" /></button>
          <Link to="/roadmap" className={pillBtn} title="기능 지도">
            <Map className="h-4 w-4" />
            <span className="hidden xl:inline">기능 지도</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className={pillBtn} title="관리자 페이지">
              <Settings className="h-4 w-4" />
              <span className="hidden xl:inline">관리자</span>
            </Link>
          )}
          <span className="mx-1.5 hidden h-5 w-px bg-border sm:block" aria-hidden />
          {user ? (
            <div className="flex items-center gap-1">
              <Link to={isAdmin ? '/admin' : '/mypage'} className="hidden sm:flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-secondary" title={`${user.id} · ${user.org_name}`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-indigo-500 text-xs font-bold text-white">
                  {user.name.slice(0, 1)}
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[13px] font-semibold">{user.name}</span>
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    {isAdmin ? <ShieldCheck className="h-3 w-3" /> : <UserIcon className="h-3 w-3" />}
                    {isAdmin ? '관리자' : user.org_name}
                  </span>
                </span>
              </Link>
              <button onClick={logout} className={iconBtn} aria-label="로그아웃" title="로그아웃">
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </div>
          ) : (
            <Link
              to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/30 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30"
            >
              <LogIn className="h-4 w-4" />
              로그인
            </Link>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t bg-background" aria-label="모바일 메뉴">
          <div className="container max-h-[70vh] overflow-auto py-3">
            <div className="border-b py-2">
              <Link to="/" className="block py-1 font-medium">홈</Link>
            </div>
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
        <div className="hidden lg:block border-t border-border/60">
          <nav className="container flex h-11 items-stretch justify-center gap-8">
            {activeParent.children.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center text-sm text-foreground/65 transition-colors hover:text-foreground',
                    isActive && 'font-semibold text-primary after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary',
                  )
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

const iconBtn =
  'inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground/65 transition-colors hover:bg-secondary hover:text-foreground'
const pillBtn =
  'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground'

/** ThirdEye 심볼 — 그라데이션 사각형 안의 '눈' */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <span className={cn('relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary via-blue-600 to-indigo-600 shadow-sm shadow-primary/30', className)}>
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_60%)]" />
      <Eye className="relative h-[55%] w-[55%] text-white" strokeWidth={2.2} />
    </span>
  )
}
