import { Link } from 'react-router-dom'
import { TAXONOMY } from '@/lib/constants'
import { useFacets } from '@/hooks/useCatalog'

// 공통 분류 대분류 7 — 실제 분류표 그대로. 건수는 데이터에서 센다.
// 아직 데이터셋이 없는 분류도 보여 준다(무엇이 비어 있는지가 곧 정보다).
export function DataCatalog() {
  const { data: facets } = useFacets()
  const count = new Map((facets?.categories ?? []).map((f) => [f.value, f.count]))

  return (
    <section className="bg-secondary/40 py-12">
      <div className="container">
        <h2 className="text-xl font-bold text-center mb-1">데이터 카탈로그</h2>
        <p className="text-center text-xs text-muted-foreground mb-6">공통 분류 대분류 7 · 중분류 76</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 max-w-5xl mx-auto">
          {Object.entries(TAXONOMY).map(([major, minors]) => {
            const n = count.get(major) ?? 0
            return (
              <Link
                key={major}
                to={`/search?category=${encodeURIComponent(major)}`}
                className={`rounded-xl border bg-card p-4 text-center transition-colors hover:border-primary/50 ${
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
      </div>
    </section>
  )
}
