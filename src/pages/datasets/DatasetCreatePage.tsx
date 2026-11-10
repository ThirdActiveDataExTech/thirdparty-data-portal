import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { FileJson, FileUp, Loader2, Trash2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PlannedSection } from '@/components/common/NotReady'
import { cancelUpload, listUploads, uploadStructured } from '@/services/structuredService'
import { DRAFT_STATUS, EmptyState, StatusPill, draftTone, tdCls, thCls, theadCls, ts } from '@/pages/admin/AdminParts'

// 정형 1st party 데이터 등록 — 메타데이터(JSON) + 원본 파일.
// 우리는 받아서 저장하고 초안(dcat_dataset_draft)으로 넘긴다. 메타데이터 파싱·표준 매핑은
// 와이즈넛 알고리즘이 한다. 비정형은 외부 원천 수집(3rd party)뿐이라 이 화면이 없다.
const PREVIEW_FIELDS: [string, string][] = [
  ['title', '제목'], ['description', '설명'], ['publisher', '기관'], ['keywords', '키워드'],
  ['temporal_start', '시작일'], ['temporal_end', '종료일'], ['license', '라이선스'],
]
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`)

export function DatasetCreatePage() {
  const qc = useQueryClient()
  const uploads = useQuery({ queryKey: ['uploads'], queryFn: listUploads })
  const [meta, setMeta] = useState<File | null>(null)
  const [preview, setPreview] = useState<Record<string, unknown> | null>(null)
  const [metaErr, setMetaErr] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  async function pickMeta(f: File | undefined) {
    setMeta(f ?? null); setPreview(null); setMetaErr('')
    if (!f) return
    try {
      const obj = JSON.parse((await f.text()).replace(/^﻿/, ''))
      if (typeof obj !== 'object' || Array.isArray(obj) || obj === null) throw new Error('최상위가 객체({ … })가 아닙니다')
      setPreview(obj)
    } catch (e) {
      setMetaErr(`JSON으로 읽을 수 없습니다: ${(e as Error).message}`)
    }
  }

  async function submit() {
    if (!meta || !preview || !files.length) return
    setBusy(true)
    try {
      const r = await uploadStructured(meta, files, note)
      toast.success(`업로드했습니다(초안 #${r.draft_id}). 와이즈넛 알고리즘이 메타데이터를 파싱해 카탈로그에 반영합니다`)
      setMeta(null); setPreview(null); setFiles([]); setNote('')
      qc.invalidateQueries({ queryKey: ['uploads'] })
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container max-w-4xl space-y-6 py-8">
      <div>
        <h1 className="text-xl font-bold">정형 데이터 등록 (1st party)</h1>
        <p className="mt-1 text-sm text-muted-foreground">기관이 직접 보유한 정형 데이터를 메타데이터(JSON)와 원본 파일로 올립니다.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-md border bg-secondary/30 p-3 text-xs">
        <Badge>① 업로드</Badge><span className="text-muted-foreground">원본 저장 + 초안 생성</span>
        <ArrowRight className="h-3 w-3" />
        <Badge variant="secondary">② 파싱·표준 매핑</Badge><span className="text-muted-foreground">와이즈넛 알고리즘</span>
        <ArrowRight className="h-3 w-3" />
        <Badge variant="secondary">③ 검토·등재</Badge><span className="text-muted-foreground" title="dcat_dataset">카탈로그</span>
      </div>

      <section className="space-y-3 rounded-md border p-5">
        <h2 className="flex items-center gap-1.5 font-semibold"><FileJson className="h-4 w-4" />메타데이터 (JSON)</h2>
        <input type="file" accept=".json,application/json" onChange={(e) => pickMeta(e.target.files?.[0])} className="text-sm" />
        {metaErr && <p className="text-sm text-destructive">{metaErr}</p>}
        {preview && (
          <div className="rounded bg-secondary/40 p-3 text-sm">
            <p className="mb-1 text-xs text-muted-foreground">항목 {Object.keys(preview).length}개 · 파싱은 서버(와이즈넛 알고리즘)에서 수행합니다. 여기서는 내용만 미리 확인합니다.</p>
            {PREVIEW_FIELDS.filter(([k]) => k in preview).map(([k, label]) => (
              <p key={k}><span className="inline-block w-28 text-muted-foreground" title={k}>{label}</span>{Array.isArray(preview[k]) ? (preview[k] as unknown[]).join(', ') : String(preview[k])}</p>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-md border p-5">
        <h2 className="flex items-center gap-1.5 font-semibold"><FileUp className="h-4 w-4" />원본 데이터 파일</h2>
        <input type="file" multiple onChange={(e) => setFiles([...(e.target.files ?? [])])} className="text-sm" />
        <p className="text-xs text-muted-foreground">CSV·엑셀·JSON 등을 올릴 수 있습니다. 한 번에 최대 50개, 500MB까지 가능합니다.</p>
        {files.length > 0 && (
          <ul className="space-y-1 text-sm">{files.map((f) => <li key={f.name} className="flex justify-between rounded bg-secondary/40 px-2 py-1"><span>{f.name}</span><span className="text-muted-foreground">{kb(f.size)}</span></li>)}</ul>
        )}
        <textarea className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="메모 (선택)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex justify-end">
          <Button onClick={submit} disabled={!preview || !files.length || busy}>
            {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}올리기
          </Button>
        </div>
      </section>

      <section className="rounded-md border p-5">
        <h2 className="mb-3 font-semibold">업로드 현황</h2>
        {!uploads.data?.items.length ? <EmptyState>{uploads.isLoading ? '불러오는 중...' : '아직 올린 데이터가 없습니다.'}</EmptyState> : (
          <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className={theadCls}><tr>{['#', '제목', '기관', '파일', '상태', '올린 시각', ''].map((h, i) => <th key={i} className={thCls}>{h}</th>)}</tr></thead>
            <tbody>{uploads.data.items.map((u) => (
              <tr key={u.id} className="border-t">
                <td className={`${tdCls} text-muted-foreground`}>{u.id}</td><td className={tdCls}>{u.title ?? '—'}</td><td className={tdCls}>{u.publisher ?? '—'}</td><td className={`${tdCls} tabular-nums`}>{u.file_count}개</td>
                <td className={tdCls}><StatusPill tone={draftTone(u.status)} title={u.status}>{DRAFT_STATUS[u.status] ?? u.status}</StatusPill></td>
                <td className={`${tdCls} whitespace-nowrap tabular-nums text-muted-foreground`}>{ts(u.created_at)}</td>
                <td className={`${tdCls} text-right`}>{u.status === 'PENDING' && (
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (!confirm(`초안 #${u.id}을(를) 취소하고 올린 원본을 지울까요?`)) return
                    try { await cancelUpload(u.id); toast.success('취소했습니다'); qc.invalidateQueries({ queryKey: ['uploads'] }) } catch (e) { toast.error((e as Error).message) }
                  }} title="업로드 취소" aria-label="업로드 취소"><Trash2 className="h-3.5 w-3.5" /></Button>)}</td>
              </tr>))}</tbody>
          </table>
          </div>
        )}
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="w1.mapping" />
        <PlannedSection feature="w1.docExtract" />
      </div>
    </div>
  )
}
