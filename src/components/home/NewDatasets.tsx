import { Link } from 'react-router-dom'
import { useDatasetList } from '@/hooks/useDatasets'
import { Badge } from '@/components/ui/badge'
import { DATA_TYPE_LABEL } from '@/types/dataset'

export function NewDatasets() {
  // 외부 포털 연합분은 뺀다 — 한 번에 수십 건씩 들어와 우리 수집 데이터를 밀어낸다(결정 2026-11-05)
  const { data } = useDatasetList({ sort: 'created_at', limit: 6, excludeSourceType: 'external_catalog' })

  return (
    <section className="container py-12">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold">신규데이터</h2>
        <Link to="/search" className="text-sm text-primary font-medium">
          전체 보기 →
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.items.map((d) => (
          <Link
            key={d.dataset_id}
            to={`/catalog/${encodeURIComponent(d.dataset_id)}`}
            className="rounded-lg border bg-card p-4 hover:border-primary/50 transition-colors"
          >
            <div className="flex flex-wrap gap-1.5 mb-2">
              <Badge variant="secondary">{DATA_TYPE_LABEL[d.dataType]}</Badge>
              {d.category[0] && <Badge variant="outline">{d.category[0]}</Badge>}
            </div>
            <h3 className="font-semibold text-sm line-clamp-1">{d.title}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{d.description}</p>
            <p className="text-xs text-muted-foreground mt-3">{d.created_at.slice(0, 10)}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
