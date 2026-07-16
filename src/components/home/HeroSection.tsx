import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { usePortalStats } from '@/hooks/useDatasets'

export function HeroSection() {
  const navigate = useNavigate()
  const { data: stats } = usePortalStats()
  const [mode, setMode] = useState<'keyword' | 'natural'>('keyword')
  const [query, setQuery] = useState('')

  function handleSearch() {
    navigate(`/search`)
  }

  return (
    <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
      <div className="container py-14 grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8 items-center">
        <div className="space-y-4">
          <h1 className="text-2xl md:text-3xl font-bold leading-snug">
            데이터로 연결되는
            <br />
            <span className="text-primary">ThirdEye</span> 데이터 포털
          </h1>
          <div className="space-y-2">
            <StatRow label="전체 데이터" value={stats ? `${stats.totalData.toLocaleString()}건` : '-'} />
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
              placeholder={
                mode === 'keyword' ? '키워드를 입력하세요!' : '찾고 싶은 데이터를 문장으로 입력하세요'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} className="text-sm font-medium text-primary shrink-0">
              검색
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
            <span className="rounded-full border px-2.5 py-1">#심혈관</span>
            <span className="rounded-full border px-2.5 py-1">#교통</span>
            <span className="rounded-full border px-2.5 py-1">#의료AI</span>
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
