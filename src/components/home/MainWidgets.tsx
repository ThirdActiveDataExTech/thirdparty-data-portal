import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Layers, Map, Network, ClipboardCheck } from 'lucide-react'
import { getOverview } from '@/services/adminService'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import { useFavorites } from '@/hooks/useFavorites'
import { useNotReady } from '@/components/common/NotReady'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { SectionHeading } from '@/components/common/SectionHeading'
import { SourceTypeIcon } from '@/components/dataset/SourceTypeIcon'

// 메인 위젯 — 참고: 모비젠 DATA CATALOG 메인(유형별 등록 현황 띠 · My 위젯 · 바로가기 카드)
export function TypeStrip() {
  const { data } = useQuery({ queryKey: ['overview'], queryFn: getOverview })
  if (!data?.by_type.length) return null
  return (
    // 히어로 아래로 살짝 겹쳐 올라오는 유형 카드
    <section className="container relative z-10 -mt-14">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {data.by_type.map((t) => (
          <Link
            key={t.source_type}
            to={`/search?type=${t.source_type}`}
            className="surface surface-hover group flex flex-col gap-3 p-4"
          >
            <div className="flex items-center justify-between">
              <SourceTypeIcon type={t.source_type} />
              <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-muted-foreground">{sourceTypeLabel(t.source_type)}</p>
              <p className="mt-0.5 flex items-baseline gap-1">
                <span className="font-num text-2xl font-bold tracking-tight">{t.datasets}</span>
                <span className="text-xs text-muted-foreground">데이터셋</span>
              </p>
              {/* 외부 포털은 메타데이터만 연계해 아이템이 없다 — '아이템 0'은 고장처럼 보인다 */}
              <p className="mt-1 text-xs text-muted-foreground">
                {t.source_type === 'external_catalog' ? '메타데이터 연계' : `아이템 ${t.items.toLocaleString()}건`}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function NoticeStrip() {
  const notReady = useNotReady()
  return (
    <div className="container grid gap-3 pt-6 md:grid-cols-2">
      {[['공지사항', 'support.notice'], ['FAQ', 'support.faq']].map(([l, f]) => (
        <button key={f} onClick={() => notReady(f)} className="surface flex items-center justify-between px-5 py-3 text-left text-sm transition-colors hover:border-primary/30">
          <span><b className="mr-3 text-primary">{l}</b><span className="text-muted-foreground">게시판 준비 중</span></span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200">준비중</span>
        </button>
      ))}
    </div>
  )
}

export function MyWidgets() {
  const recent = useRecentlyViewed()
  const fav = useFavorites()
  const box = (title: string, to: string, items: { dataset_id: string; title: string }[], empty: string) => (
    <div className="surface p-5">
      <div className="mb-3 flex items-center justify-between border-b border-border/60 pb-3">
        <h3 className="font-semibold">{title}</h3>
        <Link to={to} className="text-xs font-medium text-primary">더 보기</Link>
      </div>
      {items.length ? (
        <ul className="space-y-1.5">
          {items.slice(0, 4).map((r) => (
            <li key={r.dataset_id}><Link to={`/catalog/${encodeURIComponent(r.dataset_id)}`} className="line-clamp-1 text-sm hover:text-primary">{r.title}</Link></li>
          ))}
        </ul>
      ) : <p className="text-xs text-muted-foreground">{empty}</p>}
    </div>
  )
  return (
    <section className="container pb-16 pt-10">
      <SectionHeading eyebrow="Quick links" title="바로가기" desc="자주 쓰는 기능으로 바로 이동합니다." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Shortcut to="/bundle" icon={<Layers className="h-5 w-5" />} title="데이터 합치기" desc="활용 목적을 적으면 함께 쓸 데이터셋을 묶어 줍니다" />
        <Shortcut to="/search/category" icon={<Map className="h-5 w-5" />} title="카테고리 트리맵" desc="분류별 데이터 분포를 한눈에 봅니다" />
        <Shortcut to="/admin/review" icon={<Network className="h-5 w-5" />} title="관계 검토" desc="자동으로 찾은 데이터셋 관계를 관리자가 확정합니다" />
        <Shortcut to="/roadmap" icon={<ClipboardCheck className="h-5 w-5" />} title="기능 지도" desc="연구개발계획서 기능의 구현 현황을 봅니다" />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {box('최근 본 데이터', '/mypage', recent.items, '아직 본 데이터셋이 없습니다.')}
        {box('관심 데이터', '/mypage', fav.items, '상세 화면에서 ♡ 관심을 누르면 여기에 모입니다.')}
      </div>
    </section>
  )
}

function Shortcut({ to, icon, title, desc }: { to: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link to={to} className="surface surface-hover group flex flex-col p-5">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-indigo-500 text-white shadow-sm shadow-primary/30">
          {icon}
        </span>
        <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      <p className="mt-4 font-semibold group-hover:text-primary">{title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{desc}</p>
    </Link>
  )
}
