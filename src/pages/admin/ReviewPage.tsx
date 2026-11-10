import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { decideRelation, getReview } from '@/services/adminService'
import { relationLabel, STATUS_TEXT } from '@/lib/relations'
import { PlannedSection } from '@/components/common/NotReady'
import { EmptyState, PageHead } from '@/pages/admin/AdminParts'
import { Pager } from '@/components/common/Pager'

const PAGE = 20

// 관계 검토 — 자동 산출은 확정이 아니다. 근거(evidence)를 보고 사람이 정한다.
// B2를 다시 돌려도 여기서 바꾼 것은 지워지지 않는다(relations/store.py).
export function ReviewPage() {
  const [status, setStatus] = useState('PENDING')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['review', status], queryFn: () => getReview(status, 1000) })
  const items = (data?.items ?? []).filter((r) => !type || r.relation_type === type)
  const types = [...new Set((data?.items ?? []).map((r) => r.relation_type))]
  const pages = Math.max(1, Math.ceil(items.length / PAGE))
  const shown = items.slice((Math.min(page, pages) - 1) * PAGE, Math.min(page, pages) * PAGE)

  async function decide(id: number, action: 'APPROVED' | 'REJECTED' | 'PENDING') {
    try {
      await decideRelation(id, action)
      qc.setQueryData(['review', status], (d: typeof data) => d && { items: d.items.filter((r) => r.id !== id) })
      qc.invalidateQueries({ queryKey: ['dataset'] })
      toast.success(action === 'PENDING' ? '검토 대기로 되돌렸습니다' : `${STATUS_TEXT[action]} 처리했습니다`)
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div className="container max-w-5xl space-y-5 py-8">
      <PageHead title="관계 검토" desc={`자동으로 찾은 데이터셋 간 관계를 근거와 함께 보고 승인하거나 거부합니다. 현재 ${items.length.toLocaleString()}건입니다.`} right={
        <div className="flex gap-2 text-sm">
          <select className="rounded-md border bg-background px-2 py-1.5" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
            <option value="PENDING">검토 대기</option><option value="APPROVED">승인됨</option><option value="REJECTED">거부됨</option>
          </select>
          <select className="rounded-md border bg-background px-2 py-1.5" value={type} onChange={(e) => { setType(e.target.value); setPage(1) }}>
            <option value="">모든 유형</option>{types.map((t) => <option key={t} value={t}>{relationLabel(t)}</option>)}
          </select>
        </div>} />

      {isLoading && <p className="text-center text-sm text-muted-foreground">불러오는 중...</p>}
      {!isLoading && !items.length && <EmptyState>해당하는 관계가 없습니다.</EmptyState>}

      <div className="space-y-2">
        {shown.map((r) => {
          const ev = (r.evidence ?? {}) as { shared_keywords?: string[]; cosine?: number; jaccard?: number; model?: string }
          return (
            <div key={r.id} className="rounded-md border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="text-sm">
                  <Link to={`/catalog/${encodeURIComponent(r.source_dataset_id)}`} className="font-medium hover:text-primary">{r.source_title}</Link>
                  <span className="mx-2 text-muted-foreground">↔</span>
                  <Link to={`/catalog/${encodeURIComponent(r.target_dataset_id)}`} className="font-medium hover:text-primary">{r.target_title}</Link>
                </div>
                <div className="flex gap-1">
                  <Badge variant="secondary">{relationLabel(r.relation_type)}</Badge>
                  <Badge variant="outline" title="관계 점수(0~1)">점수 {r.score.toFixed(2)}</Badge>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                {ev.cosine != null && <span title="cosine">의미 유사도 {Number(ev.cosine).toFixed(2)}</span>}
                {ev.jaccard != null && <span title="jaccard">· 키워드 겹침 {Number(ev.jaccard).toFixed(2)}</span>}
                {ev.model && <span className="font-mono text-[10px] text-muted-foreground/70">· {ev.model}</span>}
                {!!ev.shared_keywords?.length && <span className="ml-1">· 공통 키워드</span>}
                {ev.shared_keywords?.slice(0, 10).map((k) => <span key={k} className="rounded bg-secondary px-1.5 py-0.5 text-foreground">{k}</span>)}
              </div>
              <div className="mt-3 flex gap-2">
                {status !== 'APPROVED' && <Button size="sm" onClick={() => decide(r.id, 'APPROVED')}>승인</Button>}
                {status !== 'REJECTED' && <Button size="sm" variant="outline" onClick={() => decide(r.id, 'REJECTED')}>거부</Button>}
                {status !== 'PENDING' && <Button size="sm" variant="ghost" onClick={() => decide(r.id, 'PENDING')}>검토 대기로 되돌리기</Button>}
              </div>
            </div>
          )
        })}
      </div>

      <Pager page={Math.min(page, pages)} pages={pages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0 }) }} />

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="admin.wisenutRelations" />
        <PlannedSection feature="w1.mapping" />
        <PlannedSection feature="w2.lmRelation" />
        <PlannedSection feature="admin.categoryConfirm" title="분류 체계 확정 (D-1)" />
      </div>
    </div>
  )
}
