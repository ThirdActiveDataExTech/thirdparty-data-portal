import { Link } from 'react-router-dom'
import { ExternalLink, Sparkles } from 'lucide-react'
import type { ItemHit } from '@/services/searchService'
import { RankChips } from '@/components/search/SearchResultCard'

// 콘텐츠(영상·기사·글) 검색 결과. 원문은 새 창으로, 속한 데이터셋은 포털 안으로.
export function ItemResultCard({ item, rank }: { item: ItemHit; rank: number }) {
  return (
    <div className="flex gap-4 rounded-md border bg-card p-4">
      {item.thumbnail_url && (
        <img src={item.thumbnail_url} alt="" loading="lazy" className="h-20 w-32 shrink-0 rounded object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <a
            href={item.url ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="font-semibold leading-snug hover:text-primary"
          >
            <span className="mr-1.5 text-primary">#{rank}</span>
            {item.title}
            <ExternalLink className="ml-1 inline h-3 w-3 text-muted-foreground" />
          </a>
          <RankChips vec={item.vec_rank} kw={item.kw_rank} />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {item.byline ?? '—'} · {item.published_at ? item.published_at.slice(0, 10) : '날짜 없음'}
        </p>
        {item.ai_summary ? (
          <div className="mt-2 rounded bg-secondary/50 px-2.5 py-1.5 text-sm">
            <span className="mr-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-primary">
              <Sparkles className="h-3 w-3" />
              AI 요약
            </span>
            {item.ai_summary}
          </div>
        ) : (
          item.description && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{item.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {item.ai_keywords.slice(0, 6).map((k) => (
            <span key={k} className="rounded bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground">
              #{k}
            </span>
          ))}
          {item.dataset_id && (
            <Link
              to={`/catalog/${encodeURIComponent(item.dataset_id)}`}
              className="ml-auto text-xs text-primary hover:underline"
            >
              데이터셋: {item.dataset_title ?? item.dataset_id} →
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
