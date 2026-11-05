import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Construction } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { feature, STATUS_LABEL, TASKS, type Feature } from '@/lib/features'

// 아직 없는 기능을 누르면 띄우는 팝업.
// "준비 중입니다"로 끝내지 않는다 — **어느 과업의 무엇이 왜 아직인지**를 보여 준다.
// 그래야 화면을 둘러보다가 빠진 것을 바로 알 수 있다.

type Open = (featureId: string) => void
const Ctx = createContext<Open>(() => {})

export function NotReadyProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Feature | null>(null)
  const open = useCallback<Open>((id) => {
    setCurrent(
      feature(id) ?? { id, label: id, task: '—', status: 'planned', screen: '—', note: '기능 지도(features.ts)에 등록되지 않은 기능입니다' },
    )
  }, [])

  return (
    <Ctx.Provider value={open}>
      {children}
      <Dialog open={!!current} onOpenChange={(o) => !o && setCurrent(null)}>
        <DialogContent>
          {current && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Construction className="h-5 w-5 text-accent" />
                  아직 {current.status === 'partial' ? '일부만 구현된' : '구현되지 않은'} 기능입니다
                </DialogTitle>
                <DialogDescription>{current.label}</DialogDescription>
              </DialogHeader>
              <div className="space-y-2 text-sm">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={current.status === 'partial' ? 'accent' : 'outline'}>{STATUS_LABEL[current.status]}</Badge>
                  <Badge variant="secondary">
                    {current.task} · {TASKS[current.task] ?? ''}
                  </Badge>
                </div>
                <p className="rounded-md bg-secondary/50 p-3 leading-relaxed">{current.note}</p>
              </div>
              <DialogFooter>
                <Button variant="outline" asChild onClick={() => setCurrent(null)}>
                  <Link to="/roadmap">기능 지도 보기</Link>
                </Button>
                <Button onClick={() => setCurrent(null)}>확인</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Ctx.Provider>
  )
}

/** `const notReady = useNotReady(); onClick={() => notReady('manage.delete')}` */
export function useNotReady(): Open {
  return useContext(Ctx)
}

/** 미구현 기능 자리의 버튼. 눌러 보면 무엇이 빠졌는지 알 수 있다. */
export function PlannedButton({
  feature: id,
  children,
  size = 'sm',
  variant = 'outline',
  className,
}: {
  feature: string
  children: ReactNode
  size?: 'sm' | 'default'
  variant?: 'outline' | 'ghost' | 'default' | 'secondary'
  className?: string
}) {
  const open = useNotReady()
  const f = feature(id)
  return (
    <Button size={size} variant={variant} className={className} onClick={() => open(id)} type="button">
      {children}
      <span className="ml-1.5 rounded bg-accent/20 px-1 text-[10px] font-medium text-amber-700">
        {f?.status === 'partial' ? '일부' : '준비중'}
      </span>
    </Button>
  )
}

/** 화면 한 구역 전체가 아직 없을 때 — 무엇이 들어올 자리인지 보여 준다. */
export function PlannedSection({ feature: id, title }: { feature: string; title?: string }) {
  const open = useNotReady()
  const f = feature(id)
  return (
    <button
      type="button"
      onClick={() => open(id)}
      className="w-full rounded-md border border-dashed bg-secondary/20 p-5 text-left transition-colors hover:border-accent hover:bg-accent/5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{title ?? f?.label ?? id}</h2>
        <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[11px] font-medium text-amber-700">
          {f ? `${STATUS_LABEL[f.status]} · ${f.task}` : '미구현'}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">{f?.note}</p>
    </button>
  )
}
