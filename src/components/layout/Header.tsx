import { Link, NavLink, useLocation } from 'react-router-dom'
import { Map, ShieldCheck, LogIn } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/constants'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useNotReady } from '@/components/common/NotReady'
import { cn } from '@/lib/utils'

// [로고] | [메인 메뉴] | [기능 지도 · 사용자]
// 하위 메뉴가 있는 항목(운영 관리·게시판)은 그 경로에 있을 때 2단 메뉴를 펼친다.
export function Header() {
  const user = useCurrentUser()
  const notReady = useNotReady()
  const location = useLocation()
  const activeParent = NAV_ITEMS.find((i) => i.children?.length && location.pathname.startsWith(i.path))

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
          <Link to="/roadmap" className="flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground">
            <Map className="h-4 w-4" />
            <span className="hidden sm:inline">기능 지도</span>
          </Link>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            {user.name}
          </span>
          <button
            onClick={() => notReady('common.auth')}
            className="flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground"
          >
            <LogIn className="h-4 w-4" />
            <span className="hidden sm:inline">로그인</span>
          </button>
        </div>
      </div>

      {activeParent?.children && (
        <div className="border-t bg-background">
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
