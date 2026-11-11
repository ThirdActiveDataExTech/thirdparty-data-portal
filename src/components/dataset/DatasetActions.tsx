import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import { Loader2, Play, Package, Trash2, Share2, Lock, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteDataset, useRunCollection, useRunState } from '@/hooks/useDatasets'
import { getHfExportCheck, getPackagingPublicKey, hfExportUrl, packageUrl } from '@/services/datasetService'
import { downloadWithAuth } from '@/services/api'
import type { Dataset } from '@/types/dataset'

/** 지금 수집 — 서버가 자식 프로세스로 돌린다. 진행 중이면 로그 끝부분을 보여 준다 */
export function RunButton({ dataset }: { dataset: Dataset }) {
  const run = useRunCollection()
  const { data: state } = useRunState(dataset.dataset_id)
  const [showLog, setShowLog] = useState(false)
  const running = state?.running

  if (dataset.dataType === 'external_catalog') return null
  return (
    <>
      <Button size="sm" variant="outline" disabled={running || run.isPending}
        onClick={() => run.mutate(dataset.dataset_id, {
          onSuccess: () => { toast.success('수집을 시작했습니다'); setShowLog(true) },
          onError: (e) => toast.error((e as Error).message),
        })}>
        {running || run.isPending ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Play className="mr-1 h-3.5 w-3.5" />}
        {running ? '수집 중…' : '지금 수집'}
      </Button>
      {state?.known && (
        <Button size="sm" variant="ghost" onClick={() => setShowLog(true)}>
          실행 로그{state.running ? '' : state.returncode === 0 ? ' (성공)' : ` (종료 ${state.returncode})`}
        </Button>
      )}
      <Dialog open={showLog} onOpenChange={setShowLog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>수집 실행 로그</DialogTitle>
            <DialogDescription>
              {state?.running ? '실행 중 — 3초마다 갱신' : state?.returncode === 0 ? '끝났습니다(성공)' : `끝났습니다(종료 코드 ${state?.returncode})`}
              {' · '}시작 {state?.started_at?.slice(0, 19).replace('T', ' ')}
            </DialogDescription>
          </DialogHeader>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-100">
            {state?.log_tail || '(아직 출력 없음)'}
          </pre>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** 신뢰 패키지(zip + SHA-256 + 서명). 서명키가 없으면 서버가 사유와 함께 거절한다 */
export function PackageButton({ dataset }: { dataset: Dataset }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const { data: key, isLoading } = useQuery({ queryKey: ['packaging-public-key'], queryFn: getPackagingPublicKey,
    enabled: open, staleTime: 5 * 60_000 })
  async function go() {
    setBusy(true)
    try {
      await downloadWithAuth(packageUrl(dataset.dataset_id), `${dataset.dataset_id.replace(/[:/]/g, '_')}.zip`)
      toast.success('패키지를 내려받았습니다')
      setOpen(false)
    } catch (e) {
      toast.error(`패키지를 만들지 못했습니다: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  function savePublicKey() {
    if (!key) return
    const url = URL.createObjectURL(new Blob([key.public_key_pem], { type: 'application/x-pem-file' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'thirdeye_package_signing.pub.pem'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Package className="mr-1 h-3.5 w-3.5" />
        신뢰 패키지 (.zip)
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>신뢰 패키지 내려받기</DialogTitle>
            <DialogDescription>
              데이터 파일과 함께 파일별 체크섬, 서명, 수집 이력, 데이터 점검 결과, 손상 복원 정보를 담은 zip입니다.
              받은 쪽은 인터넷·DB 없이 진위와 손상 여부를 확인할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          {isLoading && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />서명 정보를 확인하고 있습니다</p>
          )}
          {!isLoading && key && (
            <div className="space-y-2 rounded-lg border bg-muted/40 p-4 text-sm">
              <p>서명: 공개키 서명(Ed25519) · 지문 <span className="font-mono text-xs">{key.fingerprint}</span></p>
              <p className="text-muted-foreground">공개키를 받아 두고 아래처럼 확인하면, 이 포털에서 만든 패키지인지까지 확인됩니다.</p>
              <pre className="overflow-x-auto rounded bg-background p-2 text-[11px]">python scripts/package_dataset.py verify 패키지.zip --pubkey thirdeye_package_signing.pub.pem</pre>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={savePublicKey}>공개키 받기</Button>
                <Button size="sm" variant="ghost" className="h-7 px-2" asChild><a href="/verify">포털에서 검증하기</a></Button>
              </div>
            </div>
          )}
          {!isLoading && !key && (
            <p className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
              이 서버에는 공개키 서명이 아직 설정되지 않았습니다. 서명 설정이 없으면 패키지를 만들 수 없다는 안내가 나옵니다.
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>닫기</Button>
            <Button disabled={busy} onClick={go}>
              {busy && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
              내려받기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** 허깅페이스 형식 내보내기(결정 7). 안 되는 데이터는 사유를 보여 준다 — 버튼을 숨기지 않는다 */
export function HfExportButton({ dataset }: { dataset: Dataset }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const { data: check, isLoading, error } = useQuery({
    queryKey: ['hf-export-check', dataset.dataset_id],
    queryFn: () => getHfExportCheck(dataset.dataset_id),
    enabled: open,
    staleTime: 60_000,
  })
  async function go() {
    setBusy(true)
    try {
      await downloadWithAuth(hfExportUrl(dataset.dataset_id), `${dataset.dataset_id.replace(/[:/]/g, '_')}_hf.zip`)
      toast.success('허깅페이스 형식으로 내려받았습니다')
      setOpen(false)
    } catch (e) {
      toast.error(`내려받지 못했습니다: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Share2 className="mr-1 h-3.5 w-3.5" />
        허깅페이스 형식
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>허깅페이스 형식으로 내보내기</DialogTitle>
            <DialogDescription>
              Parquet 파일과 데이터셋 카드(README.md)를 zip으로 내려받습니다. 허깅페이스 허브에 직접 올리지는 않습니다.
            </DialogDescription>
          </DialogHeader>
          {isLoading && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />내보낼 수 있는지 확인하고 있습니다
            </p>
          )}
          {error && <p className="text-sm text-destructive">확인하지 못했습니다: {(error as Error).message}</p>}
          {check && !check.allowed && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
              <p className="mb-2 flex items-center gap-1.5 font-semibold"><Lock className="h-4 w-4" />이 데이터는 외부로 내보낼 수 없습니다</p>
              <ul className="list-disc space-y-1 pl-5">
                {check.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
              <p className="mt-2 text-xs opacity-80">외부 반출은 전체 공개이면서 원천 라이선스가 재배포를 허용하는 데이터만 가능합니다.</p>
            </div>
          )}
          {check?.allowed && check.license && (
            <div className="space-y-1.5 rounded-lg border bg-muted/40 p-4 text-sm">
              <p>
                라이선스:{' '}
                <a href={check.license.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-primary hover:underline">
                  {check.license.name}<ExternalLink className="h-3 w-3" />
                </a>
              </p>
              <p className="text-muted-foreground">재배포할 때 지킬 조건: {check.license.attribution}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>닫기</Button>
            <Button disabled={!check?.allowed || busy} onClick={go}>
              {busy && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
              내려받기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** 삭제 — 되돌릴 수 없다. 제목을 다시 쳐야 지울 수 있다 */
export function DeleteButton({ dataset }: { dataset: Dataset }) {
  const navigate = useNavigate()
  const del = useDeleteDataset()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  return (
    <>
      <Button size="sm" variant="destructive" onClick={() => { setTyped(''); setOpen(true) }}>
        <Trash2 className="mr-1 h-3.5 w-3.5" />
        삭제
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>데이터셋을 삭제할까요?</DialogTitle>
            <DialogDescription>
              <b>되돌릴 수 없습니다.</b> 아이템 {dataset.item_count?.toLocaleString() ?? 0}건, 임베딩, 관계, 특징, 저장된 자격증명,
              오브젝트 스토리지 원본이 함께 지워집니다. 수집 이력은 감사 기록으로 남습니다.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm">확인을 위해 제목을 그대로 입력해 주세요: <b>{dataset.title}</b></p>
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={dataset.title} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
            <Button variant="destructive" disabled={typed !== dataset.title || del.isPending}
              onClick={() => del.mutate(dataset.dataset_id, {
                onSuccess: () => { toast.success('삭제했습니다'); setOpen(false); navigate('/admin/datasets') },
                onError: (e) => toast.error((e as Error).message),
              })}>
              {del.isPending && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
              영구 삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
