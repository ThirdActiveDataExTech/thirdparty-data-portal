import { Fragment, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { verifyPackage, type PackageChangeSummary, type PackageQualityColumn, type PackageVerifyResult } from '@/services/datasetService'

const SIG: Record<string, string> = { ok: '유효', fail: '불일치', unchecked: '확인 안 함(공유키 없음)' }

const num = (v?: number) => (v === undefined || v === null ? '-' : v.toLocaleString('ko-KR', { maximumFractionDigits: 3 }))

/** 직전 버전 대비 변경 한 줄 */
function historySummary(c: PackageChangeSummary) {
  const parts = c.tables.map((tb) => `${tb.path.replace(/^data\//, '')} 행 ${num(tb.rows_before ?? undefined)} → ${num(tb.rows_after ?? undefined)}`
    + (tb.columns_added.length ? ` · 열 추가 ${tb.columns_added.join(', ')}` : '')
    + (tb.columns_removed.length ? ` · 열 삭제 ${tb.columns_removed.join(', ')}` : ''))
  if (c.new_collection_runs) parts.push(`새 수집 ${c.new_collection_runs}회`)
  if (c.reference_changed.length) parts.push(`정보 변경 ${c.reference_changed.join(', ')}`)
  if (!parts.length && c.files_changed.length) parts.push(`내용 변경 ${c.files_changed.length}개 파일`)
  return parts.join(' · ') || '변경 없음'
}

/** 열 하나의 통계 요약 — 숫자 열은 범위·평균·표준편차, 문자 열은 글자 수 */
function stat(c: PackageQualityColumn) {
  if (c.type === 'number') return `${num(c.min)} ~ ${num(c.max)} · 평균 ${num(c.mean)} · 표준편차 ${num(c.std)}`
  if (c.type === 'text') return `평균 ${num(c.avg_length)}자 · 최대 ${num(c.max_length)}자`
  return '-'
}

/** 신뢰 패키지 검증(M5·C5) — 받은 zip을 이 포털의 공식 공개키로 확인한다. 파일은 검증 뒤 바로 지운다 */
export function PackageVerifyPage() {
  const { user } = useAuth()
  const ref = useRef<HTMLInputElement>(null)
  const prevRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [prev, setPrev] = useState<File | null>(null)
  const [r, setR] = useState<PackageVerifyResult | null>(null)

  const pick = async (f?: File) => {
    if (!f) return
    setName(f.name)
    setBusy(true)
    setR(null)
    try {
      setR(await verifyPackage(f, prev))
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container max-w-3xl space-y-6 py-8">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><ShieldCheck className="h-5 w-5 text-primary" />신뢰 패키지 검증</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          받은 패키지(zip)가 이 포털에서 만든 것인지, 중간에 바뀌거나 손상되지 않았는지 확인합니다. 올린 파일은 검증 뒤 바로 지웁니다.
        </p>
      </div>
      {!user ? (
        <p className="rounded-md border p-6 text-sm">검증하려면 <Link to="/login" className="text-primary underline">로그인</Link>해 주세요.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-2 rounded-md border p-4">
          <input ref={ref} type="file" accept=".zip,application/zip" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          <Button onClick={() => ref.current?.click()} disabled={busy}>{busy ? '검증 중…' : '패키지 고르기'}</Button>
          <span className="text-sm text-muted-foreground">{name || '선택한 파일이 없습니다'}</span>
          <div className="flex w-full flex-wrap items-center gap-2 border-t pt-3 text-sm">
            <input ref={prevRef} type="file" accept=".zip,application/zip" className="hidden"
              onChange={(e) => setPrev(e.target.files?.[0] ?? null)} />
            <Button size="sm" variant="outline" onClick={() => prevRef.current?.click()} disabled={busy}>예전에 받은 패키지(선택)</Button>
            <span className="text-muted-foreground">{prev ? prev.name : '함께 올리면 데이터 버전이 이어지는지도 확인합니다'}</span>
            {prev && <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => { setPrev(null); if (prevRef.current) prevRef.current.value = '' }}>빼기</Button>}
          </div>
        </div>
      )}
      {r && (
        <section className="space-y-3 rounded-md border p-5">
          <p className={`flex items-center gap-2 text-lg font-semibold ${r.ok ? 'text-emerald-700' : 'text-destructive'}`}>
            {r.ok ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
            {r.ok ? (r.signer_trusted ? '검증 통과 — 이 포털에서 만든 패키지입니다' : '검증 통과 — 무결성만 확인했습니다') : '검증 실패'}
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {r.manifest && (<>
              <dt className="text-muted-foreground">데이터셋</dt><dd className="break-all">{r.source_title ?? r.manifest.dataset_id}</dd>
              <dt className="text-muted-foreground">만든 시각</dt><dd>{r.manifest.created_at.slice(0, 19).replace('T', ' ')} (UTC)</dd>
              <dt className="text-muted-foreground">파일</dt><dd>{r.manifest.file_count}개 · 형식 {r.manifest.manifest_version}</dd>
            </>)}
            {Object.entries(r.signatures).map(([k, v]) => (
              <Fragment key={k}><dt className="text-muted-foreground">서명 {k}</dt><dd>{SIG[v] ?? v}</dd></Fragment>
            ))}
            <dt className="text-muted-foreground">출처</dt>
            <dd>{r.signer_trusted ? '포털 공식 공개키와 일치' : r.server_key_configured ? '포털 공식 키가 아닙니다' : '포털에 공개키 서명이 설정되지 않았습니다'}
              {r.signer_fingerprint && <span className="ml-1 font-mono text-[11px] text-muted-foreground">{r.signer_fingerprint}</span>}</dd>
            <dt className="text-muted-foreground">파일 체크섬</dt><dd>{r.files_ok ? '전부 일치' : '불일치'}</dd>
            {r.quality && (<><dt className="text-muted-foreground">데이터 점검</dt><dd>통과 {r.quality.passed} · 실패 {r.quality.failed} (만든 쪽 기록)</dd></>)}
            <dt className="text-muted-foreground">수집 이력</dt><dd>{r.collection_runs}회 기록</dd>
            {r.history && (<>
              <dt className="text-muted-foreground">데이터 버전</dt>
              <dd>v{r.history.data_version} (처음 발급 {r.history.issued_at.slice(0, 16).replace('T', ' ')})
                {r.history.previous ? ` · 직전 v${r.history.previous.data_version}` : ' · 첫 버전'}</dd>
              {r.history.changes && (<>
                <dt className="text-muted-foreground">직전 대비</dt>
                <dd>{historySummary(r.history.changes)}</dd>
              </>)}
            </>)}
            {r.history_link && (<>
              <dt className="text-muted-foreground">예전 패키지</dt>
              <dd className={r.history_link.linked === false ? 'text-destructive' : ''}>{r.history_link.note}</dd>
            </>)}
          </dl>
          {(r.quality?.tables ?? []).map((t) => (
            <details key={t.file} className="rounded border text-sm">
              <summary className="cursor-pointer px-3 py-2">
                기술통계 — {t.file} · {num(t.rows)}행 · {t.column_count}열{t.duplicate_rows ? ` · 중복 행 ${num(t.duplicate_rows)}` : ''}
              </summary>
              <div className="overflow-x-auto border-t">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50 text-left text-muted-foreground">
                    <tr><th className="px-3 py-1.5">열</th><th className="px-3 py-1.5">형식</th><th className="px-3 py-1.5 text-right">빈 값</th>
                      <th className="px-3 py-1.5 text-right">고유값</th><th className="px-3 py-1.5">통계</th></tr>
                  </thead>
                  <tbody>
                    {t.columns.map((c) => (
                      <tr key={c.name} className="border-t">
                        <td className="break-all px-3 py-1.5 font-mono">{c.name}</td>
                        <td className="px-3 py-1.5">{c.type === 'number' ? '숫자' : c.type === 'text' ? '문자' : '-'}</td>
                        <td className="px-3 py-1.5 text-right">{(c.empty_ratio * 100).toFixed(1)}%</td>
                        <td className="px-3 py-1.5 text-right">{num(c.distinct)}{c.distinct_capped ? '+' : ''}</td>
                        <td className="px-3 py-1.5">{stat(c)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {t.columns_truncated && <p className="px-3 py-1.5 text-muted-foreground">열이 많아 앞의 {t.columns.length}개만 보여 줍니다.</p>}
              </div>
            </details>
          ))}
          {r.problems.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-destructive">{r.problems.map((p) => <li key={p}>{p}</li>)}</ul>
          )}
          {r.repairable.length > 0 && (
            <p className="rounded bg-amber-50 p-3 text-sm text-amber-900">
              손상된 파일 {r.repairable.length}개는 패키지에 든 복원 정보로 되살릴 수 있습니다:
              <code className="ml-1 text-xs">python scripts/package_dataset.py repair 패키지.zip --out 복원.zip</code>
            </p>
          )}
          {r.unrepairable.length > 0 && <p className="text-sm text-destructive">복원할 수 없는 파일이 있습니다 — 다시 내려받아 주세요.</p>}
        </section>
      )}
    </div>
  )
}
