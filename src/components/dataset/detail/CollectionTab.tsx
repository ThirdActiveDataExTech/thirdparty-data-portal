import { Badge } from '@/components/ui/badge'
import { useDatasetStatus } from '@/hooks/useDatasets'
import type { Dataset } from '@/types/dataset'
import { PlannedButton, PlannedSection } from '@/components/common/NotReady'

const t = (v?: string | null) => (v ? v.slice(0, 16).replace('T', ' ') : '—')

export function CollectionTab({ dataset }: { dataset: Dataset }) {
  const { data, isLoading } = useDatasetStatus(dataset.dataset_id)
  if (isLoading) return <p className="py-10 text-center text-sm text-muted-foreground">불러오는 중...</p>
  const reg = data?.registry

  return (
    <div className="space-y-5">
      <section className="rounded-md border p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">수집 상태</h2>
          <div className="flex gap-2">
            <PlannedButton feature="manage.runNow">지금 수집</PlannedButton>
            <PlannedButton feature="manage.schedule">수집 주기 설정</PlannedButton>
          </div>
        </div>
        {!reg ? (
          <p className="text-sm text-muted-foreground">
            수집 대상이 아닙니다{dataset.dataType === 'external_catalog' && ' — 외부 포털에서 메타데이터만 연합해 옵니다'}.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm md:grid-cols-2">
            <KV k="상태" v={<Badge variant={reg.status === 'active' ? 'success' : 'outline'}>{reg.status}</Badge>} />
            <KV k="갱신 주기" v={dataset.accrual_periodicity || '—'} />
            <KV k="마지막 수집" v={t(reg.last_collected_at)} />
            <KV k="다음 예정" v={t(reg.next_collect_at)} />
            <KV k="아이템 / 누적 행" v={`${reg.item_count?.toLocaleString() ?? '—'} / ${reg.row_count?.toLocaleString() ?? '—'}`} />
            <KV k="원본 저장 위치" v={<code className="text-xs">{reg.s3_raw_prefix ?? '—'}</code>} />
            {reg.last_error && <KV k="마지막 오류" v={<span className="text-destructive">{reg.last_error}</span>} />}
          </div>
        )}
      </section>

      <section className="rounded-md border p-5">
        <h2 className="mb-3 font-semibold">실행 이력</h2>
        {!data?.runs.length ? (
          <p className="text-sm text-muted-foreground">실행 이력이 없습니다.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-1.5">시작</th>
                <th>작업</th>
                <th>실행자</th>
                <th className="text-right">건수</th>
                <th className="text-right">상태</th>
              </tr>
            </thead>
            <tbody>
              {data.runs.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="py-1.5">{t(r.started_at)}</td>
                  <td>{r.activity_type}</td>
                  <td className="text-muted-foreground">{r.triggered_by ?? '—'}</td>
                  <td className="text-right">{r.rows_affected?.toLocaleString() ?? '—'}</td>
                  <td className="text-right">
                    <Badge variant={r.status === 'success' ? 'success' : 'outline'}>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="detail.trend" />
        <PlannedSection feature="detail.lineage" />
      </div>
    </div>
  )
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex gap-2 py-0.5">
      <span className="w-28 shrink-0 text-muted-foreground">{k}</span>
      <span className="break-all">{v}</span>
    </div>
  )
}
