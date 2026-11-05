import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useFacets } from '@/hooks/useCatalog'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'

interface Props {
  publisher: string
  onPublisherChange: (v: string) => void
  sourceType: string
  onSourceTypeChange: (v: string) => void
  category: string
  onCategoryChange: (v: string) => void
  dateFrom: string
  dateTo: string
  onDateFromChange: (v: string) => void
  onDateToChange: (v: string) => void
  onReset: () => void
  /** 문장검색은 필터를 쓰지 않는다 — 검색 순위가 곧 결과다 */
  disabled?: boolean
}

// 선택지는 전부 데이터에서 뽑는다(/v1/console/facets). 건수를 함께 보여 줘서
// 고르기 전에 몇 건이 남는지 알 수 있게 한다.
export function SearchFilters(p: Props) {
  const { data: facets } = useFacets()

  return (
    <aside className="rounded-md border bg-card p-4 h-fit space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">필터</h3>
        {p.disabled && <span className="text-[11px] text-muted-foreground">문장검색에는 적용되지 않음</span>}
      </div>

      <fieldset disabled={p.disabled} className="space-y-5 disabled:opacity-50">
        <FilterSelect
          label="데이터 유형"
          value={p.sourceType}
          onChange={p.onSourceTypeChange}
          options={(facets?.source_types ?? []).map((f) => ({
            value: f.value,
            label: `${sourceTypeLabel(f.value)} (${f.count})`,
          }))}
        />
        <FilterSelect
          label="분류"
          value={p.category}
          onChange={p.onCategoryChange}
          options={(facets?.categories ?? []).map((f) => ({ value: f.value, label: `${f.value} (${f.count})` }))}
        />
        <FilterSelect
          label="발행기관"
          value={p.publisher}
          onChange={p.onPublisherChange}
          options={(facets?.publishers ?? []).map((f) => ({ value: f.value, label: `${f.value} (${f.count})` }))}
        />

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">등록일</p>
          <div className="space-y-1.5">
            <Input type="date" value={p.dateFrom} onChange={(e) => p.onDateFromChange(e.target.value)}
              className="text-sm" aria-label="시작일" />
            <Input type="date" value={p.dateTo} onChange={(e) => p.onDateToChange(e.target.value)}
              className="text-sm" aria-label="종료일" />
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full" onClick={p.onReset} type="button">
          필터 초기화
        </Button>
      </fieldset>
    </aside>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <select
        className="w-full rounded-md border bg-background px-2 py-1.5 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">전체</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
