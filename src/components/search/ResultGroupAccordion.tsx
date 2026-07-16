import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { SearchResultCard } from '@/components/search/SearchResultCard'
import type { SearchResultGroup } from '@/types/dataset'

// 검색 결과를 전체데이터 / 정형데이터 / 뉴스데이터 / 유튜브데이터 / 블로그데이터로 묶어
// 폴딩/언폴딩(아코디언) 가능한 형태로 렌더링한다.
export function ResultGroupAccordion({ groups }: { groups: SearchResultGroup[] }) {
  if (groups.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">
        검색 결과가 없습니다. 다른 키워드로 다시 검색해보세요.
      </div>
    )
  }

  const defaultOpen = groups.map((g) => g.dataType)

  return (
    <Accordion type="multiple" defaultValue={defaultOpen} className="rounded-md border">
      {groups.map((group) => (
        <AccordionItem key={group.dataType} value={group.dataType}>
          <AccordionTrigger
            className={group.dataType === 'all' ? 'bg-primary text-primary-foreground rounded-t-md hover:bg-primary' : ''}
          >
            <span>
              {group.label} <span className="font-normal opacity-80">({group.count}건)</span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            {group.results.length === 0 ? (
              <p className="text-sm text-muted-foreground py-2">해당 유형의 결과가 없습니다.</p>
            ) : (
              <div className="grid gap-3">
                {group.results.map((r) => (
                  <SearchResultCard key={r.dataset_id} dataset={r} />
                ))}
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
