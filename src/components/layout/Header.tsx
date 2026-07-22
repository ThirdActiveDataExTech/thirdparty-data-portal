import { Link, NavLink, useLocation } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/constants'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { cn } from '@/lib/utils'

// 전 화면 공통 Header: [로고] | [메인 메뉴] | [로그인정보 · 마이페이지]
// 하위 메뉴가 있는 항목(게시판)은 클릭(활성) 시 하단에 2단 메뉴 표시
export function Header() {
  const user = useCurrentUser()
  const location = useLocation()

  const boardItem = NAV_ITEMS.find((item) => item.children?.length)
  const boardPathActive = location.pathname.startsWith('/board')
  const showSubmenu = Boolean(boardItem?.children) && boardPathActive

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            TE
          </span>
          <span className="text-lg font-bold tracking-tight text-primary">ThirdEye</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 h-full">
          {NAV_ITEMS.map((item) => {
            const hasChildren = Boolean(item.children?.length)

            if (hasChildren) {
              return (
                <NavLink
                  key={item.path}
                  to={item.children![0].path}
                  className={cn(
                    'relative flex h-10 items-center px-4 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground',
                    boardPathActive &&
                      'text-primary font-semibold border border-primary border-b-[3px] border-b-primary'
                  )}
                >
                  {item.label}
                </NavLink>
              )
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center px-4 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground',
                    isActive && 'text-primary font-semibold'
                  )
                }
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <span className="hidden sm:inline text-sm text-muted-foreground">{user.name}</span>
          <Link
            to="/mypage"
            className="flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-foreground"
          >
            <UserRound className="h-4 w-4" />
            마이페이지
          </Link>
        </div>
      </div>

      {showSubmenu && boardItem?.children && (
        <div className="border-t bg-background">
          <nav className="container flex h-11 items-center justify-center gap-10">
            {boardItem.children.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={({ isActive }) =>
                  cn(
                    'text-sm text-foreground/70 transition-colors hover:text-foreground',
                    isActive && 'text-primary font-medium'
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
