import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { RunState } from '@/services/datasetService'

export function PageHead({ title, desc, right }: { title: string; desc: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      {right}
    </div>
  )
}

export function Panel({ title, desc, children, right }: { title: string; desc?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="rounded-md border bg-card p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {desc && <p className="text-xs text-muted-foreground">{desc}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  )
}

export const ts = (v?: string | null) => (v ? v.slice(0, 16).replace('T', ' ') : '—')

/** 자식 프로세스 실행 로그 */
export function LogDialog({ open, onOpenChange, title, state }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; state?: RunState }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {state?.running ? '실행 중 — 3초마다 갱신' : state?.known ? `끝났습니다 (종료 코드 ${state.returncode})` : '아직 실행하지 않았습니다'}
          </DialogDescription>
        </DialogHeader>
        <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap rounded bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-100">
          {state?.log_tail || '(출력 없음)'}
        </pre>
      </DialogContent>
    </Dialog>
  )
}
