import { Globe, Newspaper, PenLine, PlaySquare, ShoppingBag, Table2, Users, type LucideIcon } from 'lucide-react'
import { toDataType, type DataType } from '@/types/dataset'

// 데이터 유형별 아이콘 — 카드·목록에서 유형을 한눈에 구분하게 한다
const ICON: Record<DataType, LucideIcon> = {
  structured: Table2,
  video: PlaySquare,
  news: Newspaper,
  blog: PenLine,
  shopping_insight: ShoppingBag,
  persona_insight: Users,
  external_catalog: Globe,
}

const TONE: Record<DataType, string> = {
  structured: 'bg-slate-100 text-slate-700',
  video: 'bg-red-50 text-red-600',
  news: 'bg-sky-50 text-sky-700',
  blog: 'bg-emerald-50 text-emerald-700',
  shopping_insight: 'bg-amber-50 text-amber-700',
  persona_insight: 'bg-violet-50 text-violet-700',
  external_catalog: 'bg-primary/10 text-primary',
}

/** 유형 아이콘을 둥근 배지 안에 그린다 */
export function SourceTypeIcon({ type, size = 'md' }: { type: string; size?: 'sm' | 'md' }) {
  const t = toDataType(type)
  const Icon = ICON[t]
  const box = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8'
  const icon = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-lg ${box} ${TONE[t]}`} aria-hidden>
      <Icon className={icon} />
    </span>
  )
}
