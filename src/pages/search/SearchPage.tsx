import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Sparkles } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SearchFilters } from '@/components/search/SearchFilters'
import { ResultGroupAccordion } from '@/components/search/ResultGroupAccordion'
import { useConditionSearch, useNaturalLanguageSearch } from '@/hooks/useSearch'
import { DEMO_NL_QUERY } from '@/services/searchService'

const POPULAR_KEYWORDS = ['심혈관', '교통', '의료AI', '정책자금']

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState<'keyword' | 'natural'>('keyword')
  const [keywordInput, setKeywordInput] = useState('')
  const [naturalInput, setNaturalInput] = useState(DEMO_NL_QUERY)
  const [submittedKeyword, setSubmittedKeyword] = useState('')
  const [submittedNatural, setSubmittedNatural] = useState('')
  const [publisher, setPublisher] = useState('')
  const [sourceType, setSourceType] = useState('')
  const [subject, setSubject] = useState(searchParams.get('subject') ?? '')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  useEffect(() => {
    const param = searchParams.get('subject')
    if (param) setSubject(param)
  }, [searchParams])

  const conditionQuery = useConditionSearch(
    {
      keyword: submittedKeyword || undefined,
      subject: subject || undefined,
      publisher: publisher || undefined,
      sourceType: sourceType || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    },
    mode === 'keyword'
  )
  const naturalQuery = useNaturalLanguageSearch(submittedNatural, mode === 'natural')

  const active = mode === 'keyword' ? conditionQuery : naturalQuery

  function handleSearch() {
    if (mode === 'keyword') {
      setSubmittedKeyword(keywordInput)
    } else {
      setSubmittedNatural(naturalInput)
    }
  }

  function handleReset() {
    setPublisher('')
    setSourceType('')
    setSubject('')
    setDateFrom('')
    setDateTo('')
  }

  return (
    <div className="container py-8 space-y-6">
      {/* 검색 영역 */}
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <Tabs value={mode} onValueChange={(v) => setMode(v as 'keyword' | 'natural')}>
          <TabsList>
            <TabsTrigger value="keyword"># 키워드검색</TabsTrigger>
            <TabsTrigger value="natural">
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              문장검색
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <Input
            placeholder={
              mode === 'keyword' ? '키워드를 입력하세요!' : '찾고 싶은 데이터를 문장으로 입력하세요'
            }
            value={mode === 'keyword' ? keywordInput : naturalInput}
            onChange={(e) =>
              mode === 'keyword' ? setKeywordInput(e.target.value) : setNaturalInput(e.target.value)
            }
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch}>
            <Search className="h-4 w-4 mr-1.5" />
            검색
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {POPULAR_KEYWORDS.map((k) => (
            <Badge
              key={k}
              variant="outline"
              className="cursor-pointer hover:bg-secondary"
              onClick={() => {
                setMode('keyword')
                setKeywordInput(k)
                setSubmittedKeyword(k)
              }}
            >
              #{k}
            </Badge>
          ))}
        </div>
      </div>

      {/* 본문: 필터 / 결과 그룹 / 최근 본 데이터셋 */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr_220px] gap-6">
        <SearchFilters
          publisher={publisher}
          onPublisherChange={setPublisher}
          sourceType={sourceType}
          onSourceTypeChange={setSourceType}
          subject={subject}
          onSubjectChange={setSubject}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
          onReset={handleReset}
        />

        <div>
          {active.isLoading ? (
            <div className="rounded-md border p-10 text-center text-sm text-muted-foreground">
              검색 중입니다...
            </div>
          ) : (
            <ResultGroupAccordion groups={active.groups} />
          )}
        </div>

        <aside className="rounded-md border bg-card p-4 h-fit">
          <h3 className="font-semibold text-sm mb-3">최근 본 데이터셋</h3>
          <p className="text-xs text-muted-foreground">최근에 조회한 데이터셋이 없습니다.</p>
        </aside>
      </div>
    </div>
  )
}
