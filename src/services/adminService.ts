// 운영 관리 화면 — 수집 현황·검토·라벨링·파이프라인·평가·연합 (src/api/console.py · manage.py)
import { apiGet, apiPost, apiUpload, enc } from '@/services/api'
import type { RunState } from '@/services/datasetService'

export interface Overview {
  stages: { key: string; label: string; count: number; unit: string; note: string }[]
  by_type: { source_type: string; datasets: number; items: number }[]
  waiting_on_human: { relations: number; category_suggestions: number; labels_total: number; labels_done: number }
}
export const getOverview = () => apiGet<Overview>('/v1/console/overview')

export interface RegistryRow {
  dataset_id: string
  title: string
  source_type: string
  status: string
  item_count: number | null
  row_count: number | null
  last_collected_at: string | null
  next_collect_at: string | null
  last_error: string | null
  source_schema_fingerprint?: string | null
  source_schema_checked_at?: string | null
  source_schema_changed_at?: string | null
}
export const getRegistry = () => apiGet<{ drift_columns: boolean; items: RegistryRow[] }>('/v1/console/registry')

export interface RunRow {
  prov_id: number
  dataset_id: string
  title: string | null
  activity_type: string
  agent: string | null
  triggered_by: string | null
  started_at: string
  ended_at: string | null
  status: string
  rows_affected: number | null
  error_message: string | null
}
export const getRuns = (limit = 50) => apiGet<{ items: RunRow[] }>('/v1/console/runs', { limit })

export interface ReviewRow {
  id: number
  source_dataset_id: string
  source_title: string
  target_dataset_id: string
  target_title: string
  relation_type: string
  score: number
  method: string
  status: string
  evidence: Record<string, unknown> | null
}
export const getReview = (status = 'PENDING', limit = 200) =>
  apiGet<{ items: ReviewRow[] }>('/v1/console/review/relations', { status, limit })
export const decideRelation = (id: number, action: 'APPROVED' | 'REJECTED' | 'PENDING') =>
  apiPost<{ id: number; status: string }>('/v1/console/review/relations', { id, action })

/** 채점 후보. 맥락 필드(채널·요약 등)는 DB에서 덧붙인 것이라 없을 수 있다 */
export interface LabelCandidate {
  doc_id: string
  title: string
  grade: number | null
  channel?: string | null
  published_at?: string | null
  duration_seconds?: number | null
  snippet?: string | null
  snippet_source?: 'ai_summary' | 'description' | null
  keywords?: string[]
  has_transcript?: boolean
  removed?: boolean
  thumbnail_url?: string | null
  url?: string | null
}
export interface LabelQuery {
  query_id: string
  query: string
  candidates: LabelCandidate[]
}
/** 채점 결과 파일 위치. persistent=false면 서버가 다시 뜰 때 사라질 수 있다 */
export interface LabelStorage { path: string; writable: boolean; persistent: boolean; reason: 'env' | 'pod' | 'local' }
export interface LabelingData {
  file: string
  progress: { total: number; done: number }
  queries: LabelQuery[]
  storage?: LabelStorage
  context_error?: string | null
}
export const getLabeling = () => apiGet<LabelingData>('/v1/console/labeling')
export const saveLabel = (query_id: string, doc_id: string, grade: number | null) =>
  apiPost<{ progress: { total: number; done: number } }>('/v1/console/labeling', { query_id, doc_id, grade })

export interface GraphData {
  root: string
  nodes: { dataset_id: string; title: string; source_type: string; item_count: number | null; hop: number }[]
  edges: {
    source_dataset_id: string
    target_dataset_id: string
    relation_type: string
    score: number
    status: string
    hop: number
    evidence: Record<string, unknown> | null
  }[]
}
export const getGraph = (id: string, hops = 2, perNode = 5) =>
  apiGet<GraphData>(`/v1/console/datasets/${enc(id)}/graph`, { hops, per_node: perNode })

export interface BundleItem {
  dataset_id: string
  title: string
  score: number
  reached_by: 'search' | 'relation' | 'both'
  why: string
  paths: { how: string; search_rank?: number; via?: string; via_title?: string; relation_type?: string; shared_keywords: string[] }[]
}
export const discover = (purpose: string, top_k = 10) =>
  apiGet<{ purpose: string; seeds: unknown[]; bundle: BundleItem[]; note?: string }>('/v1/discover', { purpose, top_k })

export interface Pipeline {
  name: string
  dataset_id: string
  table: string
  source_spec: string
  steps: string[]
  query?: Record<string, unknown>
  limit?: number
}
export const getPipelines = () => apiGet<{ items: Pipeline[]; state: Record<string, RunState> }>('/v1/console/pipelines')
export const runPipeline = (name: string, dryRun: boolean, limit?: number) =>
  apiPost(`/v1/console/pipelines/${enc(name)}/run?dry_run=${dryRun}${limit ? `&limit=${limit}` : ''}`, {})
export const getPipelineState = (name: string) => apiGet<RunState>(`/v1/console/pipelines/${enc(name)}/run`)

export const runEval = (source = 'video') => apiPost(`/v1/console/eval/run?source=${source}`, {})
export const getEvalState = (source = 'video') => apiGet<RunState>('/v1/console/eval/run', { source })

export const getFederation = () =>
  apiGet<{ portals: { source: string; datasets: number; last_update: string }[]; state: RunState
    sdmx_state?: RunState; sdmx_portals?: string[] }>('/v1/console/federation')
export const runFederation = (max = 30) => apiPost(`/v1/console/federation/ckan/run?max_records=${max}`, {})
/** SDMX 통계 포털(알려진 포털만) — 받은 뒤 임베딩까지 한다 */
export const runSdmxFederation = (portal: string, query: string, max = 20) =>
  apiPost(`/v1/console/federation/sdmx/run?portal=${enc(portal)}&query=${enc(query)}&max_records=${max}`, {})

// ── 외부 모듈 연계 (C7) ─────────────────────────────────────────────
export interface ExternalModule {
  name: string
  adapter: 'openai_compat' | 'http_json' | 'builtin_extractive'
  model: string | null
  network: 'internal' | 'external'
  enabled: boolean
  tasks: string[]
  fallback: string | null
  description: string
  endpoint_configured: boolean
  /** 쓸 수 없는 사유(비활성·정책·주소 없음). 쓸 수 있으면 null */
  blocked_reason: string | null
}
export interface ModuleRunResult {
  module: string
  requested_module?: string
  task: string
  ok: boolean
  degraded: boolean
  degraded_reason?: string | null
  elapsed_sec: number
  output: { text?: string; keywords?: string[]; [k: string]: unknown } | null
  saved: boolean
}
export const getModules = () => apiGet<{ items: ExternalModule[]; tasks: string[] }>('/v1/console/modules')
export const runModule = (name: string, body: { task: string; dataset_id: string; question?: string; save?: boolean }) =>
  apiPost<ModuleRunResult>(`/v1/console/modules/${enc(name)}/run`, body)

// ── 격리 환경 수집 번들 반입 (A1) ─────────────────────────────────────
export interface BundleIngestResult {
  dataset_id: string
  pipeline: string
  dry_run: boolean
  signer: string
  signer_fingerprint: string
  collected_at: string
  rows: number
  drift?: { status?: string; severity?: string }
  store?: { attempted: number; stored: number }
  item_count?: number
}
export async function uploadAgentBundle(file: File, dryRun: boolean) {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('dry_run', String(dryRun))
  return apiUpload<BundleIngestResult>('/v1/console/agent-bundles', fd)
}
