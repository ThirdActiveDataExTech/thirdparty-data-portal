import { useState } from 'react'
import { useFacets } from '@/hooks/useCatalog'
import { CategoryTreemap } from '@/components/status/CategoryTreemap'
import { CategoryPending } from '@/components/status/CategoryPending'

// 카테고리 트리맵 — 면적 = 데이터셋 수. 대분류를 누르면 중분류로 내려간다. (참고: 모비젠 DATA CATALOG)
export function CategoryMapPage() {
  const { data } = useFacets()
  const [major, setMajor] = useState<string | null>(null)
  const items = major
    ? (data?.subcategories ?? []).filter((s) => s.value.startsWith(`${major} > `)).map((s) => ({
        key: s.value, label: s.value.split(' > ')[1], value: s.count, sub: '데이터셋', to: `/search?category=${encodeURIComponent(s.value)}`,
      }))
    : (data?.categories ?? []).map((c) => ({ key: c.value, label: c.value, value: c.count, sub: '데이터셋' }))

  // 분류 재정비 중(확정된 분류 0건)이면 빈 트리맵 대신 안내를 보인다
  const pending = !!data && (data.categories ?? []).every((c) => c.count === 0)

  return (
    <div className="container max-w-5xl space-y-4 py-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold">카테고리 트리맵</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {pending ? '공통 분류별 데이터셋 분포를 보여 드립니다.' : major ? `${major} 중분류입니다. 누르면 해당 분류로 검색합니다.` : '공통 분류 대분류입니다. 누르면 중분류로 내려갑니다.'} 분류가 확정된 데이터셋만 집계합니다.
          </p>
        </div>
        {major && <button onClick={() => setMajor(null)} className="text-sm text-primary">← 대분류로 돌아가기</button>}
      </div>
      {pending ? <CategoryPending className="py-20" /> : major ? <CategoryTreemap items={items} height={460} /> : <TreemapClickable items={items} onPick={setMajor} />}
    </div>
  )
}

function TreemapClickable({ items, onPick }: { items: { key: string; label: string; value: number; sub?: string }[]; onPick: (k: string) => void }) {
  // 대분류 단계는 링크가 아니라 '내려가기'다. 트리맵 위에 투명 버튼을 겹치지 않고 목록으로 함께 준다
  return (
    <div className="space-y-3">
      <CategoryTreemap items={items} height={460} />
      <div className="flex flex-wrap gap-2">
        {items.map((i) => (
          <button key={i.key} onClick={() => onPick(i.key)} className="rounded-full border px-3 py-1 text-sm hover:bg-secondary">
            {i.label} ({i.value}) →
          </button>
        ))}
      </div>
    </div>
  )
}
