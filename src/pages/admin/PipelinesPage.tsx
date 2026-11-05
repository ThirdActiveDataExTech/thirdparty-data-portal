import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getPipelineState, getPipelines, runPipeline } from '@/services/adminService'
import { PlannedSection } from '@/components/common/NotReady'
import { LogDialog, PageHead, Panel } from '@/pages/admin/AdminParts'

// 파이프라인(C3) — 스펙(YAML) 하나로 수집부터 적재까지. 단계는 고정 4개(collect→normalize→store→postprocess).
export function PipelinesPage() {
  const { data, refetch } = useQuery({ queryKey: ['pipelines'], queryFn: getPipelines })
  const [open, setOpen] = useState<string | null>(null)
  const state = useQuery({ queryKey: ['pipeline-state', open], queryFn: () => getPipelineState(open as string), enabled: !!open,
    refetchInterval: (q) => (q.state.data?.running ? 3000 : false) })

  async function run(name: string, dry: boolean) {
    if (!dry && !confirm(`${name}을(를) 실제로 실행합니다. DB에 적재되고 임베딩이 생성됩니다. 계속할까요?`)) return
    try {
      await runPipeline(name, dry, dry ? 20 : undefined)
      toast.success(dry ? '미리 실행(dry-run)을 시작했습니다 — DB에 쓰지 않습니다' : '실행을 시작했습니다')
      setOpen(name); refetch()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div className="container max-w-5xl space-y-5 py-8">
      <PageHead title="파이프라인" desc="스펙으로 선언한 수집 파이프라인 · 고정 4단계 템플릿 (C3)" />
      {data?.items.map((p) => (
        <Panel key={p.name} title={p.name} desc={`${p.source_spec} → ${p.table} (${p.dataset_id})`}
          right={<div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => run(p.name, true)}>미리 실행 (dry-run)</Button>
            <Button size="sm" onClick={() => run(p.name, false)}>실행</Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(p.name)}>로그</Button>
          </div>}>
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            {p.steps.map((s, i) => (
              <span key={s} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-muted-foreground">→</span>}<Badge variant="secondary">{s}</Badge>
              </span>
            ))}
            {p.query && <span className="ml-3 text-xs text-muted-foreground">질의 {JSON.stringify(p.query)} · 상한 {p.limit ?? '—'}</span>}
          </div>
        </Panel>
      ))}
      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="manage.registerAdapter" title="파이프라인 스펙 편집" />
        <PlannedSection feature="admin.scheduler" />
        <PlannedSection feature="a1.agent" />
        <PlannedSection feature="a2.video9" />
      </div>
      <LogDialog open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={`파이프라인 ${open ?? ''}`} state={state.data} />
    </div>
  )
}
