import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import type { SearchResult } from '@/types/dataset'
import { rememberDataset } from '@/hooks/useRecentlyViewed'
import { SourceTypeIcon } from '@/components/dataset/SourceTypeIcon'
import { platformLabel } from '@/lib/labels'

export function SearchResultCard({ dataset }: { dataset: SearchResult }) {
  const ranked = dataset.searchRank !== undefined
  return (
    <Link
      to={`/catalog/${encodeURIComponent(dataset.dataset_id)}`}
      onClick={() => rememberDataset({ dataset_id: dataset.dataset_id, title: dataset.title, dataType: dataset.dataType })}
      className="block rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {ranked && <Badge variant="default">#{dataset.searchRank}</Badge>}
          <SourceTypeIcon type={dataset.dataType} size="sm" />
          <Badge variant="secondary">{DATA_TYPE_LABEL[dataset.dataType]}</Badge>
          {dataset.category.slice(0, 2).map((c) => (
            <Badge key={c} variant="outline">
              {c}
            </Badge>
          ))}
        </div>
        {ranked && <RankChips vec={dataset.vecRank} kw={dataset.kwRank} />}
      </div>

      <h3 className="mt-2 font-semibold leading-snug">{dataset.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{dataset.description}</p>

      {dataset.keywords.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {dataset.keywords.slice(0, 6).map((k) => (
            <span key={k} className="rounded bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground">
              #{k}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs text-muted-foreground">
        <span>
          발행기관: {dataset.publisher || '—'}
          {dataset.source && dataset.source !== dataset.publisher && <> · 원천: {platformLabel(dataset.source)}</>}
        </span>
        <span>
          {dataset.dataType === 'external_catalog'
            ? <>메타데이터 연계 · </>
            : dataset.item_count != null && <>아이템 {dataset.item_count.toLocaleString()}건 · </>}
          등록일 {dataset.created_at.slice(0, 10)}
        </span>
      </div>
    </Link>
  )
}

/** 두 채널이 각각 몇 위로 올렸는가 — 왜 이 결과가 나왔는지의 근거다 */
export function RankChips({ vec, kw }: { vec?: number | null; kw?: number | null }) {
  return (
    <div className="flex shrink-0 gap-1 text-[11px]" title="하이브리드 검색: 두 채널 순위를 RRF로 결합">
      <span className={`rounded px-1.5 py-0.5 ${vec ? 'bg-blue-50 text-blue-700' : 'bg-muted text-muted-foreground'}`}>
        의미 {vec ? `${vec}위` : '—'}
      </span>
      <span className={`rounded px-1.5 py-0.5 ${kw ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
        키워드 {kw ? `${kw}위` : '—'}
      </span>
    </div>
  )
}
