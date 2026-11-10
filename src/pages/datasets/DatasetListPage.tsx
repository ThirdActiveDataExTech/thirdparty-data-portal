import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FileDown } from 'lucide-react'
import { listDatasets } from '@/services/datasetService'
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
const VIS: Record<string, string> = { PUBLIC: '전체 공개', ORG: '기관 내부', PRIVATE: '비공개' }
const PARTY: Record<string, string> = { '1st': '기관 보유', '3rd': '외부 원천' }

// 총괄 관리자 시점 — 모든 데이터셋. (목업은 '연세의료원' 기관 필터라 관리자에겐 빈 목록이었다)
export function DatasetListPage() {
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('')
  const [origin, setOrigin] = useState('')
  const [publisher, setPublisher] = useState('')
  const [party, setParty] = useState('')
  const [page, setPage] = useState(1)
  const { data: facets } = useFacets()
  const { data, isLoading } = useDatasetList({
    keyword: keyword || undefined, sourceType: type || undefined, origin: origin || undefined,
    publisher: publisher || undefined, party: party || undefined,
    sort: 'updated_at', page, pageSize: PAGE,
  })
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE))
  const reset = (fn: () => void) => { fn(); setPage(1) }

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold">데이터셋 관리</h1>
          <p className="mt-1 text-sm text-muted-foreground">모든 기관의 데이터셋 {data?.total?.toLocaleString() ?? '—'}개를 관리합니다.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportCsv({ keyword, type, origin })}><FileDown className="mr-1.5 h-4 w-4" />목록 CSV</Button>
          <Button asChild>
            <Link to="/admin/datasets/new"><Plus className="mr-1.5 h-4 w-4" />데이터셋 추가</Link>
          </Button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Input placeholder="제목·설명·키워드로 찾기" value={keyword} onChange={(e) => reset(() => setKeyword(e.target.value))} className="h-9 max-w-xs" />
        <select className="h-9 rounded-md border bg-background px-2 text-sm" value={type} onChange={(e) => reset(() => setType(e.target.value))}>
          <option value="">모든 유형</option>
          {facets?.source_types.map((f) => <option key={f.value} value={f.value}>{sourceTypeLabel(f.value)} ({f.count})</option>)}
        </select>
        <select className="h-9 rounded-md border bg-background px-2 text-sm" value={origin} onChange={(e) => reset(() => setOrigin(e.target.value))}>
          <option value="">모든 등록 주체</option>
          {facets?.origins.map((f) => <option key={f.value} value={f.value}>{ORIGIN[f.value] ?? f.value} ({f.count})</option>)}
        </select>
        <select className="h-9 max-w-[16rem] rounded-md border bg-background px-2 text-sm" value={publisher} onChange={(e) => reset(() => setPublisher(e.target.value))}>
          <option value="">모든 기관</option>
          {facets?.publishers.map((f) => <option key={f.value} value={f.value}>{f.value} ({f.count})</option>)}
        </select>
        <select className="h-9 rounded-md border bg-background px-2 text-sm" value={party} onChange={(e) => reset(() => setParty(e.target.value))}>
          <option value="">모든 보유 구분</option>
          {facets?.parties.map((f) => <option key={f.value} value={f.value}>{f.value === 'none' ? '미지정' : f.value === '1st' ? '기관 보유 (1st party)' : '외부 원천 (3rd party)'} ({f.count})</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              {['제목', '유형', '기관', '분류', '아이템', '등록 주체', '공개 범위', '수정일'].map((h) => (
                <th key={h} className={`whitespace-nowrap px-4 py-2.5 font-medium ${h === '아이템' ? 'text-right' : ''}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">불러오는 중...</td></tr>}
            {!isLoading && !data?.items.length && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                조건에 맞는 데이터셋이 없습니다. <Link to="/admin/datasets/new" className="font-medium text-primary">지금 등록하기</Link>
              </td></tr>
            )}
            {data?.items.map((d) => (
              <tr key={d.dataset_id} className="border-t hover:bg-secondary/30">
                <td className="px-4 py-3">
                  <Link to={`/admin/datasets/${encodeURIComponent(d.dataset_id)}`} className="font-medium hover:text-primary">{d.title}</Link>
                  <div className="break-all font-mono text-[10px] text-muted-foreground/70">{d.dataset_id}</div>
                </td>
                <td className="whitespace-nowrap px-4 py-3"><Badge variant="secondary">{DATA_TYPE_LABEL[d.dataType]}</Badge></td>
                <td className="px-4 py-3 text-xs">{d.publisher}{PARTY[d.party ?? ''] && <span className="block text-muted-foreground">{PARTY[d.party ?? '']}</span>}</td>
                <td className="px-4 py-3 text-xs">{d.category[0] ?? <span className="whitespace-nowrap text-muted-foreground/70">미확정</span>}</td>
                <td className="px-4 py-3 text-right tabular-nums">{d.item_count?.toLocaleString() ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3">{ORIGIN[d.dataset_origin] ?? d.dataset_origin}</td>
                <td className="whitespace-nowrap px-4 py-3"><Badge variant={d.isPublic ? 'success' : 'outline'} className="whitespace-nowrap">{VIS[d.visibility] ?? d.visibility}</Badge></td>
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

/** 지금 걸린 조건의 목록 전체를 CSV로 — 엑셀에서 한글이 깨지지 않게 BOM을 붙인다 */
async function exportCsv(f: { keyword: string; type: string; origin: string }) {
  const { items } = await listDatasets({ keyword: f.keyword || undefined, sourceType: f.type || undefined, origin: f.origin || undefined, pageSize: 200 })
  const cols: [string, (d: (typeof items)[number]) => unknown][] = [
    ['dataset_id', (d) => d.dataset_id], ['제목', (d) => d.title], ['유형', (d) => DATA_TYPE_LABEL[d.dataType]],
    ['분류', (d) => d.category.join('; ')], ['키워드', (d) => d.keywords.join('; ')], ['아이템', (d) => d.item_count ?? ''],
    ['등록 주체', (d) => d.dataset_origin], ['공개 범위', (d) => d.visibility], ['원천', (d) => d.source], ['수정일', (d) => d.updated_at],
  ]
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = [cols.map(([h]) => esc(h)).join(','), ...items.map((d) => cols.map(([, g]) => esc(g(d))).join(','))].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  a.download = `datasets_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}
