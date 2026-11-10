import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Hash, MessageSquareText, Search, Sparkles } from 'lucide-react'
import { usePortalStats } from '@/hooks/useDatasets'

// 로그인하지 않은 방문자에게도 결과가 나오는 예시다(전체 공개 데이터셋 기준으로 확인).
// 키워드 탭은 제목·설명·키워드 부분 일치, 문장 탭은 하이브리드 검색으로 간다.
const EXAMPLES: Record<'keyword' | 'natural', string[]> = {
  keyword: ['패션', '디지털가전', '홈트레이닝'],
  natural: ['반도체 메모리 관련 뉴스', '패션 트렌드와 성별 연령 분포', '홈트레이닝 루틴과 기구 후기'],
}

export function HeroSection() {
  const navigate = useNavigate()
  const { data: stats } = usePortalStats()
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
    <section className="relative isolate overflow-hidden bg-navy text-white">
      {/* 배경: 은은한 격자 + 빛번짐 */}
      <div className="absolute inset-0 -z-10 bg-grid-fade bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-primary/40 blur-[120px]" />
      <div className="absolute -bottom-40 -right-24 -z-10 h-[360px] w-[480px] rounded-full bg-indigo-500/25 blur-[110px]" />

      <div className="container flex flex-col items-center pb-28 pt-16 text-center md:pt-20">
        <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-sky-300" />
          써드파티 액티브 메타데이터 플랫폼
        </span>
        <h1 className="mt-5 animate-fade-up text-[34px] font-bold leading-[1.25] md:text-5xl md:leading-[1.2]">
          흩어진 데이터를
          <br />
          <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-indigo-200 bg-clip-text text-transparent">관계로 잇는</span> 데이터 포털
        </h1>
        <p className="mt-4 max-w-2xl animate-fade-up text-[15px] leading-relaxed text-white/65 md:text-base">
          블로그·뉴스·영상·쇼핑 인사이트와 외부 공공 포털의 메타데이터를 한곳에서 찾고,
          함께 쓰면 좋은 데이터까지 묶어 보세요.
        </p>

        {/* 검색 */}
        <div className="mt-9 w-full max-w-3xl animate-fade-up rounded-2xl bg-white p-2 text-foreground shadow-2xl shadow-black/30 ring-1 ring-white/20">
          <div className="flex items-center gap-1 px-2 pb-2 pt-1">
            {(['keyword', 'natural'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  mode === m ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {m === 'keyword' ? <Hash className="h-3.5 w-3.5" /> : <MessageSquareText className="h-3.5 w-3.5" />}
                {m === 'keyword' ? '키워드 검색' : '문장으로 검색'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-14 flex-1 items-center gap-3 rounded-xl bg-secondary/70 px-4 ring-primary/20 focus-within:bg-white focus-within:ring-4">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
              <input
                className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/80"
                placeholder={mode === 'keyword' ? '찾고 싶은 데이터의 키워드를 입력해 주세요' : '예) 반도체 업계 최근 동향을 알고 싶습니다'}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && go()}
              />
            </div>
            <button
              onClick={() => go()}
              className="inline-flex h-14 items-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-primary-foreground shadow-glow transition-all hover:bg-primary/90 active:scale-[0.98]"
            >
              검색
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-4 flex animate-fade-up flex-wrap items-center justify-center gap-2 text-[13px]">
          <span className="text-white/50">추천 검색어</span>
          {EXAMPLES[mode].map((k) => (
            <button
              key={k}
              onClick={() => go(k)}
              className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-white/80 transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
            >
              {mode === 'keyword' ? `#${k}` : k}
            </button>
          ))}
        </div>

        {/* 통계 */}
        <dl className="mt-12 grid w-full max-w-4xl grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur md:grid-cols-4">
          <StatRow label="수집한 데이터" value={n(stats?.totalData)} unit="건" />
          <StatRow label="데이터셋" value={n(stats?.totalDatasets)} unit="개" />
          <StatRow label="연계 플랫폼" value={n(stats?.totalPlatforms)} unit="곳" />
          <StatRow label="데이터셋 관계" value={n(stats?.totalRelations)} unit="건" />
        </dl>
      </div>
    </section>
  )
}

function StatRow({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="border-white/10 px-6 py-5 text-left [&:not(:first-child)]:border-l max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(n+3)]:border-t">
      <dt className="text-xs font-medium text-white/50">{label}</dt>
      <dd className="mt-1 flex items-baseline gap-1">
        <span className="font-num text-2xl font-bold tracking-tight md:text-3xl">{value}</span>
        <span className="text-sm text-white/50">{unit}</span>
      </dd>
    </div>
  )
}
