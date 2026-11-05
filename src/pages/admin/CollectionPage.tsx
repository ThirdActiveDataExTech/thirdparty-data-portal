import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/badge'
import { getOverview, getRegistry, getRuns } from '@/services/adminService'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { PlannedSection } from '@/components/common/NotReady'
import { PageHead, Panel, ts } from '@/pages/admin/AdminParts'

// 수집 현황 — 와이즈넛 설계 초안 §5.1 화면1. 비정형에는 '매핑' 단계가 없어 '특징 추출'로 대신한다.
export function CollectionPage() {
  const ov = useQuery({ queryKey: ['overview'], queryFn: getOverview })
  const reg = useQuery({ queryKey: ['registry'], queryFn: getRegistry })
  const runs = useQuery({ queryKey: ['runs'], queryFn: () => getRuns(40) })
  const w = ov.data?.waiting_on_human

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <PageHead title="수집 현황" desc="단계별 적체와 데이터셋별 운영 상태, 실행 이력" />

      <div className="grid gap-3 md:grid-cols-4">
        {ov.data?.stages.map((s) => (
          <div key={s.key} className={`rounded-md border p-4 ${s.key === 'review' && s.count ? 'border-amber-300 bg-amber-50' : 'bg-card'}`}>
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.count.toLocaleString()}<span className="ml-1 text-sm font-normal text-muted-foreground">{s.unit}</span></p>
            <p className="mt-1 text-[11px] text-muted-foreground">{s.note}</p>
          </div>
        ))}
      </div>

      {w && (
        <Panel title="사람이 처리해야 진도가 나가는 것" desc="자동으로 끝나지 않는 일">
          <div className="grid gap-3 text-sm md:grid-cols-3">
            <Link to="/admin/review" className="rounded border p-3 hover:border-primary">관계 검토 대기 <b className="text-primary">{w.relations}</b>건 →</Link>
            <Link to="/admin/datasets" className="rounded border p-3 hover:border-primary">분류 추천 확정 대기 <b className="text-primary">{w.category_suggestions}</b>건 →</Link>
            <Link to="/admin/labeling" className="rounded border p-3 hover:border-primary">검색 평가 라벨 <b className="text-primary">{w.labels_done}/{w.labels_total}</b> →</Link>
          </div>
        </Panel>
      )}

      <Panel title="데이터셋 운영 현황"
        desc={reg.data?.drift_columns ? '원천 스키마 변화 감지 결과 포함' : '⚠️ 원천 스키마 드리프트 기록 컬럼이 아직 없습니다 (마이그레이션 승인 대기)'}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>{['데이터셋', '유형', '상태', '아이템', '마지막 수집', '다음 예정', ...(reg.data?.drift_columns ? ['원천 스키마'] : [])].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {reg.data?.items.map((r) => (
                <tr key={r.dataset_id} className="border-t">
                  <td className="py-2 pr-3"><Link to={`/admin/datasets/${encodeURIComponent(r.dataset_id)}`} className="hover:text-primary">{r.title}</Link>
                    {r.last_error && <div className="text-[11px] text-destructive">{r.last_error.slice(0, 80)}</div>}</td>
                  <td className="py-2 pr-3 text-xs">{sourceTypeLabel(r.source_type)}</td>
                  <td className="py-2 pr-3"><Badge variant={r.status === 'active' ? 'success' : 'outline'}>{r.status}</Badge></td>
                  <td className="py-2 pr-3 text-right">{r.item_count?.toLocaleString() ?? '—'}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">{ts(r.last_collected_at)}</td>
                  <td className={`py-2 pr-3 whitespace-nowrap ${r.next_collect_at && new Date(r.next_collect_at) < new Date() ? 'text-amber-700' : ''}`}>{ts(r.next_collect_at)}</td>
                  {reg.data?.drift_columns && <td className="py-2 pr-3 text-xs">{r.source_schema_changed_at ? `변경 ${ts(r.source_schema_changed_at)}` : r.source_schema_checked_at ? '동일' : '미검사'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">주황색 '다음 예정'은 예정 시각이 지났는데 수집되지 않은 것 — 스케줄러가 아직 등록되지 않았습니다.</p>
      </Panel>

      <Panel title="실행 이력" desc="상태에 사유를 붙이지 않고 상세로 분리합니다(와이즈넛 §5.1)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>{['시작', '대상', '작업', '실행자', '건수', '상태'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {runs.data?.items.map((r) => (
                <tr key={r.prov_id} className="border-t" title={r.error_message ?? ''}>
                  <td className="py-2 pr-3 whitespace-nowrap">{ts(r.started_at)}</td>
                  <td className="py-2 pr-3">{r.title ?? <span className="text-muted-foreground">(삭제됨) {r.dataset_id}</span>}</td>
                  <td className="py-2 pr-3">{r.activity_type}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{r.triggered_by ?? '—'}</td>
                  <td className="py-2 pr-3 text-right">{r.rows_affected?.toLocaleString() ?? '—'}</td>
                  <td className="py-2 pr-3"><Badge variant={r.status === 'success' ? 'success' : 'outline'}>{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="admin.scheduler" />
        <PlannedSection feature="admin.drift" />
      </div>
    </div>
  )
}
