import { StatusSection } from '@/components/status/StatusSection'
import { CategoryBarChart } from '@/components/status/CategoryBarChart'
import { PlatformBubbleChart } from '@/components/status/PlatformBubbleChart'
import { PopularDatasetsTable } from '@/components/status/PopularDatasetsTable'
import { CategoryTreemap } from '@/components/status/CategoryTreemap'
import { PlannedSection } from '@/components/common/NotReady'
import { useStatusStats } from '@/hooks/useCatalog'
import { CATEGORIES } from '@/lib/constants'
import { DATA_TYPE_LABEL, toDataType } from '@/types/dataset'

const COLORS = ['#5BA3E0', '#2BB8A8', '#8B7BC8', '#E88B4A', '#5A6FBF', '#5CB87A', '#F0A070']

// 전부 실측이다(/v1/console/stats). 목업은 고정 숫자(공공·행정 24,800건 …)였다.
export function DatasetStatusPage() {
  const { data, isLoading, error } = useStatusStats()
  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (error || !data) return <div className="container py-16 text-center text-destructive">불러오지 못했습니다</div>

  const byCat = new Map(data.by_category.map((c) => [c.category, c]))
  const t = data.totals

  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <h1 className="text-xl font-bold">데이터셋 현황</h1>
        <p className="mt-1 text-sm text-muted-foreground">분류·플랫폼별 연계 현황 — 실데이터 기준</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['데이터셋', t.datasets, '개'], ['아이템', t.items, '건'], ['연계 플랫폼', t.platforms, '곳'], ['데이터셋 관계', t.relations, '건']].map(([l, v, u]) => (
          <div key={l as string} className="rounded-md border bg-card p-4">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="mt-1 text-2xl font-bold text-primary">{(v as number).toLocaleString()}<span className="ml-0.5 text-sm font-normal text-muted-foreground">{u}</span></p>
          </div>
        ))}
      </div>

      <StatusSection title="카테고리 트리맵" description="면적이 아이템 수입니다. 누르면 그 분류로 검색합니다. 분류가 확정된 데이터셋만 셉니다.">
        <CategoryTreemap items={data.by_category.map((c) => ({
          key: c.category, label: c.category, value: c.items, sub: `데이터셋 ${c.datasets}개`,
          to: `/search?category=${encodeURIComponent(c.category)}`,
        }))} />
      </StatusSection>

      <StatusSection title="데이터 분류별 연계 현황" description="공통 분류 대분류 7개 기준 데이터셋 수. 0인 분류도 보여 줍니다 — 무엇이 비어 있는지가 곧 정보입니다.">
        <CategoryBarChart data={CATEGORIES.map((c, i) => ({ category: c, count: byCat.get(c)?.datasets ?? 0, color: COLORS[i % COLORS.length] }))} />
      </StatusSection>

      <StatusSection title="플랫폼별 연계 현황" description="원천 플랫폼별 데이터셋 수. 외부 포털 연합분은 메타데이터만 받아 아이템이 0입니다.">
        <PlatformBubbleChart data={data.by_platform.map((p) => ({ id: p.platform, name: p.platform, count: p.datasets }))} />
      </StatusSection>

      <StatusSection title="아이템이 많은 데이터셋" description="조회수를 기록하지 않아 '인기 데이터셋'을 만들 수 없습니다. 아이템 수 상위로 대신합니다.">
        <PopularDatasetsTable data={data.top_by_items.map((d) => ({
          dataset_id: d.dataset_id, title: `${d.title} · ${DATA_TYPE_LABEL[toDataType(d.source_type)]}`,
          created_at: d.created_at.slice(0, 10), note: `${(d.item_count ?? 0).toLocaleString()}건`,
        }))} />
      </StatusSection>

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="status.popular" />
        <PlannedSection feature="status.trend" />
      </div>
    </div>
  )
}
