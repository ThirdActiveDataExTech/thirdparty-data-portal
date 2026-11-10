import { useDatasetItems } from '@/hooks/useDatasets'
import type { Dataset } from '@/types/dataset'
import { PlannedSection } from '@/components/common/NotReady'

// 유형별로 사람이 보고 싶은 열만 고른다. 원본 테이블은 열이 27개까지 된다.
const COLUMNS: Record<string, [string, string][]> = {
  video: [['title', '제목'], ['channel_title', '채널'], ['published_at', '게시일'], ['duration', '길이'], ['initial_view_count', '조회수'], ['has_transcript', '자막']],
  news: [['title', '제목'], ['publisher', '언론사'], ['published_at', '게시일'], ['has_content', '본문'], ['search_keyword', '검색어']],
  blog: [['title', '제목'], ['blogger_name', '작성자'], ['published_at', '게시일'], ['has_content', '본문'], ['search_keyword', '검색어']],
}

const LINK: Record<string, (r: Record<string, unknown>) => string | null> = {
  video: (r) => (r.video_id ? `https://www.youtube.com/watch?v=${r.video_id}` : null),
  news: (r) => (r.article_url as string) ?? null,
  blog: (r) => (r.post_url as string) ?? null,
}

export function PreviewTab({ dataset }: { dataset: Dataset }) {
  const { data, isLoading, error } = useDatasetItems(dataset.dataset_id, 20)

  if (dataset.dataType === 'structured') return <PlannedSection feature="search.structured" title="정형 데이터 미리보기" />
  if (isLoading) return <p className="py-10 text-center text-sm text-muted-foreground">불러오는 중...</p>
  if (error) return <p className="py-10 text-center text-sm text-destructive">불러오지 못했습니다: {(error as Error).message}</p>
  if (!data || data.items.length === 0)
    return (
      <div className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">
        {data?.reason ?? '아이템이 없습니다.'}
        {dataset.dataType === 'external_catalog' && (
          <p className="mt-2 text-xs">외부 포털에서는 메타데이터만 연계해 옵니다. 원본은 원천 포털에서 확인해 주세요.</p>
        )}
      </div>
    )

  const cols =
    COLUMNS[dataset.dataType]?.filter(([c]) => data.columns.includes(c)) ??
    data.columns.filter((c) => !['id', 'dataset_id'].includes(c)).slice(0, 6).map((c) => [c, c] as [string, string])
  const link = LINK[dataset.dataType]

  return (
    <div className="space-y-2">
      <PlannedSection feature="w1.fileTime" title="파일 시점 선택·비교 (정형)" />
      <p className="text-xs text-muted-foreground" title={data.table ?? undefined}>
        {data.items.length}건 미리보기 (전체 {dataset.item_count?.toLocaleString() ?? '—'}건)
      </p>
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>
              {cols.map(([, label]) => (
                <th key={label} className="whitespace-nowrap px-3 py-2 font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.items.map((row, i) => (
              <tr key={i} className="border-t align-top">
                {cols.map(([c], j) => {
                  const v = fmt(row[c])
                  const href = j === 0 && link ? link(row) : null
                  return (
                    <td key={c} className={`px-3 py-2 ${j === 0 ? 'min-w-[260px]' : 'whitespace-nowrap'}`}>
                      {href ? (
                        <a href={href} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline">
                          {v}
                        </a>
                      ) : (
                        v
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function fmt(v: unknown): string {
  if (v == null || v === '') return '—'
  if (typeof v === 'boolean') return v ? '있음' : '없음'
  if (typeof v === 'number') return v.toLocaleString()
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return v.slice(0, 10)
  if (Array.isArray(v)) return v.join(', ')
  const s = String(v)
  return s.length > 120 ? s.slice(0, 120) + '…' : s
}
