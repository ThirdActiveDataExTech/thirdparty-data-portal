import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getFederation, runFederation } from '@/services/adminService'
import { PlannedSection } from '@/components/common/NotReady'
import { LogDialog, PageHead, Panel, ts } from '@/pages/admin/AdminParts'

// 연계 관리 — 외부 포털 연합(C6), 외부 모듈 연계(C7), 와이즈넛 관계 결과 수용(B4).
export function IntegrationsPage() {
  const { data, refetch } = useQuery({ queryKey: ['federation'], queryFn: getFederation,
    refetchInterval: (q) => (q.state.data?.state.running ? 3000 : false) })
  const [log, setLog] = useState(false)

  return (
    <div className="container max-w-5xl space-y-5 py-8">
      <PageHead title="연계 관리" desc="외부 포털·외부 모듈·협력사 결과를 포털에 잇는 곳" />
      <Panel title="외부 포털 연합 (CKAN)" desc="메타데이터만 받아 와 내부 검색에 합칩니다. 원본 파일은 복사하지 않습니다"
        right={<div className="flex gap-2">
          <Button size="sm" disabled={data?.state.running}
            onClick={async () => { try { await runFederation(30); toast.success('연합 수집을 시작했습니다'); refetch(); setLog(true) } catch (e) { toast.error((e as Error).message) } }}>
            {data?.state.running ? '수집 중…' : '다시 받아 오기'}
          </Button>
          {data?.state.known && <Button size="sm" variant="ghost" onClick={() => setLog(true)}>로그</Button>}
        </div>}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1.5">포털</th><th>데이터셋</th><th>마지막 갱신</th></tr></thead>
          <tbody>{data?.portals.map((p) => (
            <tr key={p.source} className="border-t"><td className="py-2">{p.source}</td><td>{p.datasets}</td><td>{ts(p.last_update)}</td></tr>
          ))}</tbody>
        </table>
      </Panel>
      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="m7.sllm" />
        <PlannedSection feature="m7.hub" />
        <PlannedSection feature="m6.vdap" />
        <PlannedSection feature="k4.legacy" />
        <PlannedSection feature="m8.datahub" />
        <PlannedSection feature="admin.wisenutRelations" />
        <PlannedSection feature="search.federated" title="다중 포털 연합 (SDMX 등)" />
        <PlannedSection feature="search.structured" title="정형 데이터 연계 (와이즈넛)" />
      </div>
      <LogDialog open={log} onOpenChange={setLog} title="외부 포털 연합 수집" state={data?.state} />
    </div>
  )
}
