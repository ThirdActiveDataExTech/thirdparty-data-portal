import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Sparkles, PlaySquare } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SearchFilters } from '@/components/search/SearchFilters'
import { ResultGroupAccordion } from '@/components/search/ResultGroupAccordion'
import { SearchEvidence } from '@/components/search/SearchEvidence'
import { ItemResultCard } from '@/components/search/ItemResultCard'
import { useConditionSearch, useItemSearch, useNaturalLanguageSearch } from '@/hooks/useSearch'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import type { ItemSource } from '@/services/searchService'
import { DATA_TYPE_LABEL, toDataType } from '@/types/dataset'
import { PlannedButton } from '@/components/common/NotReady'

type Mode = 'keyword' | 'natural' | 'content'

// 실제 수집된 데이터에서 고른 예시다. 검색 기록을 남기지 않으므로 '인기 검색어'라고 부르지 않는다.
// 로그인하지 않은 방문자는 전체 공개 데이터셋만 보므로, 그 범위에서 결과가 나오는 것으로 골랐다.
const EXAMPLES: Record<Mode, string[]> = {
  keyword: ['패션', '디지털가전', '뉴스', '건강'],
  natural: ['반도체 메모리 관련 뉴스', '패션 트렌드와 성별 연령 분포', '쓰레기를 줄이는 생활', '암 건강 정보 영상'],
  content: [],
}
// 콘텐츠검색은 고른 콘텐츠 종류(영상·뉴스·블로그)에 맞는 예시를 보여 준다
const CONTENT_EXAMPLES: Record<ItemSource, string[]> = {
  video: ['치질 수술 후 회복', '암 예방 식습관'],
  news: ['HBM 반도체', '양자컴퓨터'],
  blog: ['홈트레이닝 루틴', '쓰레기 줄이기'],
}

const ITEM_SOURCES: { value: ItemSource; label: string }[] = [
  { value: 'video', label: '영상' },
  { value: 'news', label: '뉴스' },
  { value: 'blog', label: '블로그' },
]

export function SearchPage() {
  // 검색 조건은 URL에 둔다 — 새로고침·뒤로가기·링크 공유가 그대로 된다.
  // (목업은 메인에서 검색어를 넣어도 /search로만 이동하고 검색어를 버렸다)
  const [sp, setSp] = useSearchParams()
  const mode = (sp.get('mode') as Mode) || 'keyword'
  const submitted = sp.get('q') ?? ''
  const itemSource = (sp.get('source') as ItemSource) || 'video'
  const [input, setInput] = useState(submitted)

  const filters = {
    publisher: sp.get('publisher') ?? '',
    sourceType: sp.get('type') ?? '',
    category: sp.get('category') ?? '',
    dateFrom: sp.get('from') ?? '',
    dateTo: sp.get('to') ?? '',
  }

  function patch(next: Record<string, string | undefined>) {
    const p = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v)
      else p.delete(k)
    }
    setSp(p, { replace: false })
  }

  const condition = useConditionSearch(
    {
      keyword: submitted || undefined,
      category: filters.category || undefined,
      publisher: filters.publisher || undefined,
      sourceType: filters.sourceType || undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
    },
    mode === 'keyword',
  )
  const natural = useNaturalLanguageSearch(submitted, mode === 'natural')
  const content = useItemSearch(submitted, itemSource, mode === 'content')

  const run = (q = input) => patch({ q: q.trim() || undefined })

  return (
    <div className="container py-8 space-y-6">
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <Tabs value={mode} onValueChange={(v) => patch({ mode: v === 'keyword' ? undefined : v })}>
          <TabsList>
            <TabsTrigger value="keyword"># 키워드검색</TabsTrigger>
            <TabsTrigger value="natural">
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              문장검색
            </TabsTrigger>
            <TabsTrigger value="content">
              <PlaySquare className="h-3.5 w-3.5 mr-1" />
              콘텐츠검색
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap gap-1.5">
          <PlannedButton feature="w1.catalog" variant="secondary">정형 데이터 (data.go.kr·KOSIS)</PlannedButton>
          <PlannedButton feature="w1.attr" variant="secondary">현황 메타데이터 17종 필터</PlannedButton>
          <PlannedButton feature="search.autocomplete" variant="secondary">자동완성</PlannedButton>
          <PlannedButton feature="w1.mlCatalog" variant="secondary">ML 카탈로그</PlannedButton>
        </div>
        <p className="text-xs text-muted-foreground">
          {mode === 'keyword' && '데이터셋의 제목·설명·키워드에서 찾습니다. 왼쪽 필터를 함께 쓸 수 있습니다.'}
          {mode === 'natural' && '문장의 의미와 핵심 낱말을 함께 봅니다(하이브리드 검색). 결과는 관련도 순입니다.'}
          {mode === 'content' && '데이터셋 안의 영상·기사·글을 하나씩 찾습니다. 영상은 AI 요약을 함께 보여 드립니다.'}
        </p>

        <div className="flex gap-2">
          {mode === 'content' && (
            <select
              className="rounded-md border bg-background px-2 text-sm"
              value={itemSource}
              onChange={(e) => patch({ source: e.target.value === 'video' ? undefined : e.target.value })}
              aria-label="콘텐츠 종류"
            >
              {ITEM_SOURCES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          )}
          <Input
            placeholder={mode === 'natural' ? '찾고 싶은 데이터를 문장으로 입력해 주세요' : '검색어를 입력해 주세요'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
          />
          <Button onClick={() => run()}>
            <Search className="h-4 w-4 mr-1.5" />
            검색
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <PlannedButton feature="search.advFilter" variant="ghost">상세 필터 (조건 그룹)</PlannedButton>
          <PlannedButton feature="search.synonym" variant="ghost">동의어 확장</PlannedButton>
          <PlannedButton feature="w1.groupResults" variant="ghost">관계로 묶어 보기</PlannedButton>
          <PlannedButton feature="search.fieldWeight" variant="ghost">필드 가중치</PlannedButton>
          <PlannedButton feature="search.saved" variant="ghost">검색 조건 저장</PlannedButton>
          <span className="text-xs text-muted-foreground mx-1">예시</span>
          {(mode === 'content' ? CONTENT_EXAMPLES[itemSource] : EXAMPLES[mode]).map((k) => (
            <Badge
              key={k}
              variant="outline"
              className="cursor-pointer hover:bg-secondary"
              onClick={() => {
                setInput(k)
                run(k)
              }}
            >
              {k}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr_220px] gap-6">
        <SearchFilters
          disabled={mode !== 'keyword'}
          publisher={filters.publisher}
          onPublisherChange={(v) => patch({ publisher: v })}
          sourceType={filters.sourceType}
          onSourceTypeChange={(v) => patch({ type: v })}
          category={filters.category}
          onCategoryChange={(v) => patch({ category: v })}
          dateFrom={filters.dateFrom}
          dateTo={filters.dateTo}
          onDateFromChange={(v) => patch({ from: v })}
          onDateToChange={(v) => patch({ to: v })}
          onReset={() => patch({ publisher: undefined, type: undefined, category: undefined, from: undefined, to: undefined })}
        />

        <div className="space-y-3 min-w-0">
          {mode === 'keyword' && (
            <Results loading={condition.isLoading} error={condition.error}>
              <ResultGroupAccordion groups={condition.groups} />
            </Results>
          )}

          {mode === 'natural' &&
            (!submitted ? (
              <Empty>찾고 싶은 데이터를 문장으로 입력해 주세요.</Empty>
            ) : (
              <Results loading={natural.isLoading} error={natural.error}>
                <SearchEvidence tokens={natural.tokens} rarest={natural.rarest} />
                <ResultGroupAccordion groups={natural.groups} />
              </Results>
            ))}

          {mode === 'content' &&
            (!submitted ? (
              <Empty>영상·기사·글에서 찾을 내용을 입력해 주세요.</Empty>
            ) : (
              <Results loading={content.isLoading} error={content.error}>
                {content.data && (
                  <>
                    <SearchEvidence tokens={[]} rarest={content.data.rarest_token} />
                    <p className="text-sm text-muted-foreground">
                      {ITEM_SOURCES.find((s) => s.value === itemSource)?.label} {content.data.total}건
                    </p>
                    {content.data.items.length === 0 ? (
                      <Empty>결과가 없습니다. 다른 표현으로 다시 찾아 주세요.</Empty>
                    ) : (
                      content.data.items.map((it, i) => <ItemResultCard key={it.id} item={it} rank={i + 1} />)
                    )}
                  </>
                )}
              </Results>
            ))}
        </div>

        <RecentlyViewed />
      </div>
    </div>
  )
}

function Results({
  loading,
  error,
  children,
}: {
  loading: boolean
  error: unknown
  children: React.ReactNode
}) {
  if (loading) return <Empty>검색 중입니다...</Empty>
  if (error)
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
        검색하지 못했습니다: {(error as Error).message}
      </div>
    )
  return <>{children}</>
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">{children}</div>
}

function RecentlyViewed() {
  const { items, clear } = useRecentlyViewed()
  return (
    <aside className="rounded-md border bg-card p-4 h-fit">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-sm">최근 본 데이터셋</h3>
        {items.length > 0 && (
          <button onClick={clear} className="text-[11px] text-muted-foreground hover:text-foreground">
            지우기
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">최근에 조회한 데이터셋이 없습니다.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((r) => (
            <li key={r.dataset_id}>
              <Link to={`/catalog/${encodeURIComponent(r.dataset_id)}`} className="block text-sm leading-snug hover:text-primary">
                {r.title}
              </Link>
              <span className="text-[11px] text-muted-foreground">{DATA_TYPE_LABEL[toDataType(r.dataType)]}</span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
