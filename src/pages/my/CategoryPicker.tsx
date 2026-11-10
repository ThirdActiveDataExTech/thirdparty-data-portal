import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Suggestion } from '@/services/myService'

// 분류 추천 고르기 — My Catalog의 분류 확정과 사용자 데이터 등록 화면이 같이 쓴다.
// 최대 `max`개, 처음 고른 것이 대표 분류다. 고르는 규칙은 부모가 `onToggle`로 정한다.
export function CategoryPicker({ suggestions, picked, onToggle, max = 3 }: {
  suggestions: Suggestion[]
  picked: string[]
  onToggle: (category: string) => void
  max?: number
}) {
  const full = picked.length >= max
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label="추천 분류">
      {suggestions.map((s) => {
        const order = picked.indexOf(s.category)
        const on = order >= 0
        const [major, minor] = s.category.includes(' > ') ? s.category.split(' > ') : ['', s.category]
        const disabled = !on && full
        return (
          <button key={s.category} type="button" aria-pressed={on} disabled={disabled} onClick={() => onToggle(s.category)}
            title={disabled ? `최대 ${max}개까지 선택할 수 있습니다` : `추천 ${s.rank}순위`}
            className={cn(
              'flex items-center gap-2.5 rounded-md border px-3 py-2 text-left text-sm transition-colors',
              on ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'bg-background hover:border-primary/60 hover:bg-secondary/40',
              disabled && 'cursor-not-allowed opacity-50 hover:border-input hover:bg-background',
            )}>
            <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]',
              on ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground')}>
              {on ? <Check className="h-3 w-3" /> : s.rank}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              {major && <span className="block text-[11px] text-muted-foreground">{major}</span>}
              <span className={cn('font-medium', on && 'text-primary')}>{minor}</span>
            </span>
            {order === 0 && <span className="shrink-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">대표</span>}
          </button>
        )
      })}
    </div>
  )
}
