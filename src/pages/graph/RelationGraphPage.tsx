import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getGraph } from '@/services/adminService'
import { useDataset } from '@/hooks/useDatasets'
import { RELATION_COLOR, STATUS_TEXT, relationLabel } from '@/lib/relations'
import { DATA_TYPE_LABEL, toDataType } from '@/types/dataset'
import { PlannedSection } from '@/components/common/NotReady'

// 관계 지도 — "목록으로 표현할 수 없는 다단계 연결이 이 화면의 존재 이유다"(와이즈넛 §5.2 화면5).
// 기준 데이터셋을 가운데 두고 단계 수(hop)를 거리로 그린다. 표도 함께 준다(색 구분이 어려운 경우).
export function RelationGraphPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [hops, setHops] = useState(2)
  const [types, setTypes] = useState<string[]>([])
  const { data: root } = useDataset(id)
  const { data, isLoading, error } = useQuery({ queryKey: ['graph', id, hops], queryFn: () => getGraph(id, hops, 5), enabled: !!id })

  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (error || !data) return <div className="container py-16 text-center text-destructive">관계 지도를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>

  const allTypes = [...new Set(data.edges.map((e) => e.relation_type))]
  const edges = data.edges.filter((e) => !types.length || types.includes(e.relation_type))
  const W = 980, H = 620, CX = W / 2, CY = H / 2, R = 230 / Math.max(1, hops - 0.6)
  const byHop = new Map<number, typeof data.nodes>()
  data.nodes.forEach((n) => byHop.set(n.hop, [...(byHop.get(n.hop) ?? []), n]))
  const pos = new Map<string, [number, number]>()
  byHop.forEach((list, hop) => list.forEach((n, i) => {
    if (hop === 0) return pos.set(n.dataset_id, [CX, CY])
    const a = (i / list.length) * 2 * Math.PI - Math.PI / 2 + hop * 0.35
    pos.set(n.dataset_id, [CX + hop * R * Math.cos(a), CY + hop * R * 0.78 * Math.sin(a)])
  }))

  return (
    <div className="container max-w-6xl space-y-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">관계 지도</p>
          <h1 className="text-xl font-bold">
            <Link to={`/catalog/${encodeURIComponent(id)}`} className="hover:text-primary">{root?.title ?? id}</Link>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            노드 {data.nodes.length} · 관계 {edges.length} · 흐린 선은 검토 대기(PENDING), 진한 선은 승인
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">단계</span>
          {[1, 2, 3].map((h) => (
            <button key={h} onClick={() => setHops(h)}
              className={`rounded-full border px-3 py-1 ${hops === h ? 'border-primary bg-primary text-primary-foreground' : ''}`}>{h}</button>
          ))}
          <span className="ml-3 text-muted-foreground">유형</span>
          {allTypes.map((t) => (
            <button key={t} onClick={() => setTypes((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))}
              className={`flex items-center gap-1 rounded-full border px-3 py-1 ${types.includes(t) ? 'bg-secondary' : ''}`}>
              <span className="h-2 w-2 rounded-full" style={{ background: RELATION_COLOR[t] }} />{relationLabel(t)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border bg-card">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[720px]">
          {[1, 2, 3].slice(0, hops).map((h) => (
            <ellipse key={h} cx={CX} cy={CY} rx={h * R} ry={h * R * 0.78} fill="none" stroke="hsl(var(--border))" strokeDasharray="4 6" />
          ))}
          {edges.map((e, i) => {
            const a = pos.get(e.source_dataset_id), b = pos.get(e.target_dataset_id)
            if (!a || !b) return null
            return (
              <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RELATION_COLOR[e.relation_type] ?? '#94a3b8'}
                strokeOpacity={e.status === 'APPROVED' ? 0.85 : 0.3} strokeWidth={e.hop === 1 ? 2 : 1.2}>
                <title>{`${relationLabel(e.relation_type)} ${e.score.toFixed(3)} · ${STATUS_TEXT[e.status] ?? e.status}`}</title>
              </line>
            )
          })}
          {data.nodes.map((n) => {
            const p = pos.get(n.dataset_id)
            if (!p) return null
            const isRoot = n.hop === 0
            return (
              <g key={n.dataset_id} className="cursor-pointer" onClick={() => navigate(`/catalog/${encodeURIComponent(n.dataset_id)}/graph`)}>
                <circle cx={p[0]} cy={p[1]} r={isRoot ? 16 : 9} fill={isRoot ? 'hsl(var(--primary))' : '#7aa2d6'} stroke="#fff" strokeWidth="2" />
                <text x={p[0]} y={p[1] - (isRoot ? 22 : 14)} textAnchor="middle" fontSize="12" fontWeight={isRoot ? 700 : 500} className="fill-foreground">
                  {n.title.length > 16 ? n.title.slice(0, 16) + '…' : n.title}
                </text>
                <text x={p[0]} y={p[1] + (isRoot ? 30 : 22)} textAnchor="middle" fontSize="10" className="fill-muted-foreground">
                  {DATA_TYPE_LABEL[toDataType(n.source_type)]} · {n.hop}단계
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">노드를 누르면 그 데이터셋을 중심으로 다시 그립니다.</p>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>{['단계', '출발', '관계', '점수', '도착', '공유 키워드', '상태'].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {edges.map((e, i) => {
              const title = (x: string) => data.nodes.find((n) => n.dataset_id === x)?.title ?? x
              const shared = (e.evidence?.shared_keywords as string[] | undefined) ?? []
              return (
                <tr key={i} className="border-t">
                  <td className="px-3 py-2">{e.hop}</td>
                  <td className="px-3 py-2">{title(e.source_dataset_id)}</td>
                  <td className="whitespace-nowrap px-3 py-2">{relationLabel(e.relation_type)}</td>
                  <td className="px-3 py-2">{e.score.toFixed(3)}</td>
                  <td className="px-3 py-2">
                    <Link to={`/catalog/${encodeURIComponent(e.target_dataset_id)}`} className="hover:text-primary">{title(e.target_dataset_id)}</Link>
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{shared.slice(0, 6).join(', ')}</td>
                  <td className="px-3 py-2 text-xs">{STATUS_TEXT[e.status] ?? e.status}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="graph.cluster" />
        <PlannedSection feature="graph.join" />
        <PlannedSection feature="k2.userGraph" />
        <PlannedSection feature="w2.typedRelations" />
      </div>
    </div>
  )
}
