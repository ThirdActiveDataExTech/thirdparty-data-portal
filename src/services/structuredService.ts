// 정형 1st party 업로드 + 전 기관 수집 오류 (src/api/structured.py)
import { ApiError, apiDelete, apiGet } from '@/services/api'

export interface UploadRow {
  id: number
  source: string
  status: string
  mapping_version: string
  raw_storage_key: string
  title: string | null
  publisher: string | null
  file_count: number
  party: string | null
  created_at: string
  reviewed_by: string | null
  reviewed_at: string | null
}

export const listUploads = () => apiGet<{ items: UploadRow[] }>('/v1/console/structured/uploads')
export const cancelUpload = (id: number) => apiDelete<{ cancelled: boolean }>(`/v1/console/structured/uploads/${id}`)

/** multipart — apiPost(JSON)로는 못 보낸다 */
export async function uploadStructured(metadata: File, files: File[], note: string) {
  const fd = new FormData()
  fd.append('metadata', metadata)
  files.forEach((f) => fd.append('files', f))
  fd.append('note', note)
  const res = await fetch('/v1/console/structured/uploads', { method: 'POST', body: fd })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, typeof body.detail === 'string' ? body.detail : res.statusText)
  return body as { draft_id: number; status: string; raw_storage_key: string; files: number; note: string }
}

import type { ErrorCause } from '@/services/datasetService'

interface Org { dataset_id: string; title: string | null; publisher: string | null; source: string | null; source_type: string | null; dataset_origin: string | null; party: string }
export interface ErrorsResponse {
  days: number
  counts: { failed_runs: number; in_error: number; overdue: number; failed_drafts: number }
  failed_runs: (Org & { prov_id: number; activity_type: string; triggered_by: string | null; started_at: string; status: string; error_message: string | null; cause: ErrorCause | null })[]
  in_error: (Org & { status: string; last_error: string | null; last_collected_at: string | null; next_collect_at: string | null; cause: ErrorCause | null })[]
  /** 실패한 실행의 원인별 건수 */
  failed_by_cause: Record<string, number>
  overdue: (Org & { status: string; next_collect_at: string; last_collected_at: string | null; hours_late: number })[]
  failed_drafts: { id: number; source: string; status: string; title: string | null; created_at: string; error: string | null }[]
}
export const getErrors = (days = 30) => apiGet<ErrorsResponse>('/v1/console/errors', { days })
