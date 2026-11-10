import { Link } from 'react-router-dom'
import { useDatasetList } from '@/hooks/useDatasets'
import { Badge } from '@/components/ui/badge'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import { SourceTypeIcon } from '@/components/dataset/SourceTypeIcon'
import { SectionHeading } from '@/components/common/SectionHeading'

export function NewDatasets() {
  // 외부 포털 연합분은 뺀다 — 한 번에 수십 건씩 들어와 우리 수집 데이터를 밀어낸다(결정 2026-11-05)
  const { data } = useDatasetList({ sort: 'created_at', limit: 6, excludeSourceType: 'external_catalog' })

  return (
    <section className="container pb-6 pt-14">
      <SectionHeading eyebrow="New datasets" title="새로 등록된 데이터" desc="최근 수집을 시작한 데이터셋입니다." action={{ label: '전체 보기', to: '/search' }} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.items.map((d) => (
          <Link
            key={d.dataset_id}
            to={`/catalog/${encodeURIComponent(d.dataset_id)}`}
            className="surface surface-hover group flex flex-col p-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <SourceTypeIcon type={d.dataType} />
              <Badge variant="secondary">{DATA_TYPE_LABEL[d.dataType]}</Badge>
              {d.category[0] && <Badge variant="outline">{d.category[0]}</Badge>}
            </div>
            <h3 className="line-clamp-1 font-semibold group-hover:text-primary">{d.title}</h3>
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{d.description}</p>
            <p className="mt-auto border-t border-border/60 pt-3 text-xs text-muted-foreground">
              {d.item_count != null && <>아이템 {d.item_count.toLocaleString()}건 · </>}등록 {d.created_at.slice(0, 10)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}
