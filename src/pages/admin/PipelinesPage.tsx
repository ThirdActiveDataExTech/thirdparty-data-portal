import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getPipelineState, getPipelines, runPipeline } from '@/services/adminService'
import { PlannedSection } from '@/components/common/NotReady'
import { EmptyState, LogDialog, PageHead, Panel } from '@/pages/admin/AdminParts'

// 파이프라인(C3) — 스펙(YAML) 하나로 수집부터 적재까지. 단계는 고정 4개(collect→normalize→store→postprocess).
// 파이프라인·단계 이름은 내부 코드다. 화면에는 한글 이름을 쓰고 원래 이름은 작게 남긴다.
const PIPELINE_TITLE: Record<string, string> = { naver_news_adapter: '네이버 뉴스 수집(어댑터 경유)' }
const STEP_LABEL: Record<string, string> = { collect: '수집', normalize: '정규화', store: '적재', postprocess: '후처리' }
const QUERY_LABEL: Record<string, string> = { query: '검색어', category: '카테고리', channel: '채널' }
const titleOf = (name: string) => PIPELINE_TITLE[name] ?? name

export function PipelinesPage() {
  const { data, refetch } = useQuery({ queryKey: ['pipelines'], queryFn: getPipelines })
  const [open, setOpen] = useState<string | null>(null)
  const state = useQuery({ queryKey: ['pipeline-state', open], queryFn: () => getPipelineState(open as string), enabled: !!open,
    refetchInterval: (q) => (q.state.data?.running ? 3000 : false) })

  async function run(name: string, dry: boolean) {
    if (!dry && !confirm(`'${titleOf(name)}' 파이프라인을 실제로 실행합니다. 수집 결과가 데이터베이스에 저장되고 임베딩이 생성됩니다. 계속할까요?`)) return
    try {
      await runPipeline(name, dry, dry ? 20 : undefined)
      toast.success(dry ? '미리 실행을 시작했습니다. 데이터베이스에는 저장하지 않습니다' : '실행을 시작했습니다')
      setOpen(name); refetch()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div className="container max-w-5xl space-y-5 py-8">
      <PageHead title="파이프라인" desc="설정 파일(스펙)로 정의한 수집 파이프라인입니다. 수집 → 정규화 → 적재 → 후처리 4단계로 실행합니다." />
      {data && !data.items.length && <EmptyState>등록된 파이프라인이 없습니다.</EmptyState>}
      {data?.items.map((p) => (
        <Panel key={p.name} title={titleOf(p.name)} desc={`대상 데이터셋 ${p.dataset_id}`}
          code={`${p.name} · ${p.source_spec} → ${p.table}`}
          right={<div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => run(p.name, true)} title="dry-run · 최대 20건, 저장하지 않습니다">미리 실행</Button>
            <Button size="sm" onClick={() => run(p.name, false)}>실행</Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(p.name)}>로그</Button>
          </div>}>
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            {p.steps.map((s, i) => (
              <span key={s} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-muted-foreground">→</span>}<Badge variant="secondary" title={s}>{i + 1}. {STEP_LABEL[s] ?? s}</Badge>
              </span>
            ))}
            {p.query && (
              <span className="ml-3 text-xs text-muted-foreground">
                {Object.entries(p.query).map(([k, v]) => `${QUERY_LABEL[k] ?? k} '${String(v)}'`).join(' · ')}
                {p.limit != null && ` · 최대 ${p.limit.toLocaleString()}건`}
              </span>
            )}
          </div>
        </Panel>
      ))}
      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="manage.registerAdapter" title="파이프라인 스펙 편집" />
        <PlannedSection feature="admin.scheduler" />
        <PlannedSection feature="a1.agent" />
        <PlannedSection feature="a2.video9" />
      </div>
      <LogDialog open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={`파이프라인 실행 로그 · ${open ? titleOf(open) : ''}`} state={state.data} />
    </div>
  )
}
