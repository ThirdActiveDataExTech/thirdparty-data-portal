import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { CheckCircle2, AlertTriangle, Loader2, XCircle, Sparkles } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CollectionFormField as Field } from '@/components/dataset/CollectionFormField'
import { SecretInput } from '@/components/dataset/SecretInput'
import { useRegisterDataset } from '@/hooks/useDatasets'
import {
  checkRegistration,
  type CheckResult,
  type RegisterInput,
  type RegisterSourceType,
} from '@/services/datasetService'
import { ApiError } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'
import { checkMyRegistration, registerMyDataset, suggestCategory, type Suggestion } from '@/services/myService'
import { useQueryClient } from '@tanstack/react-query'

// 비정형 데이터셋 등록 — 원천 5종을 한 화면으로.
// 입력 명세: metadata-ingestion docs/api/01_Dataset_Registration_Scenario.md
//
// 목업과 다른 점
//  - '검증'이 진짜다. 서버가 URL을 풀고 @핸들을 채널 ID로 바꾸고, 같은 수집 조건의
//    기존 데이터셋을 찾는다(목업은 0.7초 뒤 무조건 통과)
//  - 등록이 진짜다. DB에 들어가고 status=pending이 된다(목업은 콘솔에 키를 찍고 끝)
//  - 수집 주기는 백엔드가 지원하는 P{n}D만 받는다(목업은 cron 문자열 — 받을 곳이 없었다)
//
// mode='user'(포털 사용자 등록, /my/register/:source)는 같은 화면에 두 가지가 더 붙는다
//  - 분류 추천 상위 5를 보고 고르거나 건너뛴다(ADR-020 — 자동으로 붙이지 않는다)
//  - 공개 범위 안내 + 원천 약관상 외부 반출 불가 안내(결정 7)
//  등록은 /v1/my/datasets로 가서 dataset_origin='user', owner_id=로그인 사용자가 된다(로그인 필수).

const SOURCE: Record<RegisterSourceType, { title: string; subjectLabel: string; subjectHint: string; creds: [string, string][] }> = {
  video: {
    title: 'YouTube',
    subjectLabel: '수집 대상 (한 줄에 하나)',
    subjectHint: '채널 URL(/@핸들, /channel/UC…), 영상 URL, 영상 ID. 핸들은 서버가 채널 ID로 바꿔 저장합니다. Shorts 제외',
    creds: [['youtube_api_key', 'YouTube API Key']],
  },
  news: {
    title: '네이버 뉴스',
    subjectLabel: '검색어 (한 줄에 하나 또는 쉼표)',
    subjectHint: '검색어 집합이 곧 수집 단위입니다. 같은 집합으로 다시 등록하면 중복으로 잡힙니다',
    creds: [['naver_client_id', 'Client ID'], ['naver_client_secret', 'Client Secret']],
  },
  blog: {
    title: '네이버 블로그',
    subjectLabel: '검색어 (한 줄에 하나 또는 쉼표)',
    subjectHint: '검색어 집합이 곧 수집 단위입니다',
    creds: [['naver_client_id', 'Client ID'], ['naver_client_secret', 'Client Secret']],
  },
  shopping_insight: {
    title: '쇼핑인사이트',
    subjectLabel: '카테고리 (ID:이름, 한 줄에 하나)',
    subjectHint: '예) 50000148:패션의류 · 50000003:디지털/가전',
    creds: [['naver_client_id', 'Client ID'], ['naver_client_secret', 'Client Secret']],
  },
  persona_insight: {
    title: '페르소나인사이트',
    subjectLabel: '카테고리 (ID:이름, 한 줄에 하나)',
    subjectHint: '예) 50000148:패션의류',
    creds: [['naver_client_id', 'Client ID'], ['naver_client_secret', 'Client Secret']],
  },
}

const PERIODS: [string, string][] = [['P1D', '매일'], ['P3D', '3일마다'], ['P7D', '매주'], ['P14D', '2주마다'], ['P30D', '매월']]

const split = (s: string) => s.split(/[\n,]/).map((x) => x.trim()).filter(Boolean)

const VIS_HELP: Record<'ORG' | 'PUBLIC' | 'PRIVATE', string> = {
  ORG: '같은 기관 사용자에게만 보입니다 (비로그인 방문자에게는 보이지 않습니다)',
  PUBLIC: '로그인하지 않은 방문자를 포함해 모두에게 보입니다',
  PRIVATE: '나만 봅니다(관리자 제외). 다른 사람의 검색·목록에 나오지 않습니다',
}

export function DatasetRegisterPage({ mode = 'admin' }: { mode?: 'admin' | 'user' }) {
  const { source = 'video' } = useParams<{ source: RegisterSourceType }>()
  const st = (source in SOURCE ? source : 'video') as RegisterSourceType
  const meta = SOURCE[st]
  const navigate = useNavigate()
  const register = useRegisterDataset()
  const isUser = mode === 'user'
  const { user: authUser } = useAuth()
  const location = useLocation()
  const qc = useQueryClient()
  const [userPending, setUserPending] = useState(false)
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null)
  const [suggestSig, setSuggestSig] = useState('')
  const [suggesting, setSuggesting] = useState(false)
  const [picked, setPicked] = useState<string[]>([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subjects, setSubjects] = useState('')
  const [keywords, setKeywords] = useState('')
  const [keywordsTouched, setKeywordsTouched] = useState(false)
  const [periodicity, setPeriodicity] = useState('P1D')
  const [visibility, setVisibility] = useState<'ORG' | 'PUBLIC' | 'PRIVATE'>('ORG')
  const [temporalStart, setTemporalStart] = useState('')
  const [creds, setCreds] = useState<Record<string, string>>({})
  const [check, setCheck] = useState<CheckResult | null>(null)
  const [checking, setChecking] = useState(false)
  const [allowDup, setAllowDup] = useState(false)

  // 뉴스·블로그는 검색어를 키워드 칸에 미리 채운다 — 이후엔 서로 독립(등록 시나리오 §2.3)
  const isQuery = st === 'news' || st === 'blog'
  const shownKeywords = isQuery && !keywordsTouched ? split(subjects).join(', ') : keywords

  const input: RegisterInput = useMemo(() => {
    const base: RegisterInput = {
      source_type: st, title: title.trim(), description: description.trim(),
      keywords: split(shownKeywords), periodicity, visibility,
      credentials: Object.fromEntries(Object.entries(creds).filter(([, v]) => v.trim())),
    }
    if (st === 'video') base.targets = split(subjects).length ? subjects.split('\n').map((x) => x.trim()).filter(Boolean) : []
    else if (isQuery) base.queries = split(subjects)
    else {
      base.categories = subjects.split('\n').map((x) => x.trim()).filter(Boolean)
      if (temporalStart) base.temporal_start = temporalStart
    }
    return base
  }, [st, title, description, shownKeywords, periodicity, visibility, creds, subjects, temporalStart, isQuery])

  // 입력이 바뀌면 이전 확인 결과는 무효다
  const signature = JSON.stringify([input.targets, input.queries, input.categories, input.credentials])
  const [checkedSig, setCheckedSig] = useState('')
  const checkValid = check?.ok && checkedSig === signature

  async function onCheck() {
    setChecking(true)
    try {
      const r = isUser ? await checkMyRegistration(input) : await checkRegistration(input)
      setCheck(r)
      setCheckedSig(signature)
      setAllowDup(false)
      if (r.ok && !r.duplicates.length) toast.success('확인했습니다. 등록할 수 있습니다')
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setChecking(false)
    }
  }

  // 추천은 제목·설명·키워드로 계산한다. 셋이 바뀌면 이전 추천은 무효
  const textSig = JSON.stringify([title.trim(), description.trim(), input.keywords])
  async function onSuggest() {
    if (!title.trim() && !description.trim()) return toast.error('제목이나 설명을 먼저 넣어 주세요')
    setSuggesting(true)
    try {
      const r = await suggestCategory({ title: title.trim(), description: description.trim(), keywords: input.keywords ?? [] })
      setSuggestions(r.suggestions)
      setSuggestSig(textSig)
      setPicked((p) => p.filter((c) => r.suggestions.some((s) => s.category === c)))
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSuggesting(false)
    }
  }
  const togglePick = (c: string) =>
    setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : p.length >= 3 ? p : [...p, c]))

  async function onRegisterUser() {
    setUserPending(true)
    try {
      const r = await registerMyDataset({
        ...input, allow_duplicate: allowDup,
        category: picked, shown_suggestions: picked.length ? suggestions ?? [] : undefined,
      })
      qc.invalidateQueries({ queryKey: ['my-datasets'] })
      toast.success(`등록했습니다. 첫 수집 전(대기)입니다${r.category.length ? '' : ' — 분류는 My Catalog에서 정할 수 있습니다'}`)
      navigate('/mypage')
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : String(e))
    } finally {
      setUserPending(false)
    }
  }

  function onRegister() {
    if (!title.trim() || !description.trim()) return toast.error('제목과 설명은 필수입니다')
    if (!input.keywords?.length) return toast.error('키워드를 1개 이상 넣어 주세요 — 비우면 키워드 검색·관계에서 빠집니다')
    if (isUser) return void onRegisterUser()
    register.mutate(
      { ...input, allow_duplicate: allowDup },
      {
        onSuccess: (r) => {
          toast.success('등록했습니다. 아직 수집 전(pending)입니다 — 상세에서 "지금 수집"을 누르세요')
          navigate(`/admin/datasets/${encodeURIComponent(r.dataset_id)}`)
        },
        onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
      },
    )
  }

  const needsDupAck = !!check?.duplicates.length && checkValid
  const busy = register.isPending || userPending
  if (isUser && !authUser) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  const canRegister = checkValid && (!needsDupAck || allowDup) && !busy

  return (
    <div className="container max-w-3xl space-y-8 py-8">
      <div>
        <h1 className="text-xl font-bold">{meta.title} 데이터셋 등록</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isUser
            ? <>등록하면 수집 대기 상태가 되고, 수집 주기에 맞춰 자동으로 모읍니다. 진행 상황은 My Catalog의 "내가 등록한 데이터"에서 봅니다. 등록자: <b>{authUser?.name}</b> ({authUser?.org_name})</>
            : '등록하면 수집 대기(pending) 상태가 됩니다. 실제 수집은 등록 뒤 상세 화면의 "지금 수집" 또는 스케줄러가 합니다.'}
        </p>
        {isUser && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(Object.keys(SOURCE) as RegisterSourceType[]).map((k) => (
              <Link key={k} to={`/my/register/${k}`}
                className={`rounded-full border px-3 py-1 text-xs ${k === st ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
                {SOURCE[k].title}
              </Link>
            ))}
          </div>
        )}
      </div>

      <section className="space-y-4 rounded-md border p-5">
        <h2 className="font-semibold">기본 정보</h2>
        <Field label="제목 *">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예) 전기차 충전 블로그" />
        </Field>
        <Field label="설명 *" hint="관계 분석(의미 유사)의 근거가 됩니다. 무엇을 왜 모으는지 적어 주세요">
          <textarea className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
            value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Field label={`키워드 * ${isQuery ? '(검색어로 미리 채움, 수정 가능)' : ''}`}
          hint={st === 'video' ? '채널 ID만으로는 주제를 알 수 없어 필수입니다. 영상 태그로 대신 채우지 않습니다' : '쉼표로 구분'}>
          <Input value={shownKeywords} onChange={(e) => { setKeywordsTouched(true); setKeywords(e.target.value) }} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="수집 주기">
            <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={periodicity}
              onChange={(e) => setPeriodicity(e.target.value)}>
              {PERIODS.map(([v, l]) => <option key={v} value={v}>{l} ({v})</option>)}
            </select>
          </Field>
          <Field label="공개 범위">
            <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={visibility}
              onChange={(e) => setVisibility(e.target.value as typeof visibility)}>
              <option value="ORG">기관 내부</option>
              <option value="PUBLIC">전체 공개</option>
              <option value="PRIVATE">비공개</option>
            </select>
            {isUser && <p className="mt-1 text-xs text-muted-foreground">{VIS_HELP[visibility]}</p>}
          </Field>
        </div>
        {isUser && (
          <p className="flex items-start gap-1.5 rounded-md bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {st === 'video' ? 'YouTube 약관상 제3자 제공은 Google 사전 승인이 필요합니다.' : '네이버 약관상 외부 배포·상업적 재판매가 금지됩니다.'}{' '}
            전체 공개로 두어도 포털 안에서 보는 것까지이고, 외부 저장소(HuggingFace 등)·외부 LLM으로 내보낼 수는 없습니다.
          </p>
        )}
      </section>

      {isUser && (
        <section className="space-y-3 rounded-md border p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">분류 (선택)</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                제목·설명·키워드로 추천합니다. 추천일 뿐이라 맞는 것이 없으면 건너뛰세요 — 틀린 분류는 빈 분류보다 나쁩니다.
                최대 3개, 먼저 고른 것이 대표입니다. 첫 수집 뒤 수집된 내용으로 추천을 다시 계산해 알려 드립니다.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onSuggest} disabled={suggesting}>
              {suggesting ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1.5 h-4 w-4" />}
              {suggestions ? '다시 추천' : '추천 보기'}
            </Button>
          </div>
          {suggestions && suggestSig !== textSig && <p className="text-xs text-amber-700">제목·설명·키워드가 바뀌었습니다. 다시 추천을 받아 보세요</p>}
          {suggestions && (suggestions.length ? (
            <div className="space-y-1.5">
              {suggestions.map((sg) => (
                <label key={sg.category} className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" checked={picked.includes(sg.category)} onChange={() => togglePick(sg.category)} />
                  <span className="w-5 text-xs text-muted-foreground">{sg.rank}</span>
                  <span>{sg.category}</span>
                  {picked[0] === sg.category && <span className="text-[10px] text-primary">대표</span>}
                </label>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground">추천할 분류가 없습니다. 건너뛰어도 됩니다.</p>)}
          <p className="text-xs text-muted-foreground">{picked.length ? `고른 분류: ${picked.join(', ')}` : '고르지 않으면 분류 없이 등록됩니다.'}</p>
        </section>
      )}

      <section className="space-y-4 rounded-md border p-5">
        <h2 className="font-semibold">수집 대상</h2>
        <Field label={meta.subjectLabel} hint={meta.subjectHint}>
          <textarea className="min-h-28 w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            value={subjects} onChange={(e) => setSubjects(e.target.value)} />
        </Field>
        {(st === 'shopping_insight' || st === 'persona_insight') && (
          <Field label="소급 수집 시작일" hint="최초 수집 때만 의미가 있습니다. 나중에 바꿔도 소급되지 않습니다">
            <Input type="date" value={temporalStart} onChange={(e) => setTemporalStart(e.target.value)} />
          </Field>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {meta.creds.map(([k, label]) => (
            <Field key={k} label={`${label} (선택)`} hint="비우면 서버 공유 키로 수집합니다. 입력한 키는 암호화 저장되며, 서버에 암호화 키가 없으면 거절됩니다">
              <SecretInput value={creds[k] ?? ''} onChange={(e) => setCreds({ ...creds, [k]: e.target.value })} />
            </Field>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={onCheck} disabled={checking}>
            {checking && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            대상 확인
          </Button>
          {check && checkedSig !== signature && <span className="text-xs text-amber-700">입력이 바뀌었습니다. 다시 확인하세요</span>}
        </div>

        {check && checkedSig === signature && <CheckReport check={check} />}
        {needsDupAck && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allowDup} onChange={(e) => setAllowDup(e.target.checked)} />
            같은 수집 조건의 데이터셋이 있다는 것을 알고 등록합니다
          </label>
        )}
      </section>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate(isUser ? '/mypage' : '/admin/datasets/new/unstructured')}>취소</Button>
        <Button onClick={onRegister} disabled={!canRegister}>
          {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
          등록
        </Button>
      </div>
    </div>
  )
}

function CheckReport({ check }: { check: CheckResult }) {
  return (
    <div className="space-y-2 rounded-md bg-secondary/40 p-3 text-sm">
      {check.resolved?.map((r) => (
        <p key={r.input} className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span className="truncate text-muted-foreground">{r.input}</span> →{' '}
          <b>{r.kind === 'channel' ? '채널' : '영상'}</b> <code>{r.value}</code> {r.title && `(${r.title})`}
        </p>
      ))}
      {check.problems.map((p, i) => (
        <p key={i} className="flex items-center gap-1.5 text-destructive">
          <XCircle className="h-4 w-4" /> {p.input && <span className="truncate">{p.input} —</span>} {p.reason}
        </p>
      ))}
      {check.duplicates.length > 0 && (
        <p className="flex items-center gap-1.5 text-amber-800">
          <AlertTriangle className="h-4 w-4" /> 같은 수집 조건의 데이터셋이 이미 있습니다: {check.duplicates.map((d) => d.title).join(', ')}
        </p>
      )}
      {check.ok && !check.duplicates.length && (
        <p className="flex items-center gap-1.5 text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> 등록할 수 있습니다
        </p>
      )}
    </div>
  )
}
