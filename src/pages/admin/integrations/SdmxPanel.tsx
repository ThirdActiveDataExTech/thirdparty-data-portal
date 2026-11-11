import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { runSdmxFederation } from '@/services/adminService'
import type { RunState } from '@/services/datasetService'
import { LogDialog, Panel } from '@/pages/admin/AdminParts'

const PORTAL_LABEL: Record<string, string> = { oecd: 'OECD', eurostat: 'Eurostat', ecb: '유럽중앙은행(ECB)' }

/** SDMX 통계 포털 연합(C6) — 통계표(데이터플로) 메타데이터만 받아 검색에 합친다 */
export function SdmxPanel({ portals, state, onStarted }: { portals: string[]; state?: RunState; onStarted: () => void }) {
  const [portal, setPortal] = useState(portals[0] ?? 'oecd')
  const [query, setQuery] = useState('')
  const [max, setMax] = useState(20)
  const [log, setLog] = useState(false)

  const start = async () => {
    try {
      await runSdmxFederation(portal, query.trim(), max)
      toast.success('통계표 메타데이터 수집을 시작했습니다')
      onStarted()
      setLog(true)
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <Panel title="통계 포털 연합 (SDMX)"
      desc="OECD·Eurostat 같은 통계작성기구의 통계표 목록을 받아 내부 검색에 합칩니다. 데이터는 원천의 SDMX 질의 주소로 가리키며 복사하지 않습니다. 새로 들어오는 통계표는 기관 공개로 등록됩니다."
      right={state?.known ? <Button size="sm" variant="ghost" onClick={() => setLog(true)}>로그</Button> : undefined}>
      <div className="flex flex-wrap gap-2">
        <select className="h-9 rounded-md border bg-background px-2 text-sm" value={portal} onChange={(e) => setPortal(e.target.value)} aria-label="SDMX 포털">
          {portals.map((p) => <option key={p} value={p}>{PORTAL_LABEL[p] ?? p}</option>)}
        </select>
        <Input className="h-9 min-w-[220px] flex-1" placeholder="검색어(영문, 예: household income) — 비우면 처음부터" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="h-9 rounded-md border bg-background px-2 text-sm" value={max} onChange={(e) => setMax(Number(e.target.value))} aria-label="최대 건수">
          {[10, 20, 50, 100].map((n) => <option key={n} value={n}>최대 {n}건</option>)}
        </select>
        <Button size="sm" className="h-9" disabled={state?.running} onClick={start}>{state?.running ? '수집 중…' : '받아 오기'}</Button>
      </div>
      <LogDialog open={log} onOpenChange={setLog} title="SDMX 통계 포털 연합 수집" state={state} />
    </Panel>
  )
}
