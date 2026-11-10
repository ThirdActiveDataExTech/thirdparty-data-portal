import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertTriangle, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getEvalState, getLabeling, runEval, saveLabel } from '@/services/adminService'
import type { LabelCandidate, LabelingData, LabelQuery } from '@/services/adminService'
import { LogDialog, PageHead, Panel } from '@/pages/admin/AdminParts'

const GRADES: [number, string][] = [[0, '무관'], [1, '부분 관련'], [2, '적합']]
const GRADE_ON: Record<number, string> = {
  0: 'border-slate-500 bg-slate-500 text-white',
  1: 'border-amber-500 bg-amber-500 text-white',
  2: 'border-emerald-600 bg-emerald-600 text-white',
}
const KEY = ['labeling'] as const

type Pos = { q: number; c: number }

const ungraded = (q: LabelQuery) => q.candidates.filter((c) => c.grade === null).length

/** 처음 열었을 때 갈 곳 — 첫 미채점 후보 */
function firstUngraded(qs: LabelQuery[]): Pos {
  for (let q = 0; q < qs.length; q++) {
    const c = qs[q].candidates.findIndex((x) => x.grade === null)
    if (c >= 0) return { q, c }
  }
  return { q: 0, c: 0 }
}

/** 채점 직후 갈 곳 — 같은 질의의 다음 미채점 → 같은 질의의 앞쪽 미채점 → 다음 질의의 첫 미채점 */
function nextUngraded(qs: LabelQuery[], from: Pos): Pos | null {
  const cs = qs[from.q].candidates
  for (let c = from.c + 1; c < cs.length; c++) if (cs[c].grade === null) return { q: from.q, c }
  for (let c = 0; c < from.c; c++) if (cs[c].grade === null) return { q: from.q, c }
  for (let k = 1; k < qs.length; k++) {
    const q = (from.q + k) % qs.length
    const c = qs[q].candidates.findIndex((x) => x.grade === null)
    if (c >= 0) return { q, c }
  }
  return null
}

function withGrade(d: LabelingData, qid: string, docId: string, g: number | null): LabelingData {
  const queries = d.queries.map((q) => q.query_id !== qid ? q
    : { ...q, candidates: q.candidates.map((c) => (c.doc_id === docId ? { ...c, grade: g } : c)) })
  const all = queries.flatMap((q) => q.candidates)
  return { ...d, queries, progress: { total: all.length, done: all.filter((c) => c.grade !== null).length } }
}

const fmtDuration = (s?: number | null) => {
  if (s == null) return null
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`
}
// maxresdefault는 없는 영상이 있다 — 항상 있는 중간 크기로 바꿔 쓴다
const thumb = (u?: string | null) => (u ? u.replace(/(maxres|sd|hq)default/, 'mqdefault') : null)

/** 서버 파일이 사라질 때를 대비한 사본 — 원래 파일과 같은 모양(질의·후보·등급)으로 내려받는다 */
function downloadPool(d: LabelingData) {
  const pool = d.queries.map((q) => ({
    query_id: q.query_id, query: q.query,
    candidates: q.candidates.map((c) => ({ doc_id: c.doc_id, title: c.title, grade: c.grade })),
  }))
  const blob = new Blob([JSON.stringify(pool, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  // 숫자만 남긴다(YYYYMMDDHHmm). 대괄호 정규식은 Tailwind가 클래스로 오인해 깨진 CSS를 만든다
  a.download = `pool_for_labeling_${new Date().toISOString().slice(0, 16).replace(/\D/g, '')}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">{children}</kbd>
}

// 검색 평가 — C1 완료 판정이 여기 막혀 있다. 질의마다 후보를 0·1·2로 채점하면 파일에 바로 저장된다.
// 393건을 사람이 끝까지 누를 수 있게: 판단 맥락을 카드에 싣고, 키보드만으로 채점·이동하며,
// 채점하면 다음 미채점 후보로 저절로 넘어간다.
export function LabelingPage() {
  const qc = useQueryClient()
  // 저장 대기 중 다시 불러오면 낙관적 갱신이 옛 값으로 덮인다 — 자동 재조회를 끈다
  const { data, isLoading, isError, error } = useQuery({
    queryKey: KEY, queryFn: getLabeling, staleTime: Infinity, refetchOnWindowFocus: false,
  })
  const evalState = useQuery({ queryKey: ['eval-state'], queryFn: () => getEvalState('video'),
    refetchInterval: (q) => (q.state.data?.running ? 3000 : false) })
  const [picked, setPicked] = useState<Pos | null>(null)
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const saveChain = useRef<Promise<void>>(Promise.resolve())
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const listRefs = useRef<(HTMLButtonElement | null)[]>([])

  const queries = data?.queries ?? []
  const pos: Pos = picked ?? firstUngraded(queries)
  const q = queries[pos.q] as LabelQuery | undefined

  // 지금 질의는 다 채점해도 목록에 남긴다 — 사라지면 어디서 왔는지 잃는다
  const visible = queries.map((x, j) => ({ x, j })).filter(({ x, j }) => !onlyOpen || ungraded(x) > 0 || j === pos.q)

  useEffect(() => { cardRefs.current[pos.c]?.scrollIntoView({ block: 'nearest' }) }, [pos.q, pos.c])
  useEffect(() => { listRefs.current[pos.q]?.scrollIntoView({ block: 'nearest' }) }, [pos.q])

  function goQuery(j: number) {
    const target = queries[j]
    if (!target) return
    const c = target.candidates.findIndex((x) => x.grade === null)
    setPicked({ q: j, c: c >= 0 ? c : 0 })
  }

  function stepQuery(dir: 1 | -1) {
    const k = visible.findIndex(({ j }) => j === pos.q)
    const next = visible[k + dir]
    if (next) goQuery(next.j)
  }

  function grade(at: Pos, g: number | null) {
    const d = qc.getQueryData<LabelingData>(KEY)
    const cq = d?.queries[at.q]
    const c = cq?.candidates[at.c]
    if (!d || !cq || !c) return
    const prev = c.grade
    const updated = withGrade(d, cq.query_id, c.doc_id, g)
    qc.setQueryData(KEY, updated)

    if (g !== null) {
      const nxt = nextUngraded(updated.queries, at)
      if (nxt) setPicked(nxt)
      else if (prev === null) toast.success('모든 후보를 채점했습니다. 검색 성능 측정을 실행해 주세요.')
    }

    // 순서대로 하나씩 보낸다 — 같은 후보를 빠르게 고쳐 누르면 늦게 누른 값이 남아야 한다
    saveChain.current = saveChain.current
      .then(() => saveLabel(cq.query_id, c.doc_id, g))
      .then(() => undefined, (e: Error) => {
        qc.setQueryData<LabelingData>(KEY, (cur) => {
          const now = cur?.queries.find((x) => x.query_id === cq.query_id)?.candidates.find((x) => x.doc_id === c.doc_id)
          // 그 사이 다른 값으로 다시 눌렀다면 그 값을 살린다
          return cur && now && now.grade === g ? withGrade(cur, cq.query_id, c.doc_id, prev) : cur
        })
        toast.error(`채점을 저장하지 못해 되돌렸습니다: ${c.title.slice(0, 30)}`, { description: e.message })
      })
  }

  // 키보드 — 최신 상태를 보도록 매 렌더 갱신한 처리기를 ref로 넘긴다
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    onKey.current = (e: KeyboardEvent) => {
      if (!q || logOpen || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      const typing = t && (t.isContentEditable || ['TEXTAREA', 'SELECT'].includes(t.tagName)
        || (t.tagName === 'INPUT' && (t as HTMLInputElement).type !== 'checkbox'))
      if (typing) return
      const n = q.candidates.length
      const k = e.key
      if (k === '0' || k === '1' || k === '2') grade(pos, Number(k))
      else if (k === 'Backspace' || k === 'Delete') grade(pos, null)
      else if (k === 'ArrowDown' || k === 'j') setPicked({ q: pos.q, c: Math.min(n - 1, pos.c + 1) })
      else if (k === 'ArrowUp' || k === 'k') setPicked({ q: pos.q, c: Math.max(0, pos.c - 1) })
      else if (k === 'ArrowRight' || k === 'l') stepQuery(1)
      else if (k === 'ArrowLeft' || k === 'h') stepQuery(-1)
      else if (k === 'o') {
        const url = q.candidates[pos.c]?.url
        if (url) window.open(url, '_blank', 'noopener,noreferrer')
      } else return
      e.preventDefault()
    }
  })
  useEffect(() => {
    const f = (e: KeyboardEvent) => onKey.current(e)
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [])

  if (isError) return <div className="container py-16 text-center text-muted-foreground">채점 대상을 불러오지 못했습니다. {(error as Error).message}</div>
  if (isLoading || !data) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (!q) return <div className="container py-16 text-center text-muted-foreground">채점할 질의가 없습니다. 저장 위치 {data.file}를 확인해 주세요.</div>

  const { done, total } = data.progress
  const pct = total ? Math.round((done / total) * 100) : 0
  const st = data.storage
  const qLeft = ungraded(q)

  return (
    <div className="container max-w-6xl space-y-4 py-8">
      <PageHead title="검색 평가"
        desc={<span>질의별 검색 결과가 얼마나 적합한지 채점합니다. 채점 {done.toLocaleString()} / {total.toLocaleString()}건({pct}%)이 끝났으며, 채점하면 바로 저장됩니다.{' '}
          <span className="cursor-help underline decoration-dotted" title={st?.path ?? data.file}>저장 위치</span></span>}
        right={<div className="flex gap-2">
          <Button size="sm" variant="ghost" title="지금 화면의 채점 결과를 원래 파일과 같은 모양으로 내려받습니다" onClick={() => downloadPool(data)}>채점 결과 내려받기</Button>
          <Button size="sm" variant="outline" disabled={evalState.data?.running} title="Recall·MRR·nDCG를 계산합니다"
            onClick={async () => { try { await runEval('video'); toast.success('측정을 시작했습니다'); evalState.refetch(); setLogOpen(true) } catch (e) { toast.error((e as Error).message) } }}>
            {evalState.data?.running ? '측정 중…' : '검색 성능 측정'}
          </Button>
          {evalState.data?.known && <Button size="sm" variant="ghost" onClick={() => setLogOpen(true)}>측정 결과</Button>}
        </div>} />
      <div className="h-2 rounded bg-secondary"><div className="h-2 rounded bg-emerald-500 transition-all" style={{ width: `${pct}%` }} /></div>

      {st && !st.writable && (
        <Banner tone="danger">저장 위치에 쓸 수 없어 채점이 저장되지 않습니다. 관리자에게 저장 위치 권한을 확인해 주세요.</Banner>
      )}
      {st && st.writable && !st.persistent && (
        <Banner tone="warning">
          이 서버는 채점 결과를 컨테이너 안의 파일에 저장합니다. 서버가 다시 시작되면 채점 결과가 사라질 수 있으니,
          로컬 API에서 채점하시거나 중간중간 「채점 결과 내려받기」로 사본을 보관해 주세요.
        </Banner>
      )}
      {data.context_error && <Banner tone="info">{data.context_error}. 제목만으로 채점할 수 있으며, 새로고침하면 다시 시도합니다.</Banner>}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">단축키</span>
        <span><Kbd>0</Kbd> <Kbd>1</Kbd> <Kbd>2</Kbd> 채점 후 다음 미채점으로 이동</span>
        <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> 또는 <Kbd>k</Kbd> <Kbd>j</Kbd> 후보 이동</span>
        <span><Kbd>←</Kbd> <Kbd>→</Kbd> 이전·다음 질의</span>
        <span><Kbd>o</Kbd> 원본 보기</span>
        <span><Kbd>Backspace</Kbd> 채점 취소</span>
      </div>

      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <aside className="space-y-2 md:sticky md:top-20 md:self-start">
          <label className="flex cursor-pointer items-center gap-2 px-1 text-sm">
            <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
            미채점 질의만
            <span className="ml-auto text-xs text-muted-foreground">{queries.filter((x) => ungraded(x) > 0).length}개 남음</span>
          </label>
          <div className="max-h-[70vh] space-y-0.5 overflow-auto rounded-md border bg-card p-1.5">
            {visible.map(({ x, j }) => {
              const n = x.candidates.length, d = n - ungraded(x)
              const active = j === pos.q
              return (
                <button key={x.query_id} ref={(el) => { listRefs.current[j] = el }} onClick={() => goQuery(j)}
                  className={cn('block w-full rounded px-2 py-1.5 text-left text-sm', active ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary')}>
                  <span className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate">{x.query}</span>
                    <span className={cn('shrink-0 font-mono text-[11px]', active ? 'text-primary-foreground/80' : d === n ? 'text-emerald-600' : 'text-muted-foreground')}>
                      {d === n ? '완료' : `${d}/${n}`}
                    </span>
                  </span>
                  <span className={cn('mt-1 block h-0.5 rounded', active ? 'bg-primary-foreground/30' : 'bg-secondary')}>
                    <span className={cn('block h-0.5 rounded', active ? 'bg-primary-foreground' : 'bg-emerald-500')} style={{ width: `${n ? (d / n) * 100 : 0}%` }} />
                  </span>
                </button>
              )
            })}
            {visible.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted-foreground">미채점 질의가 없습니다.</p>}
          </div>
        </aside>

        <Panel title={<span>「{q.query}」</span>}
          desc={`후보 ${q.candidates.length}건 중 ${qLeft}건 남음 · 0 무관 / 1 부분 관련 / 2 적합`} code={q.query_id}
          right={<div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={visible.findIndex(({ j }) => j === pos.q) <= 0} onClick={() => stepQuery(-1)}>← 이전 질의</Button>
            <Button size="sm" variant="outline" disabled={visible.findIndex(({ j }) => j === pos.q) >= visible.length - 1} onClick={() => stepQuery(1)}>다음 질의 →</Button>
          </div>}>
          <div className="space-y-2">
            {q.candidates.map((c, k) => (
              <CandidateCard key={c.doc_id} c={c} rank={k + 1} focused={k === pos.c}
                ref={(el) => { cardRefs.current[k] = el }}
                onFocus={() => setPicked({ q: pos.q, c: k })}
                onGrade={(g) => grade({ q: pos.q, c: k }, g)} />
            ))}
          </div>
        </Panel>
      </div>
      <LogDialog open={logOpen} onOpenChange={setLogOpen} title="검색 성능 측정" state={evalState.data} />
    </div>
  )
}

function Banner({ tone, children }: { tone: 'warning' | 'danger' | 'info'; children: ReactNode }) {
  const cls = { warning: 'border-amber-200 bg-amber-50 text-amber-900', danger: 'border-red-200 bg-red-50 text-red-800', info: 'border-sky-200 bg-sky-50 text-sky-800' }[tone]
  return (
    <div role={tone === 'info' ? 'status' : 'alert'} className={cn('flex items-start gap-2 rounded-md border px-3 py-2 text-sm', cls)}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{children}</p>
    </div>
  )
}

function CandidateCard({ c, rank, focused, ref, onFocus, onGrade }: {
  c: LabelCandidate; rank: number; focused: boolean
  ref: (el: HTMLDivElement | null) => void
  onFocus: () => void; onGrade: (g: number | null) => void
}) {
  const meta = [c.channel, c.published_at, fmtDuration(c.duration_seconds)].filter(Boolean)
  const img = thumb(c.thumbnail_url)
  // 한 글자 키워드('후'·'때')는 판단에 도움이 안 된다
  const kws = (c.keywords ?? []).filter((w) => w.length > 1)
  return (
    <div ref={ref} onClick={onFocus}
      className={cn('flex gap-3 rounded border p-2.5 transition-colors',
        focused ? 'border-primary ring-2 ring-primary/40' : 'hover:bg-secondary/40',
        c.grade !== null && !focused && 'opacity-70')}>
      <span className="w-6 shrink-0 pt-0.5 text-right font-mono text-xs text-muted-foreground">{rank}</span>
      {img && <img src={img} alt="" loading="lazy" className="hidden h-[63px] w-28 shrink-0 rounded object-cover sm:block" />}
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-medium leading-snug">{c.title}</p>
        {meta.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {meta.join(' · ')}
            {c.has_transcript && <span className="ml-2 rounded bg-secondary px-1 py-px text-[10px]">자막</span>}
            {c.removed && <span className="ml-2 rounded bg-red-50 px-1 py-px text-[10px] text-red-700">삭제된 영상</span>}
          </p>
        )}
        {c.snippet && (
          <p className="line-clamp-3 text-xs leading-relaxed text-foreground/80">
            <span className="mr-1 text-[10px] text-muted-foreground">{c.snippet_source === 'ai_summary' ? 'AI 요약' : '설명'}</span>
            {c.snippet}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {c.url && (
            <a href={c.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              원본 보기 <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {kws.length > 0 && <span className="truncate text-[11px] text-muted-foreground">{kws.map((w) => `#${w}`).join(' ')}</span>}
          <span className="font-mono text-[10px] text-muted-foreground/60">{c.doc_id}</span>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <div className="flex gap-1">
          {GRADES.map(([g, l]) => (
            <button key={g} title={`${g} ${l}`} aria-pressed={c.grade === g}
              onClick={(e) => { e.stopPropagation(); onGrade(g) }}
              className={cn('h-8 w-10 rounded border text-sm', c.grade === g ? GRADE_ON[g] : 'hover:bg-secondary')}>{g}</button>
          ))}
        </div>
        <span className="text-[10px] text-muted-foreground">{c.grade === null ? '미채점' : GRADES[c.grade][1]}</span>
      </div>
    </div>
  )
}
