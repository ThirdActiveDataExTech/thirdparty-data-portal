import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CollectionFormField as Field } from '@/components/dataset/CollectionFormField'
import { useDataset, useUpdateDataset } from '@/hooks/useDatasets'
import { TAXONOMY } from '@/lib/constants'
import type { Dataset } from '@/types/dataset'
import { periodLabel } from '@/lib/labels'

// 등록 후 바꿀 수 있는 것만 받는다(PATCH /v1/console/datasets/{id}).
// 수집 대상(subjects)은 바꾸지 않는다 — 이미 쌓인 아이템과 조건이 어긋난다. 그건 새 데이터셋이다.
const ALL = Object.entries(TAXONOMY).flatMap(([m, subs]) => subs.map((s) => `${m} > ${s}`))
const PERIODS = ['P1D', 'P3D', 'P7D', 'P14D', 'P30D']
// 저장 결과(updated)는 필드 이름으로 온다 — 알림에는 한글 이름으로
const FIELD_LABEL: Record<string, string> = {
  title: '제목', description: '설명', keywords: '키워드', accrual_periodicity: '수집 주기', visibility: '공개 범위', category: '분류',
}

export function DatasetEditPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useDataset(id)
  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (!data) return <div className="container py-16 text-center text-muted-foreground">데이터셋을 찾을 수 없습니다.</div>
  return <EditForm dataset={data} />
}

function EditForm({ dataset }: { dataset: Dataset }) {
  const navigate = useNavigate()
  const update = useUpdateDataset()
  const [title, setTitle] = useState(dataset.title)
  const [description, setDescription] = useState(dataset.description)
  const [keywords, setKeywords] = useState(dataset.keywords.join(', '))
  const [period, setPeriod] = useState(dataset.accrual_periodicity || 'P1D')
  const [visibility, setVisibility] = useState(dataset.visibility || 'ORG')
  const [category, setCategory] = useState<string[]>(dataset.category)

  function save() {
    update.mutate(
      {
        id: dataset.dataset_id,
        patch: {
          title, description, accrual_periodicity: period, visibility,
          keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
          ...(category.length ? { category } : {}),
        },
      },
      {
        onSuccess: (r) => {
          toast.success(r.updated.length ? `수정했습니다: ${r.updated.map((f) => FIELD_LABEL[f] ?? f).join(', ')}` : '바뀐 내용이 없습니다')
          navigate(`/admin/datasets/${encodeURIComponent(dataset.dataset_id)}`)
        },
        onError: (e) => toast.error((e as Error).message),
      },
    )
  }

  return (
    <div className="container max-w-3xl space-y-6 py-8">
      <div>
        <h1 className="text-xl font-bold">데이터셋 수정</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {dataset.title} · 수집 대상은 바꿀 수 없습니다. 수집 대상을 바꾸려면 새 데이터셋으로 등록해 주세요.
        </p>
      </div>
      <section className="space-y-4 rounded-md border p-5">
        <Field label="제목"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="설명">
          <textarea className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm" value={description}
            onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Field label="키워드" hint="쉼표(,)로 구분해 주세요. 비워 두면 키워드 검색과 관계 분석에서 제외됩니다">
          <Input value={keywords} onChange={(e) => setKeywords(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="수집 주기">
            <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={period} onChange={(e) => setPeriod(e.target.value)}>
              {[...PERIODS, ...(PERIODS.includes(period) ? [] : [period])].map((v) => <option key={v} value={v}>{periodLabel(v)}</option>)}
            </select>
          </Field>
          <Field label="공개 범위">
            <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
              <option value="ORG">기관 내부</option>
              <option value="PUBLIC">전체 공개</option>
              <option value="PRIVATE">비공개</option>
            </select>
          </Field>
        </div>
        <Field label="공통 분류 (1~3개, 첫 값이 대표)" hint="분류표(대분류 7개 · 중분류 76개)에 있는 값만 선택할 수 있습니다">
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <select key={i} className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={category[i] ?? ''}
                onChange={(e) => {
                  const next = [...category]
                  next[i] = e.target.value
                  setCategory(next.filter(Boolean).filter((v, j, a) => a.indexOf(v) === j))
                }}>
                <option value="">{i === 0 ? '대표 분류 선택' : '(선택 안 함)'}</option>
                {ALL.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            ))}
          </div>
        </Field>
      </section>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>취소</Button>
        <Button onClick={save} disabled={update.isPending}>
          {update.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
          저장
        </Button>
      </div>
    </div>
  )
}
