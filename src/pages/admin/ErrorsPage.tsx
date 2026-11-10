import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ErrorCause } from '@/services/datasetService'
import { getErrors } from '@/services/structuredService'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { PageHead, Panel, ts } from '@/pages/admin/AdminParts'

// 수집 오류 — 기관·원천과 상관없이 실패한 것 전부. 정형(와이즈넛)도 같은 data_registry·dcat_provenance를
// 쓰므로 들어오는 대로 여기 함께 나온다. 관리자가 매일 여는 화면이다.
export function ErrorsPage() {
  const [days, setDays] = useState(30)
  const [org, setOrg] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['errors', days], queryFn: () => getErrors(days) })
  const orgs = [...new Set([...(data?.failed_runs ?? []), ...(data?.overdue ?? []), ...(data?.in_error ?? [])].map((r) => r.publisher ?? '—'))]
  const f = <T extends { publisher: string | null }>(rows: T[] = []) => rows.filter((r) => !org || (r.publisher ?? '—') === org)
  const name = (r: { dataset_id: string; title: string | null }) =>
    r.title ? <Link to={`/admin/datasets/${encodeURIComponent(r.dataset_id)}`} className="hover:text-primary">{r.title}</Link> : <span className="text-muted-foreground">(삭제됨) {r.dataset_id}</span>
  const orgCell = (r: { publisher: string | null; source: string | null; source_type: string | null; party: string }) => (
    <span className="text-xs text-muted-foreground">{r.publisher ?? '—'} · {r.source_type ? sourceTypeLabel(r.source_type) : '—'}{r.party && ` · ${r.party}`}</span>
  )

  return (
    <div className="container max-w-6xl space-y-5 py-8">
      <PageHead title="수집 오류" desc="전 기관·전 원천의 실패한 실행, 오류 상태, 예정이 지났는데 돌지 않은 수집, 처리 실패한 정형 업로드"
        right={<div className="flex gap-2 text-sm">
          <select className="rounded-md border bg-background px-2 py-1.5" value={org} onChange={(e) => setOrg(e.target.value)}>
            <option value="">모든 기관</option>{orgs.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <select className="rounded-md border bg-background px-2 py-1.5" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {[7, 30, 90].map((d) => <option key={d} value={d}>최근 {d}일</option>)}
          </select>
        </div>} />

      {isLoading || !data ? <p className="text-center text-sm text-muted-foreground">불러오는 중...</p> : (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            {([['실패한 실행', data.counts.failed_runs], ['오류 상태 데이터셋', data.counts.in_error], ['수집 지연', data.counts.overdue], ['정형 업로드 실패', data.counts.failed_drafts]] as const).map(([l, n]) => (
              <div key={l} className={`rounded-md border p-4 ${n ? 'border-amber-300 bg-amber-50' : 'bg-card'}`}>
                <p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold">{n}</p>
              </div>
            ))}
          </div>

          {Object.keys(data.failed_by_cause).length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-xs text-muted-foreground">실패 원인별</span>
              {Object.entries(data.failed_by_cause).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
                <Badge key={k} variant="outline">{k} {n}</Badge>
              ))}
            </div>
          )}

          {data.counts.overdue > 0 && (
            <p className="flex items-start gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              수집 예정을 넘긴 데이터셋이 {data.counts.overdue}개입니다. 스케줄러가 멈춰 있거나(일시정지) 대기열이 밀린 것입니다 — 상세에서 "지금 수집"으로 돌릴 수 있습니다.
            </p>
          )}

          <Panel title={`실패한 실행 (${f(data.failed_runs).length})`} desc="dcat_provenance — 상태가 success가 아닌 것">
            <Table head={['시작', '데이터셋', '기관·유형', '실행자', '원인 · 조치', '오류(원문)']} rows={f(data.failed_runs).map((r) => [
              ts(r.started_at), name(r), orgCell(r), r.triggered_by ?? '—',
              <Cause key="c" c={r.cause} />, <span key="e" className="text-xs text-destructive">{r.error_message?.slice(0, 160) ?? '—'}</span>])} />
          </Panel>
          <Panel title={`오류 상태 데이터셋 (${f(data.in_error).length})`} desc="data_registry.status = error — 마지막 수집이 실패한 채 멈춰 있다">
            <Table head={['데이터셋', '기관·유형', '마지막 성공', '다음 재시도', '원인 · 조치', '오류(원문)']} rows={f(data.in_error).map((r) => [
              name(r), orgCell(r), ts(r.last_collected_at), ts(r.next_collect_at), <Cause key="c" c={r.cause} />,
              <span key="e" className="text-xs text-destructive">{r.last_error?.slice(0, 160)}</span>])} />
          </Panel>
          <Panel title={`수집 지연 (${f(data.overdue).length})`} desc="예정 시각이 1시간 넘게 지났는데 돌지 않은 것">
            <Table head={['데이터셋', '기관·유형', '예정', '지연', '마지막 수집']} rows={f(data.overdue).map((r) => [
              name(r), orgCell(r), ts(r.next_collect_at), <b key="h" className="text-amber-700">{r.hours_late}시간</b>, ts(r.last_collected_at)])} />
          </Panel>
          <Panel title={`정형 업로드 실패 (${data.failed_drafts.length})`} desc="dcat_dataset_draft — 파싱·매핑 실패 또는 반려">
            <Table head={['#', '제목', '상태', '올린 시각', '사유']} rows={data.failed_drafts.map((d) => [
              d.id, d.title ?? '—', d.status, ts(d.created_at), d.error ?? '—'])} />
          </Panel>
        </>
      )}
    </div>
  )
}

/** 원인 분류(src/common/error_kind.py) — 사용자가 고칠 일(키 문제)은 빨갛게 */
function Cause({ c }: { c: ErrorCause | null }) {
  if (!c) return <span className="text-xs text-muted-foreground">—</span>
  return (
    <div className="min-w-40 text-xs">
      <Badge variant="outline" className={c.user_action ? 'border-red-300 text-red-700' : c.kind === 'unknown' ? 'border-amber-300 text-amber-800' : ''}>{c.label}</Badge>
      <p className="mt-1 text-muted-foreground">{c.admin_action}</p>
    </div>
  )
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">없습니다.</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted-foreground"><tr>{head.map((h) => <th key={h} className="py-1.5 pr-3">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t align-top">{r.map((c, j) => <td key={j} className="py-2 pr-3">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
