export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => Math.abs(n - page) <= 4 || n === 1 || n === pages)
  return (
    <div className="mt-4 flex items-center justify-center gap-1 text-sm">
      <button className="px-2 disabled:opacity-30" disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
          <button onClick={() => onChange(n)}
            className={`h-8 w-8 rounded-full ${n === page ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>{n}</button>
        </span>
      ))}
      <button className="px-2 disabled:opacity-30" disabled={page === pages} onClick={() => onChange(page + 1)}>›</button>
    </div>
  )
}
