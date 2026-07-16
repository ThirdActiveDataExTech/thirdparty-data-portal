import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CATEGORIES } from '@/lib/constants'
import { getPublisherOptions, SOURCE_TYPE_OPTIONS } from '@/lib/searchFilterOptions'

interface Props {
  publisher: string
  onPublisherChange: (v: string) => void
  sourceType: string
  onSourceTypeChange: (v: string) => void
  subject: string
  onSubjectChange: (v: string) => void
  dateFrom: string
  dateTo: string
  onDateFromChange: (v: string) => void
  onDateToChange: (v: string) => void
  onReset: () => void
}

export function SearchFilters({
  publisher,
  onPublisherChange,
  sourceType,
  onSourceTypeChange,
  subject,
  onSubjectChange,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onReset,
}: Props) {
  const publishers = getPublisherOptions()

  return (
    <aside className="rounded-md border bg-card p-4 h-fit space-y-5">
      <h3 className="font-semibold text-sm">필터</h3>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">발행기관</p>
        <select
          className="w-full rounded-md border bg-background px-2 py-1.5 text-sm"
          value={publisher}
          onChange={(e) => onPublisherChange(e.target.value)}
        >
          <option value="">전체</option>
          {publishers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">소스 유형</p>
        <select
          className="w-full rounded-md border bg-background px-2 py-1.5 text-sm"
          value={sourceType}
          onChange={(e) => onSourceTypeChange(e.target.value)}
        >
          <option value="">전체</option>
          {SOURCE_TYPE_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">주제</p>
        <select
          className="w-full rounded-md border bg-background px-2 py-1.5 text-sm"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
        >
          <option value="">전체</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">생성일시</p>
        <div className="space-y-1.5">
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="text-sm"
            aria-label="시작일"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="text-sm"
            aria-label="종료일"
          />
        </div>
        <p className="text-[11px] text-muted-foreground">생성일시가 범위에 포함되면 표시됩니다.</p>
      </div>

      <Button variant="outline" size="sm" className="w-full" onClick={onReset}>
        필터 초기화
      </Button>
    </aside>
  )
}
