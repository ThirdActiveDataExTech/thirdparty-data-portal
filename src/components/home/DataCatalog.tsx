import { Link } from 'react-router-dom'
import { TAXONOMY } from '@/lib/constants'
import { useFacets } from '@/hooks/useCatalog'
import { CategoryPending } from '@/components/status/CategoryPending'
import { SectionHeading } from '@/components/common/SectionHeading'

// 공통 분류 대분류 7 — 실제 분류표 그대로. 건수는 데이터에서 센다.
// 아직 데이터셋이 없는 분류도 보여 준다(무엇이 비어 있는지가 곧 정보다).
// 단, 분류가 하나도 확정되지 않았으면(분류 재정비 중) 0만 늘어놓지 않고 안내를 보인다.
export function DataCatalog() {
  const { data: facets, isLoading } = useFacets()
  const count = new Map((facets?.categories ?? []).map((f) => [f.value, f.count]))
  const total = (facets?.categories ?? []).reduce((s, f) => s + f.count, 0)
  const majors = Object.keys(TAXONOMY)

  return (
    <section className="border-y border-border/60 bg-white py-16">
      <div className="container">
        <SectionHeading center eyebrow="Data catalog" title="분야별 데이터 카탈로그" desc="공통 분류 대분류 7개 · 중분류 76개 기준으로 데이터를 정리합니다." />
        {isLoading ? (
          <div className="h-32" />
        ) : total === 0 ? (
          <div className="max-w-3xl mx-auto">
            <CategoryPending />
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {majors.map((m) => (
                <span key={m} className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
                  {m}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 max-w-5xl mx-auto">
            {Object.entries(TAXONOMY).map(([major, minors]) => {
              const n = count.get(major) ?? 0
              return (
                <Link
                  key={major}
                  to={`/search?category=${encodeURIComponent(major)}`}
                  className={`rounded-xl border bg-card p-4 text-center transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm ${
                    n === 0 ? 'opacity-60' : ''
                  }`}
                >
                  <p className="font-semibold">{major}</p>
                  <p className="mt-1 text-lg font-bold text-primary">{n}</p>
                  <p className="text-[11px] text-muted-foreground line-clamp-2">{minors.slice(0, 3).join(' · ')}</p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
