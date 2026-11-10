import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertTriangle, CheckCircle2, Clock, Loader2, LogIn, Plus, RefreshCw, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { periodLabel, runStatusLabel } from '@/lib/labels'
import { CategoryPicker } from '@/pages/my/CategoryPicker'
import {
  confirmMyCategory,
  getMyDatasets,
  setMyVisibility,
  type CollectionState,
  type MyDataset,
} from '@/services/myService'

// 내가 등록한 데이터 — 수집이 잘 되고 있는지, 실패했으면 왜인지(쉬운 안내만), 분류를 확정할지.
// 원문 오류는 내부 주소가 섞일 수 있어 관리자 화면(/admin/errors)에만 있다.

const fmt = (s: string | null) => (s ? new Date(s).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }) : '—')

const STATE: Record<CollectionState, { label: string; cls: string; icon: React.ReactNode }> = {
  ok: { label: '정상 수집', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  waiting: { label: '첫 수집 대기', cls: 'border-sky-300 bg-sky-50 text-sky-800', icon: <Clock className="h-3.5 w-3.5" /> },
  overdue: { label: '수집 지연', cls: 'border-amber-300 bg-amber-50 text-amber-800', icon: <Clock className="h-3.5 w-3.5" /> },
  error: { label: '수집 실패', cls: 'border-red-300 bg-red-50 text-red-800', icon: <XCircle className="h-3.5 w-3.5" /> },
}


const VIS_LABEL = { PUBLIC: '전체 공개', ORG: '기관 내부', PRIVATE: '비공개(본인만)' } as const

export function MyDatasetsPanel() {
  const { user: authUser } = useAuth()
  const location = useLocation()
  const user = authUser?.id ?? ''
  const { data, isLoading, error } = useQuery({ queryKey: ['my-datasets', user], queryFn: getMyDatasets, enabled: !!authUser })

  if (!authUser) {
    return (
      <div className="rounded-md border bg-card p-8 text-center text-sm">
        <p className="text-muted-foreground">내가 등록한 데이터를 보려면 로그인해 주세요.</p>
        <Button size="sm" className="mt-3" asChild>
          <Link to={`/login?next=${encodeURIComponent(location.pathname)}`}><LogIn className="mr-1 h-4 w-4" />로그인</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          <b>{authUser.name}</b> <span className="text-muted-foreground">({authUser.id} · {authUser.org_name})</span>
        </p>
        <Button size="sm" asChild>
          <Link to="/my/register/video"><Plus className="mr-1 h-4 w-4" />데이터 등록</Link>
        </Button>
      </div>

      {isLoading ? <p className="py-8 text-center text-sm text-muted-foreground">불러오는 중...</p>
        : error ? <p className="py-8 text-center text-sm text-destructive">{(error as Error).message}</p>
        : !data?.items.length ? (
          <div className="rounded-md border bg-card p-8 text-center text-sm text-muted-foreground">
            등록한 데이터셋이 없습니다. <Link to="/my/register/video" className="text-primary hover:underline">데이터 등록</Link>에서 수집할 대상을 등록해 주세요.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {([['전체', data.total, ''], ['정상 수집', data.counts.ok, 'green'], ['대기·지연', data.counts.waiting + data.counts.overdue, 'amber'],
                ['수집 실패', data.counts.error, 'red'], ['분류 확인 필요', data.counts.needs_category, 'amber']] as const).map(([l, n, tone]) => (
                <div key={l} className={`flex items-baseline justify-between gap-2 rounded-md border px-3 py-2.5 ${n && tone === 'red' ? 'border-red-300 bg-red-50' : n && tone === 'amber' ? 'border-amber-300 bg-amber-50' : 'bg-card'}`}>
                  <span className="text-xs text-muted-foreground">{l}</span>
                  <span className={`text-lg font-bold tabular-nums ${n && tone === 'red' ? 'text-red-700' : n && tone === 'amber' ? 'text-amber-800' : n && tone === 'green' ? 'text-emerald-700' : ''}`}>
                    {n}<span className="ml-0.5 text-xs font-normal text-muted-foreground">건</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {data.items.map((d) => <MyDatasetCard key={d.dataset_id} d={d} user={user} />)}
            </div>
          </>
        )}
    </div>
  )
}

function MyDatasetCard({ d, user }: { d: MyDataset; user: string }) {
  const qc = useQueryClient()
  const inv = () => qc.invalidateQueries({ queryKey: ['my-datasets', user] })
  const st = STATE[d.collection_state]

  const vis = useMutation({
    mutationFn: (v: MyDataset['visibility']) => setMyVisibility(d.dataset_id, v),
    onSuccess: (r) => { toast.success(`공개 범위를 ${VIS_LABEL[r.visibility as MyDataset['visibility']]}로 변경했습니다`); if (r.export_note) toast.info(r.export_note); inv() },
    onError: (e) => toast.error((e as Error).message),
  })

  return (
    <section className="rounded-md border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link to={`/catalog/${encodeURIComponent(d.dataset_id)}`} className="font-semibold hover:text-primary">{d.title}</Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {sourceTypeLabel(d.source_type)} · 등록 {fmt(d.registered_at)} · 수집 주기 {periodLabel(d.accrual_periodicity)}
            {d.own_keys.length > 0 && ' · 내 API 키 사용'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${st.cls}`}>{st.icon}{st.label}</span>
          <select className="rounded-md border bg-background px-2 py-1 text-xs" value={d.visibility} disabled={vis.isPending}
            onChange={(e) => vis.mutate(e.target.value as MyDataset['visibility'])}>
            {(Object.keys(VIS_LABEL) as MyDataset['visibility'][]).map((v) => <option key={v} value={v}>{VIS_LABEL[v]}</option>)}
          </select>
        </div>
      </div>

      <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-4">
        <KV k="마지막 수집" v={fmt(d.last_collected_at)} />
        <KV k="다음 수집 예정" v={fmt(d.next_collect_at)} />
        <KV k="모은 항목" v={d.item_count?.toLocaleString() ?? '—'} />
        <KV k="최근 실행" v={d.last_run_status ? (
          <span className={d.last_run_status === 'success' ? '' : 'text-red-700'}>
            {runStatusLabel(d.last_run_status)} · {fmt(d.last_run_at)}{d.last_run_rows != null ? ` · ${d.last_run_rows.toLocaleString()}건` : ''}
          </span>) : <span className="text-muted-foreground">아직 실행하지 않았습니다</span>} />
      </dl>

      {d.error && (
        <div className={`mt-3 flex items-start gap-2 rounded-md p-3 text-sm ${d.error.user_action ? 'bg-red-50 text-red-900' : 'bg-amber-50 text-amber-900'}`}>
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">{d.error.label}</p>
            <p className="mt-0.5">{d.error.message}</p>
            <p className="mt-0.5 text-xs">
              {d.error.user_action ? '등록한 정보를 확인해 주세요. ' : ''}
              {d.error.retry_at && `다음 자동 재시도: ${fmt(d.error.retry_at)}`}
            </p>
          </div>
        </div>
      )}
      {d.collection_state === 'overdue' && (
        <p className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-900">
          예정 시각이 지났지만 아직 수집되지 않았습니다. 대기 중인 수집 작업이 많으면 순서대로 처리됩니다.
        </p>
      )}

      <CategoryBox d={d} onDone={inv} />
    </section>
  )
}

function CategoryBox({ d, onDone }: { d: MyDataset; onDone: () => void }) {
  const [editing, setEditing] = useState(false)
  const [picked, setPicked] = useState<string[]>(d.category)
  const open = editing || d.category_state !== 'confirmed'
  const toggle = (c: string) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : p.length >= 3 ? p : [...p, c]))

  const save = useMutation({
    mutationFn: (body: { category: string[] } | { keep: true }) => confirmMyCategory(d.dataset_id, body),
    onSuccess: (r) => { toast.success(`분류를 확정했습니다: ${r.category.join(', ')}`); setEditing(false); onDone() },
    onError: (e) => toast.error((e as Error).message),
  })

  return (
    <div className="mt-3 rounded-md border border-dashed p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-xs text-muted-foreground">분류</span>
          {d.category.length ? d.category.map((c, i) => <Badge key={c} variant={i ? 'outline' : 'secondary'}>{c}{!i && d.category.length > 1 && <span className="ml-1 text-[10px] text-primary">대표</span>}</Badge>)
            : d.category_state !== 'needs_review' && <span className="text-xs text-muted-foreground">아직 정하지 않았습니다</span>}
          {d.category_state === 'needs_review' && <span className="text-xs text-amber-700">{d.category.length ? '· ' : ''}분류를 확정해 주세요</span>}
          {d.category_state === 'changed' && <span className="text-xs text-amber-700">· 수집된 내용을 반영해 추천 분류가 바뀌었습니다</span>}
        </div>
        {d.category_state === 'confirmed' && !editing && (
          <Button variant="ghost" size="sm" onClick={() => { setPicked(d.category); setEditing(true) }}>변경</Button>
        )}
      </div>

      {open && (
        <div className="mt-2 space-y-2">
          {d.suggestions.length ? (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">추천 분류입니다. 알맞은 분류를 최대 3개까지 선택해 주세요. 처음 선택한 분류가 대표 분류가 됩니다.</p>
              <CategoryPicker suggestions={d.suggestions} picked={picked} onToggle={toggle} />
            </div>
          ) : <p className="text-xs text-muted-foreground">아직 추천 분류가 없습니다. 첫 수집이 끝나면 추천해 드립니다.</p>}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!picked.length || save.isPending} onClick={() => save.mutate({ category: picked })}>
              {save.isPending ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="mr-1 h-3.5 w-3.5" />}
              확정 ({picked.length})
            </Button>
            {d.category_state === 'changed' && (
              <Button size="sm" variant="outline" disabled={save.isPending} onClick={() => save.mutate({ keep: true })}>
                <RefreshCw className="mr-1 h-3.5 w-3.5" />현재 분류 유지
              </Button>
            )}
            {editing && <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>취소</Button>}
          </div>
        </div>
      )}
    </div>
  )
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="mt-0.5">{v}</dd>
    </div>
  )
}
