import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getEvalState, getLabeling, runEval, saveLabel } from '@/services/adminService'
import { LogDialog, PageHead, Panel } from '@/pages/admin/AdminParts'

const GRADES: [number, string][] = [[0, '무관'], [1, '부분 관련'], [2, '적합']]

// 검색 평가 — C1 완료 판정이 여기 막혀 있다. 질의마다 후보를 0·1·2로 채점하면 파일에 바로 저장된다.
export function LabelingPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['labeling'], queryFn: getLabeling })
  const evalState = useQuery({ queryKey: ['eval-state'], queryFn: () => getEvalState('video'),
    refetchInterval: (q) => (q.state.data?.running ? 3000 : false) })
  const [i, setI] = useState(0)
  const [logOpen, setLogOpen] = useState(false)

  if (isLoading || !data) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  const q = data.queries[i]
  const pct = data.progress.total ? Math.round((data.progress.done / data.progress.total) * 100) : 0
  const qDone = (qq: typeof q) => qq.candidates.every((c) => c.grade !== null)

  async function grade(doc_id: string, g: number) {
    try {
      const r = await saveLabel(q.query_id, doc_id, g)
      qc.setQueryData(['labeling'], (d: typeof data) => d && {
        ...d, progress: r.progress,
        queries: d.queries.map((x) => x.query_id !== q.query_id ? x : { ...x, candidates: x.candidates.map((c) => c.doc_id === doc_id ? { ...c, grade: g } : c) }),
      })
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div className="container max-w-6xl space-y-5 py-8">
      <PageHead title="검색 평가" desc={<span title={`저장 위치 ${data.file}`}>질의별 검색 결과가 얼마나 적합한지 채점합니다. 채점 {data.progress.done.toLocaleString()} / {data.progress.total.toLocaleString()}건({pct}%)이 끝났으며, 채점하면 바로 저장됩니다.</span>}
        right={<div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={evalState.data?.running} title="Recall·MRR·nDCG를 계산합니다"
            onClick={async () => { try { await runEval('video'); toast.success('측정을 시작했습니다'); evalState.refetch(); setLogOpen(true) } catch (e) { toast.error((e as Error).message) } }}>
            {evalState.data?.running ? '측정 중…' : '검색 성능 측정'}
          </Button>
          {evalState.data?.known && <Button size="sm" variant="ghost" onClick={() => setLogOpen(true)}>측정 결과</Button>}
        </div>} />
      <div className="h-2 rounded bg-secondary"><div className="h-2 rounded bg-emerald-500" style={{ width: `${pct}%` }} /></div>

      <div className="grid gap-4 md:grid-cols-[240px_1fr]">
        <aside className="max-h-[70vh] space-y-1 overflow-auto rounded-md border bg-card p-2">
          {data.queries.map((x, j) => (
            <button key={x.query_id} onClick={() => setI(j)}
              className={`block w-full rounded px-2 py-1.5 text-left text-sm ${j === i ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
              <span className="mr-1">{qDone(x) ? '✓' : '·'}</span>{x.query}
            </button>
          ))}
        </aside>
        <Panel title={q.query} desc={`후보 ${q.candidates.length}건 · 0 무관 / 1 부분 관련 / 2 적합`} code={q.query_id}
          right={<div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={i === 0} onClick={() => setI(i - 1)}>← 이전</Button>
            <Button size="sm" variant="outline" disabled={i === data.queries.length - 1} onClick={() => setI(i + 1)}>다음 →</Button>
          </div>}>
          <div className="space-y-2">
            {q.candidates.map((c) => (
              <div key={c.doc_id} className="flex items-center justify-between gap-3 rounded border p-2.5">
                <div className="min-w-0">
                  <p className="text-sm">{c.title}</p>
                  <p className="font-mono text-[10px] text-muted-foreground/70">{c.doc_id}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {GRADES.map(([g, l]) => (
                    <button key={g} onClick={() => grade(c.doc_id, g)} title={l}
                      className={`h-8 w-10 rounded border text-sm ${c.grade === g ? (g === 2 ? 'bg-emerald-600 text-white' : g === 1 ? 'bg-amber-500 text-white' : 'bg-slate-500 text-white') : 'hover:bg-secondary'}`}>{g}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <LogDialog open={logOpen} onOpenChange={setLogOpen} title="검색 성능 측정" state={evalState.data} />
    </div>
  )
}
