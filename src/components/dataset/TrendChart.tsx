// 수집 추이 — 의존성 없이 SVG로. 점이 하나뿐이어도 그대로 보여 준다(관측일이 짧다는 것 자체가 정보다).
export function TrendChart({ points, label, height = 180 }: { points: { date: string; value: number }[]; label: string; height?: number }) {
  if (!points.length) return <p className="py-8 text-center text-sm text-muted-foreground">관측값이 없습니다.</p>
  const W = 720, H = height, P = 32
  const max = Math.max(...points.map((p) => p.value), 1)
  const x = (i: number) => (points.length === 1 ? W / 2 : P + (i * (W - 2 * P)) / (points.length - 1))
  const y = (v: number) => H - P - (v / max) * (H - 2 * P)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ')
  const step = Math.max(1, Math.ceil(points.length / 8))
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[480px]" role="img" aria-label={label}>
        <line x1={P} x2={W - P} y1={H - P} y2={H - P} stroke="hsl(var(--border))" />
        <text x={P} y={14} fontSize="11" className="fill-muted-foreground">{label} · 최대 {max.toLocaleString()}</text>
        {points.length > 1 && <path d={d} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />}
        {points.map((p, i) => (
          <g key={p.date}>
            <circle cx={x(i)} cy={y(p.value)} r="3.5" fill="hsl(var(--primary))">
              <title>{`${p.date}: ${p.value.toLocaleString()}`}</title>
            </circle>
            {i % step === 0 && <text x={x(i)} y={H - 12} fontSize="10" textAnchor="middle" className="fill-muted-foreground">{p.date.slice(5)}</text>}
          </g>
        ))}
      </svg>
    </div>
  )
}
