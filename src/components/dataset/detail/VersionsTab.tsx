import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { GitCompareArrows } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { comparePackageVersions, getPackageVersions, type PackageChangeSummary } from '@/services/datasetService'
import type { Dataset } from '@/types/dataset'

const t = (v?: string | null) => (v ? v.slice(0, 16).replace('T', ' ') : '—')
const n = (v?: number | null) => (v === undefined || v === null ? '—' : v.toLocaleString('ko-KR', { maximumFractionDigits: 3 }))
const pct = (v?: number | null) => (v === undefined || v === null ? '—' : `${(v * 100).toFixed(1)}%`)
const STAT: Record<string, string> = { mean: '평균', min: '최솟값', max: '최댓값', empty_ratio: '빈 값' }

/** 직전 버전 대비 한 줄 요약 */
function summary(c: PackageChangeSummary | null): string {
  if (!c) return '첫 버전'
  const parts: string[] = []
  for (const tb of c.tables) {
    const name = tb.path.replace(/^data\//, '')
    if (tb.rows_before !== tb.rows_after) parts.push(`${name} 행 ${n(tb.rows_before)} → ${n(tb.rows_after)}`)
    if (tb.columns_added.length) parts.push(`열 추가 ${tb.columns_added.join(', ')}`)
    if (tb.columns_removed.length) parts.push(`열 삭제 ${tb.columns_removed.join(', ')}`)
  }
  if (c.files_added.length) parts.push(`파일 추가 ${c.files_added.length}`)
  if (c.files_removed.length) parts.push(`파일 삭제 ${c.files_removed.length}`)
  if (!parts.length && c.files_changed.length) parts.push(`내용 변경 ${c.files_changed.map((p) => p.replace(/^data\//, '')).join(', ')}`)
  if (c.new_collection_runs) parts.push(`새 수집 ${c.new_collection_runs}회`)
  if (c.reference_changed.length) parts.push(`정보 변경 ${c.reference_changed.join(', ')}`)
  return parts.join(' · ') || '변경 없음'
}

/** 신뢰 패키지 데이터 버전 이력과 두 버전 비교(C5 데이터 히스토리) */
export function VersionsTab({ dataset }: { dataset: Dataset }) {
  const id = dataset.dataset_id
  const { data, isLoading, error } = useQuery({ queryKey: ['package-versions', id], queryFn: () => getPackageVersions(id) })
  const items = data?.items ?? []
  const [base, setBase] = useState<number | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  useEffect(() => {
    // 처음 한 번만 최신 두 버전으로 채운다 — 다시 불러와도 사용자가 고른 것을 덮지 않는다
    const list = data?.items ?? []
    if (list.length >= 2) {
      setTarget((v) => v ?? list[0].data_version)
      setBase((v) => v ?? list[1].data_version)
    }
  }, [data])
  const ready = base !== null && target !== null && base !== target
  const cmp = useQuery({
    queryKey: ['package-compare', id, base, target],
    queryFn: () => comparePackageVersions(id, base as number, target as number),
    enabled: ready,
  })

  if (isLoading) return <p className="py-10 text-center text-sm text-muted-foreground">불러오는 중...</p>
  if (error) return <p className="py-10 text-center text-sm text-destructive">버전 이력을 불러오지 못했습니다: {(error as Error).message}</p>

  return (
    <div className="space-y-5">
      <section className="rounded-md border p-5">
        <h2 className="mb-1 font-semibold">데이터 버전 이력</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          신뢰 패키지를 내려받을 때 데이터 내용이 직전과 달라졌으면 새 버전이 생깁니다. 패키지에는 이 버전 번호와
          직전 버전의 내용 해시가 서명과 함께 담겨, 받은 쪽이 예전 패키지와 이어지는지 확인할 수 있습니다.
        </p>
        {!data?.provisioned ? (
          <p className="text-sm text-muted-foreground">버전 이력 기능이 아직 이 서버에 설정되지 않았습니다.</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">아직 기록된 버전이 없습니다. 신뢰 패키지를 처음 내려받으면 버전 1이 생깁니다.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr className="border-b"><th className="py-1.5 pr-3">버전</th><th className="py-1.5 pr-3">처음 발급</th>
                  <th className="py-1.5 pr-3 text-right">행</th><th className="py-1.5 pr-3">직전 대비</th></tr>
              </thead>
              <tbody>
                {items.map((v) => {
                  const rows = Object.values(v.tables).reduce((s, x) => s + (x.rows ?? 0), 0)
                  return (
                    <tr key={v.data_version} className="border-b last:border-0 align-top">
                      <td className="py-1.5 pr-3 font-medium">v{v.data_version}</td>
                      <td className="whitespace-nowrap py-1.5 pr-3">{t(v.issued_at)}</td>
                      <td className="py-1.5 pr-3 text-right">{Object.keys(v.tables).length ? n(rows) : '—'}</td>
                      <td className="py-1.5 pr-3 text-muted-foreground">{summary(v.changes)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {items.length >= 2 && (
        <section className="rounded-md border p-5">
          <h2 className="mb-3 flex items-center gap-1.5 font-semibold"><GitCompareArrows className="h-4 w-4" />두 버전 비교</h2>
          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
            <select aria-label="이전 버전" className="rounded border bg-background px-2 py-1" value={base ?? ''}
              onChange={(e) => setBase(Number(e.target.value))}>
              {items.map((v) => <option key={v.data_version} value={v.data_version}>v{v.data_version}</option>)}
            </select>
            <span>→</span>
            <select aria-label="비교할 버전" className="rounded border bg-background px-2 py-1" value={target ?? ''}
              onChange={(e) => setTarget(Number(e.target.value))}>
              {items.map((v) => <option key={v.data_version} value={v.data_version}>v{v.data_version}</option>)}
            </select>
            <Button size="sm" variant="ghost" onClick={() => { setBase(target); setTarget(base) }}>바꾸기</Button>
          </div>
          {!ready && <p className="text-sm text-muted-foreground">서로 다른 두 버전을 골라 주세요.</p>}
          {ready && cmp.isLoading && <p className="text-sm text-muted-foreground">비교하는 중...</p>}
          {ready && cmp.error && <p className="text-sm text-destructive">{(cmp.error as Error).message}</p>}
          {ready && cmp.data && (
            <div className="space-y-3 text-sm">
              {cmp.data.identical_content && <p>두 버전의 데이터 파일 내용이 같습니다.</p>}
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt className="text-muted-foreground">파일</dt>
                <dd>추가 {cmp.data.files.added.length} · 삭제 {cmp.data.files.removed.length} · 변경 {cmp.data.files.changed.length} · 그대로 {cmp.data.files.unchanged}</dd>
                {cmp.data.tables.map((tb) => (
                  <ArrayRow key={tb.path} label={tb.path.replace(/^data\//, '')}
                    value={`행 ${n(tb.rows_before)} → ${n(tb.rows_after)}`
                      + (tb.columns_added.length ? ` · 열 추가 ${tb.columns_added.join(', ')}` : '')
                      + (tb.columns_removed.length ? ` · 열 삭제 ${tb.columns_removed.join(', ')}` : '')} />
                ))}
                <dt className="text-muted-foreground">새 수집 실행</dt><dd>{cmp.data.new_collection_runs.length}회</dd>
                {Object.keys(cmp.data.reference_changes).length > 0 && (
                  <><dt className="text-muted-foreground">정보 변경</dt><dd>{Object.keys(cmp.data.reference_changes).join(', ')}</dd></>
                )}
                {cmp.data.check_changes.length > 0 && (
                  <><dt className="text-muted-foreground">점검 변화</dt>
                    <dd>{cmp.data.check_changes.map((c) => `${c.check}: ${c.before === null ? '없음' : c.before ? '통과' : '실패'} → ${c.after === null ? '없음' : c.after ? '통과' : '실패'}`).join(' · ')}</dd></>
                )}
              </dl>
              {cmp.data.column_stats.length > 0 && (
                <div className="overflow-x-auto rounded border">
                  <table className="w-full text-xs">
                    <thead className="bg-muted/50 text-left text-muted-foreground">
                      <tr><th className="px-3 py-1.5">열</th><th className="px-3 py-1.5">항목</th><th className="px-3 py-1.5 text-right">이전</th><th className="px-3 py-1.5 text-right">이후</th></tr>
                    </thead>
                    <tbody>
                      {cmp.data.column_stats.flatMap((c) => Object.entries(c.changes).map(([k, v]) => (
                        <tr key={`${c.path}:${c.column}:${k}`} className="border-t">
                          <td className="px-3 py-1.5 font-mono">{c.column}</td>
                          <td className="px-3 py-1.5">{STAT[k] ?? k}</td>
                          <td className="px-3 py-1.5 text-right">{k === 'empty_ratio' ? pct(v.before) : n(v.before)}</td>
                          <td className="px-3 py-1.5 text-right">{k === 'empty_ratio' ? pct(v.after) : n(v.after)}</td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function ArrayRow({ label, value }: { label: string; value: string }) {
  return (<><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></>)
}
