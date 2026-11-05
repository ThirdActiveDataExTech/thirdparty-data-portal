import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2, Play, Package, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteDataset, useRunCollection, useRunState } from '@/hooks/useDatasets'
import { packageUrl } from '@/services/datasetService'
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
  const [busy, setBusy] = useState(false)
  async function go() {
    setBusy(true)
    try {
      const res = await fetch(packageUrl(dataset.dataset_id))
      if (!res.ok) {
        const body = await res.json().catch(() => ({ detail: res.statusText }))
        toast.error(`패키지를 만들지 못했습니다: ${body.detail}`)
        return
      }
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${dataset.dataset_id.replace(/[:/]/g, '_')}.zip`
      a.click()
      URL.revokeObjectURL(a.href)
      toast.success('패키지를 내려받았습니다. scripts/package_dataset.py verify 로 검증할 수 있습니다')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Button variant="outline" size="sm" onClick={go} disabled={busy}>
      {busy ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Package className="mr-1 h-3.5 w-3.5" />}
      신뢰 패키지 (.zip)
    </Button>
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
          <p className="text-sm">확인을 위해 제목을 그대로 입력하세요: <b>{dataset.title}</b></p>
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
