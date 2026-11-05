import { Link } from 'react-router-dom'

// 카테고리 트리맵 — 면적이 아이템 수다. (참고: 모비젠 DATA CATALOG '카테고리 트리맵')
// 간단한 slice-and-dice: 큰 것부터 가로·세로를 번갈아 자른다.
export interface TreemapItem {
  key: string
  label: string
  value: number
  sub?: string
  to?: string
}

const COLORS = ['#1E5AA8', '#0F8A6C', '#8B5CF6', '#E07B1F', '#0EA5E9', '#DB2777', '#65A30D', '#64748B']

type Rect = { x: number; y: number; w: number; h: number; item: TreemapItem; color: string }

function layout(items: TreemapItem[], x: number, y: number, w: number, h: number, vertical: boolean, depth = 0): Rect[] {
  if (!items.length) return []
  if (items.length === 1) return [{ x, y, w, h, item: items[0], color: COLORS[depth % COLORS.length] }]
  const total = items.reduce((s, i) => s + i.value, 0) || 1
  const first = items[0]
  const share = first.value / total
  const rect: Rect = vertical
    ? { x, y, w, h: h * share, item: first, color: COLORS[depth % COLORS.length] }
    : { x, y, w: w * share, h, item: first, color: COLORS[depth % COLORS.length] }
  const rest = vertical
    ? layout(items.slice(1), x, y + rect.h, w, h - rect.h, !vertical, depth + 1)
    : layout(items.slice(1), x + rect.w, y, w - rect.w, h, !vertical, depth + 1)
  return [rect, ...rest]
}

export function CategoryTreemap({ items, height = 360 }: { items: TreemapItem[]; height?: number }) {
  const sorted = [...items].filter((i) => i.value > 0).sort((a, b) => b.value - a.value)
  if (!sorted.length) return <p className="py-10 text-center text-sm text-muted-foreground">표시할 데이터가 없습니다.</p>
  const rects = layout(sorted, 0, 0, 100, 100, false)
  return (
    <div className="relative w-full overflow-hidden rounded-md border" style={{ height }}>
      {rects.map((r) => {
        const body = (
          <div className="flex h-full flex-col justify-between p-2 text-white">
            <span className="text-sm font-semibold leading-tight">{r.item.label}</span>
            <span className="text-xs opacity-90">
              {r.item.value.toLocaleString()}
              {r.item.sub && <span className="block text-[10px] opacity-80">{r.item.sub}</span>}
            </span>
          </div>
        )
        const style = { left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%`, background: r.color }
        return r.item.to ? (
          <Link key={r.item.key} to={r.item.to} style={style}
            className="absolute border border-white/70 transition-opacity hover:opacity-90" title={`${r.item.label} ${r.item.value}`}>
            {body}
          </Link>
        ) : (
          <div key={r.item.key} style={style} className="absolute border border-white/70">{body}</div>
        )
      })}
    </div>
  )
}
