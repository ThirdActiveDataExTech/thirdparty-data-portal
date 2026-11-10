import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { useFacets } from '@/hooks/useCatalog'
import { TAXONOMY } from '@/lib/constants'
import type { FacetValue } from '@/services/catalogService'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { CategoryPending } from '@/components/status/CategoryPending'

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
        {p.disabled && <span className="text-[11px] text-muted-foreground">문장검색에는 적용되지 않습니다</span>}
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
        {facets && (facets.categories ?? []).every((f) => f.count === 0) && !p.category ? (
          // 분류 재정비 중 — 0건짜리 목록 대신 짧은 안내만 둔다
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">분류</p>
            <CategoryPending compact />
          </div>
        ) : (
          <CategoryTree value={p.category} onChange={p.onCategoryChange}
            majors={facets?.categories ?? []} subs={facets?.subcategories ?? []} />
        )}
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

/** 공통 분류 트리 — 대분류를 펼치면 중분류. 건수 0인 중분류는 숨긴다(76개를 다 펼치면 못 쓴다) */
function CategoryTree({ value, onChange, majors, subs }: { value: string; onChange: (v: string) => void; majors: FacetValue[]; subs: FacetValue[] }) {
  const major = value.split(' > ')[0]
  const [open, setOpen] = useState<string | null>(major || null)
  const mCount = new Map(majors.map((m) => [m.value, m.count]))
  const sCount = new Map(subs.map((s) => [s.value, s.count]))
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">분류</p>
      <button type="button" onClick={() => onChange('')} className={`block w-full rounded px-1.5 py-1 text-left text-sm ${!value ? 'font-semibold text-primary' : 'hover:bg-secondary'}`}>
        전체
      </button>
      {Object.keys(TAXONOMY).map((m) => {
        const n = mCount.get(m) ?? 0
        const children = TAXONOMY[m].map((x) => `${m} > ${x}`).filter((c) => (sCount.get(c) ?? 0) > 0)
        return (
          <div key={m}>
            <div className="flex items-center">
              <button type="button" onClick={() => setOpen(open === m ? null : m)} className="p-0.5 text-muted-foreground" aria-label={`${m} 펼치기`}>
                <ChevronRight className={`h-3.5 w-3.5 transition-transform ${open === m ? 'rotate-90' : ''}`} />
              </button>
              <button type="button" onClick={() => onChange(m)} disabled={!n}
                className={`flex-1 rounded px-1 py-1 text-left text-sm disabled:opacity-40 ${value === m ? 'font-semibold text-primary' : 'hover:bg-secondary'}`}>
                {m} <span className="text-xs text-muted-foreground">({n})</span>
              </button>
            </div>
            {open === m && children.map((c) => (
              <button key={c} type="button" onClick={() => onChange(c)}
                className={`ml-5 block w-[calc(100%-1.25rem)] rounded px-1.5 py-0.5 text-left text-xs ${value === c ? 'font-semibold text-primary' : 'text-foreground/80 hover:bg-secondary'}`}>
                {c.split(' > ')[1]} <span className="text-muted-foreground">({sCount.get(c)})</span>
              </button>
            ))}
          </div>
        )
      })}
    </div>
  )
}
