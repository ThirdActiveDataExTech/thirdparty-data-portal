import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ErrorCause } from '@/services/datasetService'
import { getErrors } from '@/services/structuredService'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { runKindLabel } from '@/lib/labels'
import {
  ActorCell, DRAFT_STATUS, EmptyState, PageHead, Panel, StatusPill, draftTone, partyLabel, tdCls, thCls, theadCls, ts,
} from '@/pages/admin/AdminParts'

/** 지연 시간 — 하루가 넘으면 'n일 m시간' */
const tm = (v?: string | null) => <span className="whitespace-nowrap tabular-nums">{ts(v)}</span>
const lateLabel = (h: number) => (h >= 24 ? `${Math.floor(h / 24)}일 ${Math.round(h % 24)}시간` : `${Math.round(h)}시간`)

// 수집 오류 — 기관·원천과 상관없이 실패한 것 전부. 정형(와이즈넛)도 같은 data_registry·dcat_provenance를
// 쓰므로 들어오는 대로 여기 함께 나온다. 관리자가 매일 여는 화면이다.
export function ErrorsPage() {
  const [days, setDays] = useState(30)
  const [org, setOrg] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['errors', days], queryFn: () => getErrors(days) })
  const orgs = [...new Set([...(data?.failed_runs ?? []), ...(data?.overdue ?? []), ...(data?.in_error ?? [])].map((r) => r.publisher ?? '—'))]
  const f = <T extends { publisher: string | null }>(rows: T[] = []) => rows.filter((r) => !org || (r.publisher ?? '—') === org)
  const name = (r: { dataset_id: string; title: string | null }) =>
    r.title ? <Link to={`/admin/datasets/${encodeURIComponent(r.dataset_id)}`} className="hover:text-primary">{r.title}</Link>
      : <span className="text-muted-foreground">삭제된 데이터셋<span className="block font-mono text-[10px]">{r.dataset_id}</span></span>
  const orgCell = (r: { publisher: string | null; source: string | null; source_type: string | null; party: string }) => (
    <span className="text-xs leading-snug text-muted-foreground">
      <span className="block text-foreground">{r.publisher ?? '—'}</span>
      {r.source_type ? sourceTypeLabel(r.source_type) : '—'}{partyLabel(r.party) && ` · ${partyLabel(r.party)}`}
    </span>
  )

  return (
    <div className="container max-w-6xl space-y-5 py-8">
      <PageHead title="수집 오류" desc="모든 기관·원천의 실패한 실행, 오류 상태 데이터셋, 지연된 수집, 처리에 실패한 정형 업로드를 확인합니다."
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
                <p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold">{n}<span className="ml-1 text-sm font-normal text-muted-foreground">건</span></p>
              </div>
            ))}
          </div>

          {Object.keys(data.failed_by_cause).length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-xs text-muted-foreground">실패 원인별</span>
              {Object.entries(data.failed_by_cause).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
                <Badge key={k} variant="outline">{k} <b className="ml-1">{n}</b></Badge>
              ))}
            </div>
          )}

          {data.counts.overdue > 0 && (
            <p className="flex items-start gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              수집 예정 시각을 넘긴 데이터셋이 {data.counts.overdue}개입니다. 스케줄러가 일시 중지되었거나 대기 중인 작업이 밀려 있을 수 있습니다. 데이터셋 상세 화면에서 '지금 수집'을 눌러 바로 수집할 수 있습니다.
            </p>
          )}

          <Panel title={`실패한 실행 (${f(data.failed_runs).length})`} desc="성공하지 못한 수집 실행입니다." code="dcat_provenance">
            <Table head={['시작', '데이터셋', '기관·유형', '작업 · 실행 주체', '원인 · 조치', '오류 원문']} rows={f(data.failed_runs).map((r) => [
              tm(r.started_at), name(r), orgCell(r),
              <span key="a" className="text-xs"><span className="block">{runKindLabel(r.activity_type)}</span><span className="text-muted-foreground"><ActorCell v={r.triggered_by} /></span></span>,
              <Cause key="c" c={r.cause} />, <span key="e" className="break-all font-mono text-[11px] text-destructive/90" title={r.error_message ?? ''}>{r.error_message?.slice(0, 160) ?? '—'}</span>])} />
          </Panel>
          <Panel title={`오류 상태 데이터셋 (${f(data.in_error).length})`} desc="마지막 수집이 실패한 상태로 멈춰 있는 데이터셋입니다." code="data_registry.status = error">
            <Table head={['데이터셋', '기관·유형', '마지막 성공', '다음 재시도', '원인 · 조치', '오류 원문']} rows={f(data.in_error).map((r) => [
              name(r), orgCell(r), tm(r.last_collected_at), tm(r.next_collect_at), <Cause key="c" c={r.cause} />,
              <span key="e" className="break-all font-mono text-[11px] text-destructive/90" title={r.last_error ?? ''}>{r.last_error?.slice(0, 160)}</span>])} />
          </Panel>
          <Panel title={`수집 지연 (${f(data.overdue).length})`} desc="예정 시각이 1시간 넘게 지났지만 실행되지 않은 수집입니다.">
            <Table head={['데이터셋', '기관·유형', '예정', '지연', '마지막 수집']} rows={f(data.overdue).map((r) => [
              name(r), orgCell(r), tm(r.next_collect_at), <b key="h" className="whitespace-nowrap text-amber-700" title={`${r.hours_late}시간`}>{lateLabel(r.hours_late)}</b>, tm(r.last_collected_at)])} />
          </Panel>
          <Panel title={`정형 업로드 실패 (${data.failed_drafts.length})`} desc="메타데이터 파싱·매핑에 실패했거나 반려된 업로드입니다." code="dcat_dataset_draft">
            <Table head={['#', '제목', '상태', '올린 시각', '사유']} rows={data.failed_drafts.map((d) => [
              d.id, d.title ?? '—', <StatusPill key="s" tone={draftTone(d.status)} title={d.status}>{DRAFT_STATUS[d.status] ?? d.status}</StatusPill>, tm(d.created_at), d.error ?? '—'])} />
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
  if (!rows.length) return <EmptyState>해당하는 항목이 없습니다.</EmptyState>
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <thead className={theadCls}><tr>{head.map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t align-top">{r.map((c, j) => <td key={j} className={tdCls}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
