import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { uploadAgentBundle, type BundleIngestResult } from '@/services/adminService'
import { Panel, StatusPill } from '@/pages/admin/AdminParts'

/** 격리 환경 수집 번들 반입(A1) — 현장 에이전트가 만든 서명된 번들을 올린다 */
export function BundlePanel() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<BundleIngestResult | null>(null)

  const send = async (dryRun: boolean) => {
    if (!file) { toast.error('번들 파일(zip)을 골라 주세요'); return }
    setBusy(true)
    setResult(null)
    try {
      const r = await uploadAgentBundle(file, dryRun)
      setResult(r)
      toast.success(dryRun ? '확인했습니다. 아직 반입하지 않았습니다' : '반입했습니다')
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title="격리 환경 수집 번들 반입"
      desc="네트워크가 격리된 현장의 수집 에이전트가 만든 번들(zip)을 들입니다. 등록된 에이전트 서명만 받고, 어디에 쓸지는 포털의 파이프라인 설정을 따릅니다. 같은 번들은 두 번 들이지 않습니다."
      code="scripts/agent_bundle.py · configs/agents/*.pub.pem">
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept=".zip,application/zip" className="hidden"
          onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null) }} />
        <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>번들 고르기</Button>
        <span className="min-w-0 truncate text-sm text-muted-foreground">{file ? `${file.name} · ${(file.size / 1024).toFixed(0)}KB` : '선택한 파일이 없습니다'}</span>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" disabled={!file || busy} onClick={() => send(true)}>확인만</Button>
          <Button size="sm" disabled={!file || busy} onClick={() => send(false)}>{busy ? '처리 중…' : '반입'}</Button>
        </div>
      </div>
      {result && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-md border bg-muted/30 p-3 text-sm">
          <dt className="text-muted-foreground">결과</dt>
          <dd><StatusPill tone={result.dry_run ? 'info' : 'success'}>{result.dry_run ? '확인 완료(쓰지 않음)' : '반입 완료'}</StatusPill></dd>
          <dt className="text-muted-foreground">데이터셋</dt><dd className="break-all font-mono text-xs">{result.dataset_id}</dd>
          <dt className="text-muted-foreground">파이프라인</dt><dd>{result.pipeline}</dd>
          <dt className="text-muted-foreground">서명</dt><dd>{result.signer} <span className="font-mono text-[11px] text-muted-foreground">{result.signer_fingerprint}</span></dd>
          <dt className="text-muted-foreground">수집 시각</dt><dd>{result.collected_at?.slice(0, 19).replace('T', ' ')} (UTC)</dd>
          <dt className="text-muted-foreground">행</dt>
          <dd>{result.rows.toLocaleString()}행{result.store ? ` · 적재 ${result.store.stored.toLocaleString()}` : ''}{result.item_count != null ? ` · 전체 ${result.item_count.toLocaleString()}건` : ''}</dd>
          {result.drift && (<><dt className="text-muted-foreground">원천 형식</dt><dd>{result.drift.status} · 심각도 {result.drift.severity}</dd></>)}
        </dl>
      )}
    </Panel>
  )
}
