import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { usePortalStats } from '@/hooks/useDatasets'
import { useNotReady } from '@/components/common/NotReady'

const EXAMPLES = ['전기차 충전', '반도체', '패션 트렌드']

export function HeroSection() {
  const navigate = useNavigate()
  const { data: stats } = usePortalStats()
  const notReady = useNotReady()
  const [mode, setMode] = useState<'keyword' | 'natural'>('keyword')
  const [query, setQuery] = useState('')

  // 검색어·방식을 들고 간다. 목업은 /search로만 보내고 입력을 버렸다.
  function go(q = query) {
    const p = new URLSearchParams()
    if (q.trim()) p.set('q', q.trim())
    if (mode === 'natural') p.set('mode', 'natural')
    navigate(`/search${p.toString() ? `?${p}` : ''}`)
  }

  const n = (v?: number) => (v == null ? '-' : v.toLocaleString())

  return (
    <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
      <div className="container py-14 grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8 items-center">
        <div className="space-y-4">
          <h1 className="text-2xl md:text-3xl font-bold leading-snug">
            데이터로 연결되는
            <br />
            <span className="text-primary">ThirdEye</span> 데이터 포털
          </h1>
          <div className="grid grid-cols-2 gap-2">
            <StatRow label="전체 데이터" value={`${n(stats?.totalData)}건`} />
            <StatRow label="데이터셋" value={`${n(stats?.totalDatasets)}개`} />
            <StatRow label="연계 플랫폼" value={`${n(stats?.totalPlatforms)}곳`} />
            <StatRow label="데이터셋 관계" value={`${n(stats?.totalRelations)}건`} />
          </div>
        </div>

        <div className="rounded-[28px] border bg-card shadow-sm p-5 space-y-3">
          <div className="inline-flex rounded-full bg-secondary p-1 text-sm">
            <button
              onClick={() => setMode('keyword')}
              className={`px-3 py-1 rounded-full ${mode === 'keyword' ? 'bg-background shadow-sm' : ''}`}
            >
              # 키워드
            </button>
            <button
              onClick={() => setMode('natural')}
              className={`px-3 py-1 rounded-full ${mode === 'natural' ? 'bg-background shadow-sm' : ''}`}
            >
              ✦ 문장
            </button>
          </div>
          <div className="flex items-center gap-2 rounded-full border bg-background px-4 py-2.5">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              className="flex-1 bg-transparent text-sm outline-none"
              placeholder={mode === 'keyword' ? '키워드를 입력하세요!' : '찾고 싶은 데이터를 문장으로 입력하세요'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && go()}
            />
            <button onClick={() => go()} className="text-sm font-medium text-primary shrink-0">
              검색
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <button onClick={() => notReady('search.popular')} className="mr-1 underline decoration-dotted">인기 검색어?</button>
            {EXAMPLES.map((k) => (
              <button key={k} onClick={() => go(k)} className="rounded-full border px-2.5 py-1 hover:bg-secondary">
                #{k}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-card/80 border px-4 py-2.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-bold text-primary">{value}</span>
    </div>
  )
}
