import { Link } from 'react-router-dom'
import { useNotReady } from '@/components/common/NotReady'

export function Footer() {
  const notReady = useNotReady()
  return (
    <footer className="mt-16 border-t bg-secondary/30">
      <div className="container grid gap-6 py-8 text-sm md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="space-y-2">
          <p className="font-bold text-primary">ThirdEye 서드파티 데이터 포털</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            써드파티 액티브 메타데이터 플랫폼 — 비정형·정형 데이터의 수집·특징 추출·관계 분석·탐색·패키징.
            <br />
            모비젠 · 와이즈넛 · 케이웨어 · 한국클라우드컴퓨팅연구조합 · SBSi · 연세대학교 산학협력단
          </p>
        </div>
        <FooterCol title="데이터" links={[['데이터 검색', '/search'], ['데이터 합치기', '/bundle'], ['데이터셋 현황', '/status']]} />
        <FooterCol title="운영" links={[['수집 현황', '/admin/collection'], ['관계 검토', '/admin/review'], ['검색 평가', '/admin/labeling']]} />
        <FooterCol
          title="개발자"
          links={[['기능 지도', '/roadmap'], ['OpenAPI 문서', '/docs'], ['개발자 센터', '/developer']]}
        />
      </div>
      <div className="border-t">
        <div className="container flex flex-wrap items-center gap-x-5 gap-y-1 py-3 text-xs text-muted-foreground">
          <Link to="/policy/terms" className="hover:text-foreground">이용약관</Link>
          <Link to="/policy/privacy" className="font-semibold text-foreground hover:underline">개인정보처리방침</Link>
          <Link to="/policy/data" className="hover:text-foreground">데이터 이용 정책</Link>
          <Link to="/sitemap" className="hover:text-foreground">사이트맵</Link>
          <button onClick={() => notReady('web.contact')} className="hover:text-foreground">연락처</button>
          <span className="ml-auto">써드파티 액티브 메타데이터 플랫폼 (RS-2024-00340834) · 연구개발 프로토타입</span>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted-foreground">{title}</p>
      <ul className="space-y-1">
        {links.map(([label, to]) => (
          <li key={to}>
            {to === '/docs' ? (
              // FastAPI 문서는 포털 바깥(백엔드)이다
              <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer" className="hover:text-primary">
                {label}
              </a>
            ) : (
              <Link to={to} className="hover:text-primary">
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
