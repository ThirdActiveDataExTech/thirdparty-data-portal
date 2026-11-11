import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { getMyDownloads } from '@/services/usageService'

/** 내 내려받기 내역(C5) — 로그인 계정 기준, 최근 90일 */
export function MyDownloads() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({ queryKey: ['my-downloads'], queryFn: () => getMyDownloads(90), enabled: !!user })
  if (!user) return <p className="text-sm text-muted-foreground">내려받기 내역은 <Link to="/login" className="text-primary underline">로그인</Link>하면 볼 수 있습니다.</p>
  if (isLoading) return <p className="text-sm text-muted-foreground">불러오는 중...</p>
  if (!data?.available) return <p className="text-sm text-muted-foreground">활용 기록 기능이 아직 준비되지 않았습니다.</p>
  if (!data.items.length) return <p className="text-sm text-muted-foreground">최근 90일 동안 내려받은 데이터가 없습니다.</p>
  return (
    <ul className="divide-y rounded-md border">
      {data.items.map((d, i) => (
        <li key={i} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
          <Link to={`/catalog/${encodeURIComponent(d.dataset_id)}`} className="min-w-0 truncate hover:text-primary">{d.title ?? d.dataset_id}</Link>
          <span className="flex shrink-0 gap-3 text-xs text-muted-foreground"><span>{d.format}</span><span className="tabular-nums">{d.at.slice(0, 16).replace('T', ' ')}</span></span>
        </li>
      ))}
    </ul>
  )
}
