import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDatasetStatus, useTrend } from '@/hooks/useDatasets'
import { RunButton } from '@/components/dataset/DatasetActions'
import { TrendChart } from '@/components/dataset/TrendChart'
import type { Dataset } from '@/types/dataset'
import { PlannedSection } from '@/components/common/NotReady'
import { LineageView } from '@/components/dataset/detail/LineageView'
import { periodLabel, registryStatusLabel, runActorLabel, runKindLabel, runStatusLabel } from '@/lib/labels'

const t = (v?: string | null) => (v ? v.slice(0, 16).replace('T', ' ') : '—')

/** `manage`일 때만(관리자 페이지) 수집 실행·주기 설정을 보인다 */
export function CollectionTab({ dataset, manage = false }: { dataset: Dataset; manage?: boolean }) {
  const { data, isLoading } = useDatasetStatus(dataset.dataset_id)
  const { data: trend } = useTrend(dataset.dataset_id)
  if (isLoading) return <p className="py-10 text-center text-sm text-muted-foreground">불러오는 중...</p>
  const reg = data?.registry

  return (
    <div className="space-y-5">
      <section className="rounded-md border p-5">
        <h2 className="mb-1 font-semibold">리니지 — 원천에서 제공까지</h2>
        <p className="mb-3 text-xs text-muted-foreground">이 데이터가 어디서 와서 어떤 처리를 거쳐 어떻게 제공되는지 보여 드립니다.</p>
        <LineageView datasetId={dataset.dataset_id} />
      </section>
      <section className="rounded-md border p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">수집 상태</h2>
          {manage && (
            <div className="flex gap-2">
              <RunButton dataset={dataset} />
              <Button size="sm" variant="outline" asChild>
                <Link to={`/admin/datasets/${encodeURIComponent(dataset.dataset_id)}/edit`}>수집 주기 설정</Link>
              </Button>
            </div>
          )}
        </div>
        {!reg ? (
          <p className="text-sm text-muted-foreground">
            {dataset.dataType === 'external_catalog'
              ? '수집 대상이 아닙니다. 외부 포털의 메타데이터만 연계해 옵니다.'
              : '수집 대상이 아닙니다.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm md:grid-cols-2">
            <KV k="상태" v={<Badge variant={reg.status === 'active' ? 'success' : 'outline'} title={reg.status}>{registryStatusLabel(reg.status)}</Badge>} />
            <KV k="갱신 주기" v={<span title={dataset.accrual_periodicity || undefined}>{periodLabel(dataset.accrual_periodicity)}</span>} />
            <KV k="마지막 수집" v={t(reg.last_collected_at)} />
            <KV k="다음 예정" v={t(reg.next_collect_at)} />
            <KV k="아이템 / 누적 행" v={`${reg.item_count?.toLocaleString() ?? '—'} / ${reg.row_count?.toLocaleString() ?? '—'}`} />
            {/* 저장소 경로는 내부 정보라 관리자 화면에서만 보인다 */}
            {manage && <KV k="원본 저장 위치" v={<code className="text-xs">{reg.s3_raw_prefix ?? '—'}</code>} />}
            {reg.cause && (
              <KV k="실패 원인" v={<span className="text-destructive">
                <b>{reg.cause.label}</b> — {manage ? reg.cause.admin_action : reg.cause.user_message}
                {reg.next_collect_at && <span className="text-muted-foreground"> · 다음 재시도 {t(reg.next_collect_at)}</span>}
              </span>} />
            )}
            {/* 원문 오류는 내부 주소·호스트가 섞일 수 있어 관리자 페이지에서만 보인다 */}
            {manage && reg.last_error && <KV k="마지막 오류(원문)" v={<span className="text-xs text-destructive">{reg.last_error}</span>} />}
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
                  <td title={r.activity_type}>{runKindLabel(r.activity_type)}</td>
                  <td className="text-muted-foreground" title={r.triggered_by ?? undefined}>{runActorLabel(r.triggered_by)}</td>
                  <td className="text-right">{r.rows_affected?.toLocaleString() ?? '—'}</td>
                  <td className="text-right">
                    <Badge variant={r.status === 'success' ? 'success' : 'outline'} title={r.status}>{runStatusLabel(r.status)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-md border p-5">
        <h2 className="mb-1 font-semibold">수집 추이</h2>
        {!trend || trend.kind === 'none' ? (
          <p className="text-sm text-muted-foreground">{trend?.reason ?? '불러오는 중...'}</p>
        ) : trend.kind === 'periodic' ? (
          <>
            <p className="mb-2 text-xs text-muted-foreground">기간별 {trend.metric} ({trend.series?.length ?? 0}개 시점)</p>
            <TrendChart points={(trend.series ?? []).map((p) => ({ date: p.date, value: p.value }))} label={trend.metric ?? ''} />
          </>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-muted-foreground">날짜별 새로 들어온 아이템</p>
              <TrendChart points={trend.new_items ?? []} label="신규 아이템" height={160} />
            </div>
            <div>
              <p className="mb-1 text-xs text-muted-foreground">날짜별 {trend.metric} (관측 스냅샷)</p>
              <TrendChart points={(trend.observations ?? []).map((o) => ({ date: o.date, value: o.value }))} label={trend.metric ?? ''} height={160} />
            </div>
            {(trend.observations?.length ?? 0) < 7 && (
              <p className="text-xs text-amber-700 md:col-span-2">
                관측일이 {trend.observations?.length ?? 0}일입니다. 시계열 기반 관계(공변동)를 계산하려면 주기적인 수집으로 관측일이 더 쌓여야 합니다.
              </p>
            )}
          </div>
        )}
      </section>

      <PlannedSection feature="detail.lineage" />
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
