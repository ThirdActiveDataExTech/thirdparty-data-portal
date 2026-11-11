import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getModules, runModule, type ModuleRunResult } from '@/services/adminService'
import { EmptyState, Panel, StatusPill, tdCls, thCls, theadCls } from '@/pages/admin/AdminParts'

const TASK_LABEL: Record<string, string> = { summarize: '요약', keywords: '키워드', describe: '설명 작성', ask: '질문 답변' }
const ADAPTER_LABEL: Record<string, string> = {
  openai_compat: 'OpenAI 호환(sLLM)', http_json: '기존 시스템(HTTP JSON)', builtin_extractive: '내장 추출 요약',
}

/** 외부 모듈 연계(C7) — 등록된 모듈 상태와 시험 실행. 모듈 추가는 configs/modules/*.yaml 한 장 */
export function ModulesPanel() {
  const { data } = useQuery({ queryKey: ['modules'], queryFn: getModules })
  const [name, setName] = useState('local_sllm')
  const [task, setTask] = useState('summarize')
  const [datasetId, setDatasetId] = useState('')
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<ModuleRunResult | null>(null)
  const current = data?.items.find((m) => m.name === name)

  const run = async () => {
    if (!datasetId.trim()) { toast.error('데이터셋 ID를 입력해 주세요'); return }
    setBusy(true)
    setResult(null)
    try {
      setResult(await runModule(name, { task, dataset_id: datasetId.trim(), question: question || undefined }))
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title="외부 모듈 연계" desc="sLLM·기존 시스템 같은 외부 모듈을 어댑터로 연결합니다. 모듈이 꺼져 있거나 실패하면 내장 추출 요약으로 대신하고 사유를 알려 줍니다."
      code="configs/modules/*.yaml">
      {!data?.items.length ? <EmptyState>{data ? '등록된 모듈이 없습니다.' : '불러오는 중...'}</EmptyState> : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className={theadCls}><tr>
              <th className={thCls}>모듈</th><th className={thCls}>방식</th><th className={thCls}>작업</th><th className={thCls}>상태</th>
            </tr></thead>
            <tbody>{data.items.map((m) => (
              <tr key={m.name} className="border-t">
                <td className={tdCls}>
                  {m.description || m.name}
                  <span className="block font-mono text-[10px] text-muted-foreground">{m.name}{m.model ? ` · ${m.model}` : ''}</span>
                </td>
                <td className={`${tdCls} text-xs`}>{ADAPTER_LABEL[m.adapter] ?? m.adapter}{m.network === 'external' && ' · 외부망'}</td>
                <td className={`${tdCls} text-xs`}>{m.tasks.map((t) => TASK_LABEL[t] ?? t).join(' · ')}</td>
                <td className={tdCls}>
                  {m.blocked_reason
                    ? <StatusPill tone="neutral" title={m.blocked_reason}>{m.blocked_reason}</StatusPill>
                    : <StatusPill tone="success">사용 가능</StatusPill>}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {!!data?.items.length && (
        <div className="mt-4 space-y-3 rounded-md border bg-muted/30 p-4">
          <p className="text-sm font-medium">시험 실행</p>
          <div className="flex flex-wrap gap-2">
            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} aria-label="모듈">
              {data.items.map((m) => <option key={m.name} value={m.name}>{m.description || m.name}</option>)}
            </select>
            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={task} onChange={(e) => setTask(e.target.value)} aria-label="작업">
              {(current?.tasks ?? data.tasks).map((t) => <option key={t} value={t}>{TASK_LABEL[t] ?? t}</option>)}
            </select>
            <Input className="h-9 min-w-[260px] flex-1" placeholder="데이터셋 ID (예: urn:naver:news_dataset_…)" value={datasetId} onChange={(e) => setDatasetId(e.target.value)} />
            <Button size="sm" className="h-9" disabled={busy} onClick={run}>{busy ? '실행 중…' : '실행'}</Button>
          </div>
          {task === 'ask' && <Input className="h-9" placeholder="질문" value={question} onChange={(e) => setQuestion(e.target.value)} />}
          {result && (
            <div className="space-y-2 rounded-md border bg-background p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone={result.ok ? (result.degraded ? 'warning' : 'success') : 'danger'}>
                  {result.ok ? (result.degraded ? '대체 실행' : '정상') : '실패'}
                </StatusPill>
                <span className="text-xs text-muted-foreground">
                  실행 모듈 {result.module}{result.requested_module ? ` (요청: ${result.requested_module})` : ''} · {result.elapsed_sec}초
                </span>
              </div>
              {result.degraded_reason && <p className="text-xs text-amber-700">사유: {result.degraded_reason}</p>}
              {result.output?.text && <p className="whitespace-pre-wrap leading-relaxed">{result.output.text}</p>}
              {!!result.output?.keywords?.length && (
                <div className="flex flex-wrap gap-1.5">{result.output.keywords.map((k) => (
                  <span key={k} className="rounded-full bg-primary/[0.06] px-2.5 py-0.5 text-xs text-primary">#{k}</span>
                ))}</div>
              )}
            </div>
          )}
        </div>
      )}
    </Panel>
  )
}
