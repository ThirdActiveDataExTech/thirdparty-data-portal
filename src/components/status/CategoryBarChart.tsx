export type CategoryStatusItem = { category: string; count: number; color: string }

type CategoryBarChartProps = {
  data: CategoryStatusItem[]
}

function formatK(value: number) {
  if (value === 0) return '0'
  return `${Math.round(value / 1000)}k`
}

export function CategoryBarChart({ data }: CategoryBarChartProps) {
  const maxValue = Math.max(...data.map((d) => d.count), 1)
  const yMax = Math.ceil(maxValue / 10000) * 10000 || 10000
  const ticks = Array.from({ length: 6 }, (_, i) => (yMax / 5) * i)

  const width = 720
  const height = 320
  const padding = { top: 24, right: 16, bottom: 72, left: 44 }
  const chartW = width - padding.left - padding.right
  const chartH = height - padding.top - padding.bottom
  const barGap = 10
  const barWidth = (chartW - barGap * (data.length - 1)) / data.length

  return (
    <div className="w-full overflow-x-auto">
      <p className="mb-2 text-center text-sm font-medium text-foreground/80">
        데이터 분류별 연계 현황
      </p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto h-auto w-full min-w-[560px] max-w-3xl"
        role="img"
        aria-label="카테고리별 데이터 수집 현황 막대 차트"
      >
        {ticks.map((tick) => {
          const y = padding.top + chartH - (tick / yMax) * chartH
          return (
            <g key={tick}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                stroke="#E5E7EB"
                strokeWidth={1}
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground"
                fontSize={11}
              >
                {formatK(tick)}
              </text>
            </g>
          )
        })}

        {data.map((item, i) => {
          const barH = (item.count / yMax) * chartH
          const x = padding.left + i * (barWidth + barGap)
          const y = padding.top + chartH - barH
          const labelY = height - padding.bottom + 14

          return (
            <g key={item.category}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barH, 0)}
                fill={item.color}
                rx={2}
              >
                <title>
                  {item.category}: {item.count.toLocaleString()}건
                </title>
              </rect>
              <text
                x={x + barWidth / 2}
                y={labelY}
                textAnchor="middle"
                className="fill-foreground"
                fontSize={10}
              >
                {item.category.split('·').map((part: string, idx: number, arr: string[]) => (
                  <tspan
                    key={part}
                    x={x + barWidth / 2}
                    dy={idx === 0 ? 0 : 12}
                  >
                    {part}
                    {idx < arr.length - 1 ? '·' : ''}
                  </tspan>
                ))}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="mt-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
        누적량
      </div>
    </div>
  )
}
