import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import type { SearchResult } from '@/types/dataset'

export function SearchResultCard({ dataset }: { dataset: SearchResult }) {
  return (
    <Link
      to={`/catalog/${dataset.dataset_id}`}
      className="block rounded-md border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-secondary/40"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">{DATA_TYPE_LABEL[dataset.dataType]}</Badge>
          {dataset.subjects.map((s) => (
            <Badge key={s} variant="outline">
              {s}
            </Badge>
          ))}
          {dataset.similarityScore !== undefined && (
            <Badge variant="default">유사도 {dataset.similarityScore}%</Badge>
          )}
        </div>
        <Bookmark className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>

      <h3 className="mt-2 font-semibold leading-snug">{dataset.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{dataset.description}</p>

      <div className="mt-3 flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
        <span>발행기관: {dataset.publisher}</span>
        <span>등록일: {dataset.created_at.slice(0, 10)}</span>
      </div>
    </Link>
  )
}
