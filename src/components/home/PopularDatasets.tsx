import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { usePopularDatasets } from '@/hooks/useUsage'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { SectionHeading } from '@/components/common/SectionHeading'
import { SourceTypeIcon } from '@/components/dataset/SourceTypeIcon'

const DAYS = 30
const LIMIT = 6

/**
 * 많이 본 데이터 — 최근 30일 상세 조회를 본 사람 수 순으로 보여 준다(src/api/usage.py popular).
 * 활용 기록이 아직 준비되지 않았거나(available=false) 기록이 없으면 구역 전체를 숨긴다.
 */
export function PopularDatasets() {
  const { data } = usePopularDatasets(DAYS, LIMIT, 'view')
  const items = data?.available ? data.items : []
  if (!items.length) return null

  return (
    <section className="container pb-6 pt-14">
      <SectionHeading eyebrow="Most viewed" title="많이 본 데이터" desc={`최근 ${DAYS}일 동안 많은 사람이 살펴본 데이터셋입니다.`} />
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((d, i) => (
          <li key={d.dataset_id}>
            <Link
              to={`/catalog/${encodeURIComponent(d.dataset_id)}`}
              className="surface surface-hover group flex items-center gap-4 px-5 py-4"
            >
              <span
                className={`font-num w-6 shrink-0 text-center text-xl font-bold ${i < 3 ? 'text-primary' : 'text-muted-foreground/60'}`}
                aria-label={`${i + 1}위`}
              >
                {i + 1}
              </span>
              <SourceTypeIcon type={d.source_type} />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 font-semibold group-hover:text-primary">{d.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {[sourceTypeLabel(d.source_type), d.publisher].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="shrink-0 text-right text-xs text-muted-foreground">
                <p>
                  <span className="font-num text-sm font-semibold text-foreground">{(d.users ?? 0).toLocaleString()}</span>명
                </p>
                <p className="mt-0.5">조회 {(d.events ?? 0).toLocaleString()}회</p>
              </div>
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary sm:block" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
