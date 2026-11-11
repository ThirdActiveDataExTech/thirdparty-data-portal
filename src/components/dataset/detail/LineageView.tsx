import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { getLineage } from '@/services/datasetService'
import { runStatusLabel } from '@/lib/labels'

const t = (v?: string | null) => (v ? v.slice(0, 16).replace('T', ' ') : '—')
const isUrl = (v: string | null) => !!v && /^https?:\/\//.test(v)

/** 리니지(C5) — 원천에서 제공까지 거친 단계. 새로 기록하지 않고 이미 쌓인 기록을 모아 보여 준다 */
export function LineageView({ datasetId }: { datasetId: string }) {
  const { data, isLoading, error } = useQuery({ queryKey: ['lineage', datasetId], queryFn: () => getLineage(datasetId), staleTime: 60_000 })
  if (isLoading) return <p className="text-sm text-muted-foreground">리니지를 불러오는 중입니다...</p>
  if (error || !data) return <p className="text-sm text-muted-foreground">리니지를 불러오지 못했습니다.</p>
  return (
    <div className="space-y-4">
      <ol className="grid gap-2 lg:grid-cols-5" aria-label="데이터 리니지 단계">
        {data.stages.map((s, i) => (
          <li key={s.key} className="relative rounded-md border bg-card p-3">
            <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-primary">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/10 text-[10px]">{i + 1}</span>{s.label}
            </p>
            <dl className="space-y-1 text-xs">
              {s.items.filter((it) => it.value).map((it) => (
                <div key={it.label}>
                  <dt className="text-muted-foreground">{it.label}</dt>
                  <dd className="break-words font-medium">
                    {it.link && isUrl(it.value)
                      ? <a href={it.value!} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-primary hover:underline">열기<ExternalLink className="h-3 w-3" /></a>
                      : it.value}
                  </dd>
                </div>
              ))}
            </dl>
            {i < data.stages.length - 1 && (
              <ArrowRight className="absolute -right-2.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 rounded-full bg-background text-muted-foreground lg:block" aria-hidden />
            )}
          </li>
        ))}
      </ol>
      {data.recent_runs.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">최근 수집 실행</p>
          <ul className="divide-y rounded-md border text-xs">
            {data.recent_runs.map((r, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-1.5">
                <span className="tabular-nums">{t(r.started_at)}</span>
                <span>{r.trigger}</span>
                <span className={r.status === 'success' ? 'text-emerald-700' : r.status === 'failure' ? 'text-destructive' : ''}>{runStatusLabel(r.status)}</span>
                {r.rows != null && <span className="text-muted-foreground">{r.rows.toLocaleString()}행</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
