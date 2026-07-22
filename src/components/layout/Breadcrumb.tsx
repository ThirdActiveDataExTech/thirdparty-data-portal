import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const LABELS: Record<string, string> = {
  search: '데이터셋 검색',
  catalog: '데이터셋 조회',
  datasets: '데이터셋 관리',
  new: '데이터셋 추가',
  structured: '정형데이터',
  unstructured: '비정형데이터',
  youtube: 'YouTube',
  'naver-news': '네이버 뉴스',
  edit: '수정',
  status: '데이터셋 현황',
  board: '게시판',
  notices: '공지사항',
  inquiries: '문의사항',
  mypage: '마이페이지',
}

export function Breadcrumb() {
  const location = useLocation()
  const segments = location.pathname.split('/').filter(Boolean)

  if (segments.length === 0) return null

  return (
    <div className="container flex items-center gap-1.5 py-3 text-sm text-muted-foreground">
      <Link to="/" className="hover:text-foreground">
        Home
      </Link>
      {segments.map((seg, idx) => {
        const path = '/' + segments.slice(0, idx + 1).join('/')
        const isLast = idx === segments.length - 1
        const label = LABELS[seg] ?? (isLast ? '상세' : seg)
        return (
          <span key={path} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5" />
            {isLast ? (
              <span className="text-foreground font-medium">{label}</span>
            ) : (
              <Link to={path} className="hover:text-foreground">
                {label}
              </Link>
            )}
          </span>
        )
      })}
    </div>
  )
}
