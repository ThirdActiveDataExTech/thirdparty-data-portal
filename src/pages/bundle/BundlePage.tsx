import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Layers, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { discover } from '@/services/adminService'
import { downloadPostWithAuth } from '@/services/api'
import { relationLabel } from '@/lib/relations'
import { PlannedSection } from '@/components/common/NotReady'

// 로그인하지 않은 방문자(전체 공개 데이터셋)에게도 묶음이 나오는 예시다
const EXAMPLES = [
  '패션 소비 트렌드와 주요 구매층을 함께 보고 싶습니다',
  '반도체 업계 동향과 차세대 기술을 함께 보고 싶습니다',
  '집에서 하는 운동과 건강 정보를 모으고 싶습니다',
]
/** 백엔드가 만든 근거 문장 속 관계 코드(SEMANTICALLY_RELATED 등)를 한글 표시명으로 바꾼다 */
const whyText = (why: string) => why.replace(/\b[A-Z][A-Z_]{3,}\b/g, (m) => relationLabel(m))
const REACHED: Record<string, string> = {
  search: '검색으로 찾음', relation: '관계로 확장', usage: '함께 본 데이터', both: '검색 + 확장', expanded: '관계 + 함께 봄',
}

// 데이터 합치기 — 검색어가 아니라 '하고 싶은 일'을 적으면 함께 쓸 데이터셋 묶음을 준다(C2).
// 검색으로 씨앗을 찾고, 관계(B3)로 1단계 넓힌 뒤, 순위로 합친다. 왜 묶였는지가 항목마다 붙는다.
export function BundlePage() {
  const [sp, setSp] = useSearchParams()
  const purpose = sp.get('purpose') ?? ''
  const [input, setInput] = useState(purpose)
  const { data, isLoading, error } = useQuery({ queryKey: ['bundle', purpose], queryFn: () => discover(purpose, 12), enabled: !!purpose })
  const run = (p = input) => p.trim() && setSp({ purpose: p.trim() })
  const [busy, setBusy] = useState(false)

  return (
    <div className="container max-w-5xl space-y-6 py-8">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Layers className="h-5 w-5 text-primary" />데이터 합치기</h1>
        <p className="mt-1 text-sm text-muted-foreground">활용 목적을 문장으로 적으면, 함께 쓰기 좋은 데이터셋을 묶어 근거와 함께 보여 드립니다.</p>
      </div>
      <div className="flex gap-2">
        <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()}
          placeholder="예) 패션 소비 트렌드와 주요 구매층을 함께 보고 싶습니다" />
        <Button onClick={() => run()}><Search className="mr-1.5 h-4 w-4" />묶기</Button>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-muted-foreground">예시</span>
        {EXAMPLES.map((e) => (
          <Badge key={e} variant="outline" className="cursor-pointer hover:bg-secondary" onClick={() => { setInput(e); run(e) }}>{e}</Badge>
        ))}
      </div>

      {!purpose ? (
        <div className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">
          <Layers className="mx-auto mb-2 h-6 w-6 text-primary/60" />
          활용 목적을 입력하거나 위 예시를 눌러 주세요.
        </div>
      ) : isLoading ? (
        <div className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">함께 쓸 데이터셋을 찾는 중입니다...</div>
      ) : error ? (
        <div className="rounded-md border border-destructive/40 p-6 text-sm text-destructive">묶음을 만들지 못했습니다: {(error as Error).message}</div>
      ) : (
        <>
          {data?.note && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">{data.note}</p>}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">묶음 {data?.bundle.length ?? 0}개</p>
            <Button size="sm" variant="outline" disabled={!data?.bundle.length || busy} onClick={async () => {
              setBusy(true)
              try {
                await downloadPostWithAuth('/v1/console/bundles/package',
                  { dataset_ids: data!.bundle.slice(0, 20).map((b) => b.dataset_id), title: purpose }, 'bundle_package.zip')
                toast.success('묶음 신뢰 패키지를 내려받았습니다')
              } catch (e) {
                toast.error(`내려받지 못했습니다: ${(e as Error).message}`)
              } finally {
                setBusy(false)
              }
            }}>{busy ? '패키지 만드는 중…' : '묶음 신뢰 패키지로 내려받기'}</Button>
          </div>
          <div className="grid gap-3">
            {data?.bundle.map((b, i) => (
              <Link key={b.dataset_id} to={`/catalog/${encodeURIComponent(b.dataset_id)}`}
                className="rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold"><span className="mr-1.5 text-primary">#{i + 1}</span>{b.title}</span>
                  <div className="flex shrink-0 gap-1">
                    <Badge variant={b.reached_by === 'both' ? 'default' : 'secondary'}>{REACHED[b.reached_by]}</Badge>
                    <Badge variant="outline" title="관련도 점수">{b.score.toFixed(4)}</Badge>
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground" title={b.why}>{whyText(b.why)}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {b.paths.filter((p) => p.how === 'relation' || p.how === 'usage').slice(0, 3).map((p, j) => (
                    <span key={j} className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">
                      ← {p.via_title} · {p.how === 'usage' ? `함께 본 ${p.people ?? 0}명` : relationLabel(p.relation_type ?? '')}
                      {p.how === 'relation' && p.shared_keywords?.length ? ` (${p.shared_keywords.slice(0, 3).join(', ')})` : ''}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="bundle.llm" />
      </div>
    </div>
  )
}
