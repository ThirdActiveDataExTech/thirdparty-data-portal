import { useEffect, useState } from 'react'
import { SearchResultCard } from '@/components/search/SearchResultCard'
import { Pager } from '@/components/common/Pager'
import type { SearchResultGroup } from '@/types/dataset'
import { useAuth } from '@/hooks/useAuth'

const SIZES = [10, 20, 50]

// 결과를 유형 탭으로 나누고 페이지로 끊는다(참고: 모비젠 DATA CATALOG 통합검색 '10개씩 보기').
// 목업은 '전체' 묶음과 유형별 묶음을 한꺼번에 펼쳐 같은 결과가 두 번씩 나왔다.
export function ResultGroupAccordion({ groups }: { groups: SearchResultGroup[] }) {
  const [tab, setTab] = useState<string>('all')
  const [size, setSize] = useState(10)
  const [page, setPage] = useState(1)
  const { user } = useAuth()
  useEffect(() => { setTab('all'); setPage(1) }, [groups])

  if (groups.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">
        검색 결과가 없습니다. 다른 검색어나 필터로 다시 찾아 주세요.
        {/* 비로그인 방문자는 전체 공개 데이터셋만 본다 */}
        {!user && <p className="mt-1.5 text-xs">일부 데이터셋은 로그인한 뒤에 검색됩니다.</p>}
      </div>
    )
  }
  const g = groups.find((x) => x.dataType === tab) ?? groups[0]
  const pages = Math.max(1, Math.ceil(g.results.length / size))
  const shown = g.results.slice((page - 1) * size, page * size)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
        <div className="flex flex-wrap gap-1">
          {groups.map((x) => (
            <button key={x.dataType} onClick={() => { setTab(x.dataType); setPage(1) }}
              className={`rounded-full px-3 py-1 text-sm ${x.dataType === g.dataType ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
              {x.label} <span className="opacity-75">{x.count}</span>
            </button>
          ))}
        </div>
        <select className="rounded-md border bg-background px-2 py-1 text-xs" value={size}
          onChange={(e) => { setSize(Number(e.target.value)); setPage(1) }} aria-label="한 쪽에 보일 개수">
          {SIZES.map((n) => <option key={n} value={n}>{n}개씩 보기</option>)}
        </select>
      </div>
      <p className="text-sm">총 <b className="text-primary">{g.count}</b>개</p>
      <div className="grid gap-3">{shown.map((r) => <SearchResultCard key={r.dataset_id} dataset={r} />)}</div>
      <Pager page={page} pages={pages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
    </div>
  )
}
