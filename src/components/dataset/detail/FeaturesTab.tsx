import type { Dataset } from '@/types/dataset'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PlannedSection } from '@/components/common/NotReady'
import { useUpdateDataset } from '@/hooks/useDatasets'

interface Kw { term: string; tfidf?: number; tf?: number; df?: number }
interface Cat { rank: number; score: number; category: string }

// B1 특징 추출 결과. 등록 메타데이터가 아니라 **아이템에서 역산한** 것이다 —
// 사람이 쓴 설명은 평균 28자라 데이터셋이 무엇에 관한 것인지 알기 어렵다.
/** `manage`일 때만(관리자 페이지) 분류 추천을 골라 확정할 수 있다. 사용자 화면에서는 추천을 보기만 한다 */
export function FeaturesTab({ dataset, manage = false }: { dataset: Dataset; manage?: boolean }) {
  const f = (dataset.features ?? {}) as Record<string, unknown>
  const kws = (f.top_keywords as Kw[] | undefined) ?? []
  const rep = (f.representative_text as string[] | undefined) ?? []
  const cats = (f.suggested_category as Cat[] | undefined) ?? []
  const tl = f.text_length as { mean?: number; p50?: number; p90?: number } | undefined
  const cr = f.content_rate as { ratio?: number; with_content?: number; total?: number } | undefined
  const cp = f.collected_period as { start?: string; end?: string; observed_days?: number } | undefined
  const maxW = Math.max(1, ...kws.map((k) => k.tfidf ?? 0))
  const update = useUpdateDataset()
  const [picked, setPicked] = useState<string[]>(dataset.category)
  const togglePick = (c: string) =>
    setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : p.length >= 3 ? p : [...p, c]))
  const confirm = () =>
    update.mutate(
      { id: dataset.dataset_id, patch: { category: picked } },
      { onSuccess: () => toast.success(`분류를 확정했습니다: ${picked.join(', ')}`), onError: (e) => toast.error((e as Error).message) },
    )

  if (!dataset.features || Object.keys(f).length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        아직 특징을 추출하지 않았습니다.
        {dataset.dataType === 'external_catalog' && <p className="mt-1 text-xs">외부 포털 데이터셋은 메타데이터만 연계해 특징을 추출하지 않습니다.</p>}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="아이템" value={(f.item_count as number)?.toLocaleString()} />
        <Stat label="텍스트 조각" value={(f.chunk_count as number)?.toLocaleString()} />
        <Stat label="어휘 수" value={(f.vocab_size as number)?.toLocaleString()} />
        <Stat label="본문 보유율" value={cr?.ratio != null ? `${Math.round(cr.ratio * 100)}%` : '—'} />
        <Stat label="조각 길이 (평균/중앙)" value={tl ? `${tl.mean} / ${tl.p50}자` : '—'} />
        <Stat label="관측 기간" value={cp ? `${cp.start} ~ ${cp.end}` : '—'} />
        <Stat label="관측 일수" value={cp?.observed_days != null ? `${cp.observed_days}일` : '—'}
          warn={cp?.observed_days != null && cp.observed_days < 7} />
      </div>

      <section className="rounded-md border p-5">
        <h2 className="mb-1 font-semibold">상위 키워드</h2>
        <p className="mb-3 text-xs text-muted-foreground">TF-IDF 가중치 순 · 형태소 분석(Kiwi)</p>
        <div className="flex flex-wrap gap-1.5">
          {kws.map((k) => (
            <span
              key={k.term}
              title={`tf ${k.tf} · df ${k.df} · tfidf ${k.tfidf?.toFixed(1)}`}
              className="rounded-full border px-2.5 py-0.5"
              style={{ fontSize: `${11 + 6 * ((k.tfidf ?? 0) / maxW)}px`, opacity: 0.55 + 0.45 * ((k.tfidf ?? 0) / maxW) }}
            >
              {k.term}
            </span>
          ))}
        </div>
      </section>

      {rep.length > 0 && (
        <section className="rounded-md border p-5">
          <h2 className="mb-1 font-semibold">대표 문장</h2>
          <p className="mb-3 text-xs text-muted-foreground">상위 키워드를 가장 많이 담은 문장입니다. 데이터셋이 무엇에 관한 것인지 보여 줍니다.</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {rep.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      {cats.length > 0 && (
        <section className="rounded-md border p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">공통 분류 추천</h2>
              <p className="text-xs text-muted-foreground">
                {manage
                  ? '자동으로 부여하지 않습니다(ADR-020). 골라서 확정하세요 — 최대 3개, 먼저 고른 것이 대표 분류입니다'
                  : '데이터 특징으로 계산한 추천입니다. 분류 확정은 관리자가 합니다.'}
              </p>
            </div>
            {manage && (
              <Button size="sm" onClick={confirm} disabled={!picked.length || update.isPending ||
                JSON.stringify(picked) === JSON.stringify(dataset.category)}>
                분류 확정 ({picked.length})
              </Button>
            )}
          </div>
          <div className="space-y-1.5">
            {cats.map((c) => (
              <label key={c.category} className={`flex items-center gap-3 text-sm ${manage ? 'cursor-pointer' : ''}`}>
                {manage && <input type="checkbox" checked={picked.includes(c.category)} onChange={() => togglePick(c.category)} />}
                <span className="w-5 text-muted-foreground">{c.rank}</span>
                <span className="w-40">{c.category}</span>
                <div className="h-2 flex-1 rounded bg-secondary">
                  <div className="h-2 rounded bg-primary/70" style={{ width: `${c.score * 100}%` }} />
                </div>
                <span className="w-12 text-right text-xs text-muted-foreground">{c.score.toFixed(3)}</span>
                {manage && picked[0] === c.category && <span className="text-[10px] text-primary">대표</span>}
              </label>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        <PlannedSection feature="detail.columnStats" />
        <PlannedSection feature="detail.topics" />
        <PlannedSection feature="detail.aiMetaFull" />
      </div>
    </div>
  )
}

function Stat({ label, value, warn }: { label: string; value?: string; warn?: boolean }) {
  return (
    <div className={`rounded-md border p-3 ${warn ? 'border-amber-300 bg-amber-50' : ''}`}>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-semibold">{value ?? '—'}</p>
      {warn && <p className="text-[10px] text-amber-700">시계열 분석에 부족</p>}
    </div>
  )
}
