import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

export const LABELS: Record<string, string> = {
  search: '데이터 검색',
  catalog: '데이터셋 조회',
  datasets: '데이터셋 목록',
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
  my: 'My Catalog',
  register: '데이터 등록',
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
  sitemap: '사이트맵',
  policy: '정책',
  terms: '이용약관',
  privacy: '개인정보처리방침',
  data: '데이터 이용 정책',
  inquiry: '1:1 문의',
  developer: '개발자 센터',
  login: '로그인',
  usage: '활용 현황',
  errors: '수집 오류',
  system: '시스템 관리',
  indicators: '성능지표',
  category: '카테고리 트리맵',
  bundle: '데이터 합치기',
  admin: '관리자',
  collection: '수집 현황',
  review: '관계 검토',
  labeling: '검색 평가',
  pipelines: '파이프라인',
  integrations: '연계 관리',
  quality: '품질·배포',
  roadmap: '기능 지도',
}

/** `root`를 주면 그 경로를 첫 칸으로 삼는다 — 관리자 페이지는 `/admin`이 뿌리다 */
export function Breadcrumb({ root }: { root?: { label: string; path: string } }) {
  const location = useLocation()
  const base = root?.path.split('/').filter(Boolean) ?? []
  const segments = location.pathname.split('/').filter(Boolean).slice(base.length)

  if (segments.length === 0 && !root) return null

  return (
    <div className="container flex items-center gap-1.5 py-3.5 text-[13px] text-muted-foreground">
      <Link to={root?.path ?? '/'} className="inline-flex items-center gap-1 hover:text-foreground">
        {!root && <Home className="h-3.5 w-3.5" />}
        {root?.label ?? '홈'}
      </Link>
      {segments.map((seg, idx) => {
        const path = '/' + [...base, ...segments.slice(0, idx + 1)].join('/')
        const isLast = idx === segments.length - 1
        const label = LABELS[seg] ?? (decodeURIComponent(seg).startsWith('urn:') ? '상세' : isLast ? '상세' : seg)
        return (
          <span key={path} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            {isLast ? (
              <span className="font-semibold text-foreground">{label}</span>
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

/** 현재 경로의 마지막 의미 있는 라벨 — 브라우저 탭 제목에 쓴다 */
export function pageLabel(pathname: string): string {
  const segs = pathname.split('/').filter(Boolean)
  for (let i = segs.length - 1; i >= 0; i--) {
    const l = LABELS[segs[i]]
    if (l) return l
  }
  return segs.length ? '상세' : ''
}
