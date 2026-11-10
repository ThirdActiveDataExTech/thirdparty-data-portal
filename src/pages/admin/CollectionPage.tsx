import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getOverview, getRegistry, getRuns } from '@/services/adminService'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { registryStatusLabel, runKindLabel, runStatusLabel } from '@/lib/labels'
import { PlannedSection } from '@/components/common/NotReady'
import {
  ActorCell, EmptyState, PageHead, Panel, StatusPill, registryTone, runTone, tdCls, thCls, theadCls, ts,
} from '@/pages/admin/AdminParts'

// 수집 현황 — 와이즈넛 설계 초안 §5.1 화면1. 비정형에는 '매핑' 단계가 없어 '특징 추출'로 대신한다.
// 단계 카드의 설명(note)은 서버가 내부 이름으로 보낸다 — 화면에는 아래 문구를 쓰고 원래 값은 툴팁으로 둔다.
const STAGE_NOTE: Record<string, string> = {
  collect: '원천에서 수집해 저장한 항목 수입니다',
  feature: '키워드·요약 등 특징을 추출한 데이터셋입니다',
  review: '관리자가 승인해야 관계가 확정됩니다',
  listed: '카탈로그에 등재된 데이터셋입니다',
}
const RUNS_SHOWN = 15

export function CollectionPage() {
  const ov = useQuery({ queryKey: ['overview'], queryFn: getOverview })
  const reg = useQuery({ queryKey: ['registry'], queryFn: getRegistry })
  const runs = useQuery({ queryKey: ['runs'], queryFn: () => getRuns(50) })
  const [allRuns, setAllRuns] = useState(false)
  const w = ov.data?.waiting_on_human
  const drift = !!reg.data?.drift_columns
  const runItems = runs.data?.items ?? []
  const shownRuns = allRuns ? runItems : runItems.slice(0, RUNS_SHOWN)

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <PageHead title="수집 현황" desc="단계별 처리 현황, 데이터셋별 운영 상태, 최근 실행 이력을 확인합니다." />

      <div className="grid gap-3 md:grid-cols-4">
        {ov.data?.stages.map((s) => (
          <div key={s.key} title={s.note}
            className={`rounded-md border p-4 ${s.key === 'review' && s.count ? 'border-amber-300 bg-amber-50' : 'bg-card'}`}>
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.count.toLocaleString()}<span className="ml-1 text-sm font-normal text-muted-foreground">{s.unit}</span></p>
            <p className="mt-1 text-[11px] text-muted-foreground">{STAGE_NOTE[s.key] ?? s.note}</p>
          </div>
        ))}
      </div>

      {w && (
        <Panel title="처리가 필요한 작업" desc="관리자가 확인해야 다음 단계로 진행되는 작업입니다.">
          <div className="grid gap-3 text-sm md:grid-cols-3">
            {([
              ['/admin/review', '관계 검토 대기', `${w.relations.toLocaleString()}건`],
              ['/admin/datasets', '분류 추천 확정 대기', `${w.category_suggestions.toLocaleString()}건`],
              ['/admin/labeling', '검색 평가 라벨', `${w.labels_done.toLocaleString()} / ${w.labels_total.toLocaleString()}`],
            ] as const).map(([to, label, n]) => (
              <Link key={to} to={to} className="group flex items-center justify-between rounded-md border p-3 transition-colors hover:border-primary hover:bg-secondary/30">
                <span>{label} <b className="ml-1 text-primary">{n}</b></span>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="데이터셋 운영 현황"
        desc={drift ? '원천 스키마 변화 감지 결과를 함께 표시합니다.' : '원천 스키마 변화 기록 항목이 아직 없습니다(데이터베이스 변경 승인 대기).'}>
        {!reg.data?.items.length ? <EmptyState>{reg.isLoading ? '불러오는 중...' : '등록된 데이터셋이 없습니다.'}</EmptyState> : (
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className={theadCls}>
                <tr>{['데이터셋', '유형', '상태', '아이템', '마지막 수집', '다음 예정', ...(drift ? ['원천 스키마'] : [])].map((h) => (
                  <th key={h} className={`${thCls} ${h === '아이템' ? 'text-right' : ''}`}>{h}</th>))}</tr>
              </thead>
              <tbody>
                {reg.data.items.map((r) => {
                  const overdue = r.next_collect_at && new Date(r.next_collect_at) < new Date()
                  return (
                    <tr key={r.dataset_id} className="border-t">
                      <td className={tdCls}><Link to={`/admin/datasets/${encodeURIComponent(r.dataset_id)}`} className="hover:text-primary">{r.title}</Link>
                        {r.last_error && <div className="text-[11px] text-destructive" title={r.last_error}>{r.last_error.slice(0, 80)}</div>}</td>
                      <td className={`${tdCls} whitespace-nowrap text-xs`}>{sourceTypeLabel(r.source_type)}</td>
                      <td className={tdCls}><StatusPill tone={registryTone(r.status)} title={r.status}>{registryStatusLabel(r.status)}</StatusPill></td>
                      <td className={`${tdCls} text-right tabular-nums`}>{r.item_count?.toLocaleString() ?? '—'}</td>
                      <td className={`${tdCls} whitespace-nowrap tabular-nums`}>{ts(r.last_collected_at)}</td>
                      <td className={`${tdCls} whitespace-nowrap tabular-nums ${overdue ? 'font-medium text-amber-700' : ''}`}>{ts(r.next_collect_at)}</td>
                      {drift && (
                        <td className={`${tdCls} whitespace-nowrap text-xs`}>
                          {r.source_schema_changed_at ? <StatusPill tone="warning">변경 {ts(r.source_schema_changed_at)}</StatusPill>
                            : r.source_schema_checked_at ? <span className="text-emerald-700">변화 없음</span>
                            : <span className="text-muted-foreground/70">미검사</span>}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 text-[11px] text-muted-foreground">
          <span className="font-medium text-amber-700">주황색</span> '다음 예정'은 예정 시각이 지났지만 아직 수집되지 않은 데이터셋입니다.
          {drift && ' 원천 스키마 \'미검사\'는 아직 변화 감지를 실행하지 않은 상태입니다.'}
        </p>
      </Panel>

      <Panel title="실행 이력" desc={`최근 수집 실행 ${runItems.length}건입니다. 오류 내용은 행에 마우스를 올리거나 '수집 오류' 화면에서 확인할 수 있습니다.`}>
        {!runItems.length ? <EmptyState>{runs.isLoading ? '불러오는 중...' : '실행 이력이 없습니다.'}</EmptyState> : (
          <>
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className={theadCls}>
                  <tr>{['시작', '대상', '작업', '실행 주체', '건수', '결과'].map((h) => (
                    <th key={h} className={`${thCls} ${h === '건수' ? 'text-right' : ''}`}>{h}</th>))}</tr>
                </thead>
                <tbody>
                  {shownRuns.map((r) => (
                    <tr key={r.prov_id} className="border-t" title={r.error_message ?? ''}>
                      <td className={`${tdCls} whitespace-nowrap tabular-nums`}>{ts(r.started_at)}</td>
                      <td className={tdCls}>{r.title ?? (
                        <span className="text-muted-foreground">삭제된 데이터셋<span className="block font-mono text-[10px]">{r.dataset_id}</span></span>)}</td>
                      <td className={`${tdCls} whitespace-nowrap`} title={r.activity_type}>{runKindLabel(r.activity_type)}</td>
                      <td className={`${tdCls} text-muted-foreground`}><ActorCell v={r.triggered_by} /></td>
                      <td className={`${tdCls} text-right tabular-nums`}>{r.rows_affected?.toLocaleString() ?? '—'}</td>
                      <td className={tdCls}><StatusPill tone={runTone(r.status)} title={r.status}>{runStatusLabel(r.status)}</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {runItems.length > RUNS_SHOWN && (
              <div className="mt-3 flex justify-center">
                <Button variant="ghost" size="sm" onClick={() => setAllRuns((v) => !v)}>
                  {allRuns ? <><ChevronUp className="mr-1 h-4 w-4" />접기</> : <><ChevronDown className="mr-1 h-4 w-4" />더 보기 ({runItems.length - RUNS_SHOWN}건)</>}
                </Button>
              </div>
            )}
          </>
        )}
      </Panel>

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="admin.scheduler" />
        <PlannedSection feature="admin.drift" />
      </div>
    </div>
  )
}
