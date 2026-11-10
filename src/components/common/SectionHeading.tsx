import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** 섹션 머리 — 작은 머리말(eyebrow) + 제목 + 설명 + (선택) 오른쪽 링크 */
export function SectionHeading({
  eyebrow, title, desc, action, center = false, className,
}: {
  eyebrow: string
  title: string
  desc?: string
  action?: { label: string; to: string }
  center?: boolean
  className?: string
}) {
  return (
    <div className={cn('mb-7 flex items-end justify-between gap-4', center && 'flex-col items-center text-center', className)}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight">{title}</h2>
        {desc && <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>}
      </div>
      {action && (
        <Link to={action.to} className="group inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">
          {action.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
