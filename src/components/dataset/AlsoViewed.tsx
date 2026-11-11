import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import { getAlsoViewed } from '@/services/usageService'

/** 이 데이터를 본 사람들이 함께 본 데이터(C2) — 서로 다른 사람 2명 이상일 때만. 없으면 그리지 않는다 */
export function AlsoViewed({ datasetId }: { datasetId: string }) {
  const { data } = useQuery({ queryKey: ['also-viewed', datasetId], queryFn: () => getAlsoViewed(datasetId), staleTime: 5 * 60_000 })
  if (!data?.available || !data.items.length) return null
  return (
    <section className="rounded-md border p-5" aria-label="함께 본 데이터">
      <h2 className="mb-2 flex items-center gap-1.5 font-semibold"><Users className="h-4 w-4 text-primary" />이 데이터를 본 사람들이 함께 본 데이터</h2>
      <ul className="divide-y">
        {data.items.map((d) => (
          <li key={d.dataset_id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <Link to={`/catalog/${encodeURIComponent(d.dataset_id)}`} className="min-w-0 truncate hover:text-primary">{d.title}</Link>
            <span className="shrink-0 text-xs text-muted-foreground">{d.people}명이 함께 봄</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-muted-foreground">최근 90일, 서로 다른 사람 2명 이상이 함께 본 경우만 보여 드립니다.</p>
    </section>
  )
}
