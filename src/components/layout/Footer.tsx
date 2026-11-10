import { Link } from 'react-router-dom'
import { useNotReady } from '@/components/common/NotReady'
import { BrandMark } from '@/components/layout/Header'

const PARTNERS = ['모비젠', '와이즈넛', '케이웨어', '한국클라우드컴퓨팅연구조합', 'SBSi', '연세대학교 산학협력단']

export function Footer() {
  const notReady = useNotReady()
  return (
    <footer className="mt-20 bg-navy text-white/70">
      <div className="container grid gap-10 py-12 text-sm md:grid-cols-[2.2fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-9 w-9" />
            <div className="leading-tight">
              <p className="text-base font-bold text-white">ThirdEye</p>
              <p className="text-xs text-white/50">서드파티 데이터 포털</p>
            </div>
          </div>
          <p className="max-w-md text-[13px] leading-relaxed text-white/55">
            써드파티 액티브 메타데이터 플랫폼 — 비정형·정형 데이터를 수집하고, 특징을 추출하고, 데이터 사이의 관계를 찾아
            탐색과 패키징까지 이어 줍니다.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PARTNERS.map((p) => (
              <span key={p} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/60">
                {p}
              </span>
            ))}
          </div>
        </div>
        <FooterCol title="데이터" links={[['데이터 검색', '/search'], ['데이터 합치기', '/bundle'], ['데이터셋 현황', '/status']]} />
        <FooterCol title="관리자" links={[['관리자 페이지', '/admin'], ['수집 오류', '/admin/errors'], ['데이터셋 관리', '/admin/datasets']]} />
        <FooterCol
          title="개발자"
          links={[['기능 지도', '/roadmap'], ['OpenAPI 문서', '/docs'], ['개발자 센터', '/developer']]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-wrap items-center gap-x-5 gap-y-2 py-4 text-xs text-white/45">
          <Link to="/policy/terms" className="hover:text-white">이용약관</Link>
          <Link to="/policy/privacy" className="font-semibold text-white/80 hover:text-white">개인정보처리방침</Link>
          <Link to="/policy/data" className="hover:text-white">데이터 이용 정책</Link>
          <Link to="/sitemap" className="hover:text-white">사이트맵</Link>
          <button onClick={() => notReady('web.contact')} className="hover:text-white">연락처</button>
          <span className="ml-auto">써드파티 액티브 메타데이터 플랫폼 (RS-2024-00340834) · 연구개발 프로토타입</span>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  const cls = 'text-white/70 transition-colors hover:text-white'
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/40">{title}</p>
      <ul className="space-y-2">
        {links.map(([label, to]) => (
          <li key={to}>
            {to === '/docs' ? (
              // FastAPI 문서 — 개발 서버(vite)와 배포 nginx가 모두 /docs를 API로 넘긴다
              <a href="/docs" target="_blank" rel="noreferrer" className={cls}>
                {label}
              </a>
            ) : (
              <Link to={to} className={cls}>
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
