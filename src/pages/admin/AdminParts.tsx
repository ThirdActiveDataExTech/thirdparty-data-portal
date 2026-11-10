import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { runActorLabel } from '@/lib/labels'
import type { RunState } from '@/services/datasetService'

export function PageHead({ title, desc, right }: { title: string; desc: ReactNode; right?: ReactNode }) {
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

/** 관리 화면 구역. `code`는 내부 이름(테이블·스크립트) — 작게 흐리게만 보인다 */
export function Panel({ title, desc, code, children, right }: { title: ReactNode; desc?: ReactNode; code?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="rounded-md border bg-card p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
          {code && <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">{code}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  )
}

export const ts = (v?: string | null) => (v ? v.slice(0, 16).replace('T', ' ') : '—')

/** 관리 화면 표 머리 — 모든 표가 같은 모양을 쓴다 */
export const theadCls = 'bg-muted/50 text-left text-xs text-muted-foreground'
export const thCls = 'whitespace-nowrap px-3 py-2 font-medium'
export const tdCls = 'px-3 py-2'

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-md border border-dashed py-6 text-center text-sm text-muted-foreground">{children}</p>
}

// ── 상태 표시 ────────────────────────────────────────────────
export type Tone = 'success' | 'danger' | 'warning' | 'info' | 'neutral'
const TONE: Record<Tone, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  danger: 'border-red-200 bg-red-50 text-red-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
  neutral: 'border-slate-200 bg-slate-50 text-slate-600',
}

export function StatusPill({ tone, children, title }: { tone: Tone; children: ReactNode; title?: string }) {
  return (
    <span title={title} className={cn('inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium', TONE[tone])}>
      {children}
    </span>
  )
}

/** 수집 실행 결과 → 색 */
export function runTone(s: string | null | undefined): Tone {
  if (s === 'success') return 'success'
  if (s === 'failure' || s === 'failed') return 'danger'
  if (s === 'partial') return 'warning'
  if (s === 'running') return 'info'
  return 'neutral'
}

/** data_registry.status → 색 */
export function registryTone(s: string | null | undefined): Tone {
  if (s === 'active') return 'success'
  if (s === 'error') return 'danger'
  if (s === 'paused') return 'warning'
  if (s === 'pending') return 'info'
  return 'neutral'
}

/** 정형 업로드 초안(dcat_dataset_draft.status) */
export const DRAFT_STATUS: Record<string, string> = { PENDING: '매핑 대기', MAPPED: '매핑 완료', REVIEW: '검토 대기', APPROVED: '등재', REJECTED: '반려', FAILED: '실패' }
export function draftTone(s: string): Tone {
  if (s === 'APPROVED') return 'success'
  if (s === 'FAILED' || s === 'REJECTED') return 'danger'
  if (s === 'REVIEW') return 'warning'
  return 'info'
}

/** 1st/3rd party */
export const partyLabel = (p: string | null | undefined) => (p === '1st' ? '기관 보유' : p === '3rd' ? '외부 원천' : '')

/** 실행 주체 — 알려진 이름은 한글로, 테스트·점검 스크립트는 '스크립트 실행' + 원래 이름을 흐리게 */
export function ActorCell({ v }: { v: string | null | undefined }) {
  const label = runActorLabel(v)
  if (!v || label !== v) return <span>{label}</span>
  return (
    <span className="leading-tight">
      스크립트 실행
      <span className="block whitespace-nowrap font-mono text-[10px] text-muted-foreground">{v}</span>
    </span>
  )
}

/** 자식 프로세스 실행 로그 */
export function LogDialog({ open, onOpenChange, title, state }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; state?: RunState }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {state?.running ? '실행 중입니다. 3초마다 갱신합니다.' : state?.known ? `실행이 끝났습니다(종료 코드 ${state.returncode}).` : '아직 실행하지 않았습니다.'}
          </DialogDescription>
        </DialogHeader>
        <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap rounded bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-100">
          {state?.log_tail || '(출력 없음)'}
        </pre>
      </DialogContent>
    </Dialog>
  )
}
