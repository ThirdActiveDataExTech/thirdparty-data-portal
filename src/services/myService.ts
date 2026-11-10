// 사용자 API — 내가 등록한 데이터셋 (metadata-ingestion src/api/my.py)
// 관리자 API(/v1/console)와 같은 등록 로직을 쓰고, 누가 했는지(로그인 토큰 — api.ts가 붙인다)만 다르다.
import { apiGet, apiPost, apiPut, enc } from '@/services/api'
import type { CheckResult, RegisterInput } from '@/services/datasetService'

export interface Suggestion {
  category: string
  score: number
  rank: number
}

export interface UserErrorInfo {
  kind: string
  label: string
  /** 사용자에게 보여 줄 안내. 원문 오류는 관리자 화면에만 있다 */
  message: string
  /** 사용자가 직접 고쳐야 하는 문제인가(예: 등록한 API 키) */
  user_action: boolean
  /** 자동 재시도 예정 시각 */
  retry_at: string | null
}

export type CollectionState = 'ok' | 'waiting' | 'overdue' | 'error'
export type CategoryState = 'needs_review' | 'changed' | 'confirmed'

export interface MyDataset {
  dataset_id: string
  title: string
  source_type: string
  visibility: 'PUBLIC' | 'ORG' | 'PRIVATE'
  accrual_periodicity: string | null
  registered_at: string | null
  item_count: number | null
  row_count: number | null
  last_collected_at: string | null
  next_collect_at: string | null
  last_run_status: string | null
  last_run_at: string | null
  last_run_rows: number | null
  collection_state: CollectionState
  error: UserErrorInfo | null
  category: string[]
  category_state: CategoryState
  suggestions: Suggestion[]
  last_decision: { at: string; chosen: string[]; shown: string[] } | null
  own_keys: string[]
  export_note: string | null
}

export interface MyDatasets {
  user: string
  total: number
  counts: Record<CollectionState | 'needs_category', number>
  items: MyDataset[]
}

export function getMyDatasets() {
  return apiGet<MyDatasets>('/v1/my/datasets')
}

export function suggestCategory(input: { title: string; description: string; keywords: string[] }) {
  return apiPost<{ suggestions: Suggestion[]; note: string }>('/v1/my/category-suggest', input)
}

export function checkMyRegistration(input: RegisterInput) {
  return apiPost<CheckResult>('/v1/my/datasets/check', input)
}

export interface MyRegisterInput extends RegisterInput {
  category?: string[]
  shown_suggestions?: Suggestion[]
}

export function registerMyDataset(input: MyRegisterInput) {
  return apiPost<{ dataset_id: string; status: string; category: string[]; visibility: string; export_note: string | null }>(
    '/v1/my/datasets', input)
}

export function confirmMyCategory(datasetId: string, body: { category: string[] } | { keep: true }) {
  return apiPut<{ dataset_id: string; category: string[]; chosen_ranks: (number | null)[] }>(
    `/v1/my/datasets/${enc(datasetId)}/category`, body)
}

export function setMyVisibility(datasetId: string, visibility: MyDataset['visibility']) {
  return apiPut<{ dataset_id: string; visibility: string; export_note: string | null }>(
    `/v1/my/datasets/${enc(datasetId)}/visibility`, { visibility })
}
