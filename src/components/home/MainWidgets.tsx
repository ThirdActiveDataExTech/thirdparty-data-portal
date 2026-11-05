import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Layers, Map, Network, ClipboardCheck } from 'lucide-react'
import { getOverview } from '@/services/adminService'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import { useFavorites } from '@/hooks/useFavorites'
import { useNotReady } from '@/components/common/NotReady'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'

// 메인 위젯 — 참고: 모비젠 DATA CATALOG 메인(유형별 등록 현황 띠 · My 위젯 · 바로가기 카드)
export function TypeStrip() {
  const { data } = useQuery({ queryKey: ['overview'], queryFn: getOverview })
  return (
    <section className="border-y bg-primary/95 text-primary-foreground">
      <div className="container grid grid-cols-3 gap-2 py-5 sm:grid-cols-4 lg:grid-cols-7">
        {data?.by_type.map((t) => (
          <Link key={t.source_type} to={`/search?type=${t.source_type}`} className="rounded-md px-2 py-2 text-center hover:bg-white/10">
            <p className="text-xs opacity-80">{sourceTypeLabel(t.source_type)}</p>
            <p className="text-xl font-bold">{t.datasets}</p>
            <p className="text-[11px] opacity-70">아이템 {t.items.toLocaleString()}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function NoticeStrip() {
  const notReady = useNotReady()
  return (
    <div className="container grid gap-2 pt-6 md:grid-cols-2">
      {[['공지사항', 'support.notice'], ['FAQ', 'support.faq']].map(([l, f]) => (
        <button key={f} onClick={() => notReady(f)} className="flex items-center justify-between rounded-md border bg-card px-4 py-2.5 text-left text-sm hover:border-primary/40">
          <span><b className="mr-3 text-primary">{l}</b><span className="text-muted-foreground">게시판 준비 중</span></span>
          <span className="rounded bg-accent/20 px-1 text-[10px] text-amber-700">준비중</span>
        </button>
      ))}
    </div>
  )
}

export function MyWidgets() {
  const recent = useRecentlyViewed()
  const fav = useFavorites()
  const box = (title: string, to: string, items: { dataset_id: string; title: string }[], empty: string) => (
    <section className="rounded-md border bg-card p-4">
      <div className="mb-2 flex items-center justify-between border-b pb-2">
        <h3 className="font-semibold">{title}</h3>
        <Link to={to} className="text-xs text-primary">더보기 +</Link>
      </div>
      {items.length ? (
        <ul className="space-y-1.5">
          {items.slice(0, 4).map((r) => (
            <li key={r.dataset_id}><Link to={`/catalog/${encodeURIComponent(r.dataset_id)}`} className="line-clamp-1 text-sm hover:text-primary">{r.title}</Link></li>
          ))}
        </ul>
      ) : <p className="text-xs text-muted-foreground">{empty}</p>}
    </section>
  )
  return (
    <div className="container grid gap-4 py-10 md:grid-cols-[1fr_1fr_2fr]">
      {box('최근 본 데이터', '/mypage', recent.items, '아직 본 데이터셋이 없습니다')}
      {box('관심 데이터', '/mypage', fav.items, '상세 화면에서 ♡로 담으세요')}
      <div className="grid gap-3 sm:grid-cols-2">
        <Shortcut to="/bundle" icon={<Layers className="h-5 w-5" />} title="데이터 합치기" desc="활용 목적을 적으면 함께 쓸 데이터셋을 묶어 줍니다" />
        <Shortcut to="/search/category" icon={<Map className="h-5 w-5" />} title="카테고리 트리맵" desc="분류별 데이터 분포를 한눈에" />
        <Shortcut to="/admin/review" icon={<Network className="h-5 w-5" />} title="관계 검토" desc="자동 산출된 데이터셋 관계를 사람이 확정합니다" />
        <Shortcut to="/roadmap" icon={<ClipboardCheck className="h-5 w-5" />} title="기능 지도" desc="연구계획서 기능의 구현 현황" />
      </div>
    </div>
  )
}

function Shortcut({ to, icon, title, desc }: { to: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link to={to} className="group rounded-md bg-gradient-to-br from-primary to-primary/80 p-4 text-primary-foreground transition-transform hover:-translate-y-0.5">
      <div className="flex items-center justify-between">{icon}<ArrowRight className="h-4 w-4 opacity-70 transition-transform group-hover:translate-x-0.5" /></div>
      <p className="mt-2 font-semibold">{title}</p>
      <p className="mt-0.5 text-xs opacity-85">{desc}</p>
    </Link>
  )
}
