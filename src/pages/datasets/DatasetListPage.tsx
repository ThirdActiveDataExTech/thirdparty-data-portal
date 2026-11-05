import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useDatasetList } from '@/hooks/useDatasets'
import { useFacets } from '@/hooks/useCatalog'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import { Pager } from '@/components/common/Pager'

const PAGE = 15
const ORIGIN: Record<string, string> = { admin: '관리자', user: '사용자', external: '외부 연합' }
const VIS: Record<string, string> = { PUBLIC: '공개', ORG: '기관', PRIVATE: '비공개' }

// 총괄 관리자 시점 — 모든 데이터셋. (목업은 '연세의료원' 기관 필터라 관리자에겐 빈 목록이었다)
export function DatasetListPage() {
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('')
  const [origin, setOrigin] = useState('')
  const [page, setPage] = useState(1)
  const { data: facets } = useFacets()
  const { data, isLoading } = useDatasetList({
    keyword: keyword || undefined, sourceType: type || undefined, origin: origin || undefined,
    sort: 'updated_at', page, pageSize: PAGE,
  })
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE))
  const reset = (fn: () => void) => { fn(); setPage(1) }

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold">데이터셋 관리</h1>
          <p className="mt-1 text-sm text-muted-foreground">전체 {data?.total ?? '—'}개 · 총괄 관리자 시점</p>
        </div>
        <Button asChild>
          <Link to="/datasets/new"><Plus className="mr-1.5 h-4 w-4" />데이터셋 추가</Link>
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Input placeholder="제목·설명·키워드" value={keyword} onChange={(e) => reset(() => setKeyword(e.target.value))} className="max-w-xs" />
        <select className="rounded-md border bg-background px-2 text-sm" value={type} onChange={(e) => reset(() => setType(e.target.value))}>
          <option value="">모든 유형</option>
          {facets?.source_types.map((f) => <option key={f.value} value={f.value}>{sourceTypeLabel(f.value)} ({f.count})</option>)}
        </select>
        <select className="rounded-md border bg-background px-2 text-sm" value={origin} onChange={(e) => reset(() => setOrigin(e.target.value))}>
          <option value="">모든 등록 주체</option>
          {facets?.origins.map((f) => <option key={f.value} value={f.value}>{ORIGIN[f.value] ?? f.value} ({f.count})</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>
              {['제목', '유형', '분류', '아이템', '등록 주체', '공개', '수정일'].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-2.5 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">불러오는 중...</td></tr>}
            {!isLoading && !data?.items.length && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                조건에 맞는 데이터셋이 없습니다. <Link to="/datasets/new" className="font-medium text-primary">지금 등록하기</Link>
              </td></tr>
            )}
            {data?.items.map((d) => (
              <tr key={d.dataset_id} className="border-t hover:bg-secondary/30">
                <td className="px-4 py-3">
                  <Link to={`/datasets/${encodeURIComponent(d.dataset_id)}`} className="font-medium hover:text-primary">{d.title}</Link>
                  <div className="text-[11px] text-muted-foreground">{d.dataset_id}</div>
                </td>
                <td className="whitespace-nowrap px-4 py-3"><Badge variant="secondary">{DATA_TYPE_LABEL[d.dataType]}</Badge></td>
                <td className="px-4 py-3 text-xs">{d.category[0] ?? <span className="text-muted-foreground">미확정</span>}</td>
                <td className="px-4 py-3 text-right">{d.item_count?.toLocaleString() ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3">{ORIGIN[d.dataset_origin] ?? d.dataset_origin}</td>
                <td className="px-4 py-3"><Badge variant={d.isPublic ? 'success' : 'outline'}>{VIS[d.visibility] ?? d.visibility}</Badge></td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{d.updated_at.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} onChange={setPage} />
    </div>
  )
}
