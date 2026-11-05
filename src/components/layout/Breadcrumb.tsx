import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const LABELS: Record<string, string> = {
  search: '데이터 검색',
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
  mypage: 'My Catalog',
  support: '고객 지원',
  help: 'FAQ',
  request: '데이터 요청',
  share: '활용 사례',
  synonym: '카탈로그 동의어',
  standard: '카탈로그 표준',
  shopping_insight: '쇼핑인사이트',
  persona_insight: '페르소나인사이트',
  video: 'YouTube',
  news: '네이버 뉴스',
  blog: '네이버 블로그',
  graph: '관계 지도',
  category: '카테고리 트리맵',
  bundle: '데이터 합치기',
  admin: '운영 관리',
  collection: '수집 현황',
  review: '관계 검토',
  labeling: '검색 평가',
  pipelines: '파이프라인',
  integrations: '연계 관리',
  quality: '품질·배포',
  roadmap: '기능 지도',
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
        const label = LABELS[seg] ?? (decodeURIComponent(seg).startsWith('urn:') ? '상세' : isLast ? '상세' : seg)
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
