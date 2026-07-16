import { Link, NavLink } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/constants'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { cn } from '@/lib/utils'

// 전 화면 공통 Header: [로고] | [데이터셋 검색 · 데이터셋 관리] | [로그인정보 · 마이페이지]
export function Header() {
  const user = useCurrentUser()

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            TE
          </span>
          <span className="text-lg font-bold tracking-tight text-primary">ThirdEye</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'text-sm font-medium text-foreground/70 transition-colors hover:text-foreground',
                  isActive && 'text-primary font-semibold'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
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
    </header>
  )
}
