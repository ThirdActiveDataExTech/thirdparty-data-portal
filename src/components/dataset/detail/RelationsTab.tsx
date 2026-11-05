import { Link } from 'react-router-dom'
import { Network } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Dataset, Relation } from '@/types/dataset'
import { DATA_TYPE_LABEL, toDataType } from '@/types/dataset'
import { RELATION_COLOR, STATUS_TEXT, relationLabel } from '@/lib/relations'
import { PlannedSection } from '@/components/common/NotReady'

// 연관 데이터셋을 관계 유형별로 묶어 보여 준다(와이즈넛 §5.2 화면4).
// 점수만 두지 않고 **왜 묶였는지**(공유 키워드·코사인)를 함께 둔다.
export function RelationsTab({ dataset }: { dataset: Dataset }) {
  const rels = dataset.relations ?? []
  const groups = new Map<string, Relation[]>()
  rels.forEach((r) => groups.set(r.relation_type, [...(groups.get(r.relation_type) ?? []), r]))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          관계 {rels.length}건 · 자동 산출 결과는 사람이 검토하기 전까지 <b>검토 대기</b>입니다.
        </p>
        <Button size="sm" variant="outline" asChild>
          <Link to={`/catalog/${encodeURIComponent(dataset.dataset_id)}/graph`}>
            <Network className="mr-1 h-3.5 w-3.5" />
            관계 지도로 보기
          </Link>
        </Button>
      </div>

      {rels.length === 0 ? (
        <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
          연관 데이터셋이 없습니다.
          {dataset.dataType === 'external_catalog' && (
            <p className="mt-2 text-xs">
              외부 포털 연합분은 특징(B1)을 뽑을 아이템이 없어 관계 산출 대상에서 빠져 있습니다(결정 대기 D-4).
            </p>
          )}
        </div>
      ) : (
        [...groups.entries()].map(([type, list]) => (
          <section key={type} className="rounded-md border p-4">
            <h3 className="mb-3 flex items-center gap-2 font-semibold">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: RELATION_COLOR[type] }} />
              {relationLabel(type)}
              <span className="text-xs font-normal text-muted-foreground">({list.length})</span>
            </h3>
            <div className="grid gap-2 md:grid-cols-2">
              {list.map((r) => (
                <RelationCard key={r.id} r={r} />
              ))}
            </div>
          </section>
        ))
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="graph.join" />
        <PlannedSection feature="admin.wisenutRelations" />
      </div>
    </div>
  )
}

function RelationCard({ r }: { r: Relation }) {
  const ev = (r.evidence ?? {}) as { shared_keywords?: string[]; cosine?: number; jaccard?: number }
  return (
    <Link
      to={`/catalog/${encodeURIComponent(r.dataset_id)}`}
      className="block rounded-md border bg-card p-3 transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-medium leading-snug">{r.title}</span>
        <Badge variant={r.status === 'APPROVED' ? 'success' : 'outline'} className="shrink-0">
          {STATUS_TEXT[r.status] ?? r.status}
        </Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {DATA_TYPE_LABEL[toDataType(r.source_type)]} · 유사도 {r.score.toFixed(3)}
        {ev.jaccard != null && <> · 자카드 {ev.jaccard.toFixed(2)}</>}
      </p>
      {ev.shared_keywords && ev.shared_keywords.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {ev.shared_keywords.slice(0, 8).map((k) => (
            <span key={k} className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">
              {k}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
