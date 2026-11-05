export type PlatformStatusItem = { id: string; name: string; count: number }

type PlatformBubbleChartProps = {
  data: PlatformStatusItem[]
}

type BubbleLayout = {
  id: string
  name: string
  count: number
  cx: number
  cy: number
  r: number
}

/** 4개 플랫폼 고정 패킹 레이아웃 (크기 = 건수 비례) */
function layoutBubbles(data: PlatformStatusItem[]): BubbleLayout[] {
  const sorted = [...data].sort((a, b) => b.count - a.count)
  const maxCount = sorted[0]?.count ?? 1
  const minR = 42
  const maxR = 92

  const radii = sorted.map((item) => {
    const t = Math.sqrt(item.count / maxCount)
    return minR + (maxR - minR) * t
  })

  const width = 560
  const cx = width / 2
  const cy = 178

  // 가장 큰 버블을 중심에 두고, 나머지를 주변에 배치
  const r0 = radii[0] ?? maxR
  const angles = [-0.55, 1.15, 2.55]
  const positions: Array<{ cx: number; cy: number }> = [{ cx: cx - 20, cy: cy - 12 }]

  for (let i = 1; i < sorted.length; i++) {
    const angle = angles[i - 1] ?? (i * 2.1)
    const dist = r0 + radii[i] * 0.9
    positions.push({
      cx: positions[0].cx + Math.cos(angle) * dist,
      cy: positions[0].cy + Math.sin(angle) * dist,
    })
  }

  // 작은 버블끼리 겹침 완화
  for (let i = 1; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const dx = positions[j].cx - positions[i].cx
      const dy = positions[j].cy - positions[i].cy
      const dist = Math.hypot(dx, dy) || 1
      const minDist = (radii[i] + radii[j]) * 0.95
      if (dist < minDist) {
        const push = (minDist - dist) / 2
        const nx = dx / dist
        const ny = dy / dist
        positions[i] = {
          cx: positions[i].cx - nx * push,
          cy: positions[i].cy - ny * push,
        }
        positions[j] = {
          cx: positions[j].cx + nx * push,
          cy: positions[j].cy + ny * push,
        }
      }
    }
  }

  return sorted.map((item, i) => ({
    id: item.id,
    name: item.name,
    count: item.count,
    cx: positions[i].cx,
    cy: positions[i].cy,
    r: radii[i],
  }))
}

function splitLabel(name: string, r: number): string[] {
  if (name.length <= 6 || r >= 70) return [name]
  if (name === '공공데이터포털') return ['공공데이터', '포털']
  if (name === 'Naver News') return ['Naver', 'News']
  if (name === 'Naver Blog') return ['Naver', 'Blog']
  return [name]
}

export function PlatformBubbleChart({ data }: PlatformBubbleChartProps) {
  const bubbles = layoutBubbles(data)
  const width = 560
  const height = 340

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label="플랫폼별 연계 현황 버블 차트"
      >
        {bubbles.map((b) => {
          const lines = splitLabel(b.name, b.r)
          const fontSize = b.r >= 80 ? 14 : b.r >= 55 ? 12 : 11
          const lineH = fontSize + 2
          const startY = b.cy - ((lines.length - 1) * lineH) / 2

          return (
            <g key={b.id}>
              <circle cx={b.cx} cy={b.cy} r={b.r} fill="#A8D4F5">
                <title>
                  {b.name}: {b.count.toLocaleString()}건
                </title>
              </circle>
              {lines.map((line, idx) => (
                <text
                  key={line}
                  x={b.cx}
                  y={startY + idx * lineH}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#1F2937"
                  fontSize={fontSize}
                  fontWeight={600}
                >
                  {line}
                </text>
              ))}
            </g>
          )
        })}
      </svg>

      <div className="mt-1 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#A8D4F5]" />
        건수
      </div>
    </div>
  )
}
