import { FolderTree } from 'lucide-react'

// 데이터셋 분류를 다시 정비하는 동안(분류 확정 0건) 분류 기반 화면에 대신 보여 주는 안내.
// 분류가 하나라도 확정되면 각 화면이 원래 차트·목록을 그린다.
export function CategoryPending({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  if (compact) {
    return (
      <div className={`flex items-start gap-2 rounded-md bg-secondary/50 px-2.5 py-2 text-xs text-muted-foreground ${className}`}>
        <FolderTree className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
        <span>분류 체계를 정비하고 있습니다. 분류가 확정되면 여기서 고를 수 있습니다.</span>
      </div>
    )
  }
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/60 px-6 py-12 text-center ${className}`}>
      <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <FolderTree className="h-6 w-6" aria-hidden />
      </span>
      <p className="font-semibold">분류 체계를 정비하고 있습니다</p>
      <p className="mt-1 text-sm text-muted-foreground">분류가 확정되면 분야별 데이터가 여기에 표시됩니다.</p>
    </div>
  )
}
