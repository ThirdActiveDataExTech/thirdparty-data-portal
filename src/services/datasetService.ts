import type { Dataset, PortalStats } from '@/types/dataset'
import { ApiError, apiDelete, apiGet, apiPatch, apiPost, apiUpload, enc } from '@/services/api'
import { toDataset, type CatalogRow } from '@/services/adapters'

export interface ListDatasetsParams {
  keyword?: string
  publisher?: string
  sourceType?: string
  /** 이 원천 유형은 뺀다(쉼표 구분) — 예: 'external_catalog' */
  excludeSourceType?: string
  category?: string
  origin?: string
  party?: string
  sort?: 'title' | 'created_at' | 'updated_at' | 'item_count'
  limit?: number
  page?: number
  pageSize?: number
}

interface CatalogPage {
  total: number
  limit: number
  offset: number
  items: CatalogRow[]
}

export async function listDatasets(params: ListDatasetsParams = {}) {
  const pageSize = params.pageSize ?? params.limit ?? 20
  const page = params.page ?? 1
  const res = await apiGet<CatalogPage>('/v1/console/datasets', {
    q: params.keyword,
    publisher: params.publisher,
    source_type: params.sourceType,
    exclude_source_type: params.excludeSourceType,
    category: params.category,
    origin: params.origin,
    party: params.party,
    sort: params.sort ?? 'updated_at',
    limit: pageSize,
    offset: (page - 1) * pageSize,
  })
  return { items: res.items.map(toDataset), total: res.total }
}

export async function getDataset(datasetId: string): Promise<Dataset | null> {
  try {
    return toDataset(await apiGet<CatalogRow>(`/v1/console/datasets/${enc(datasetId)}`))
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null
    throw e
  }
}

interface StatsResponse {
  totals: { datasets: number; items: number; platforms: number; relations: number }
}

export async function getPortalStats(): Promise<PortalStats> {
  const { totals } = await apiGet<StatsResponse>('/v1/console/stats')
  return {
    totalData: totals.items,
    totalDatasets: totals.datasets,
    totalPlatforms: totals.platforms,
    totalRelations: totals.relations,
  }
}

// ── 쓰기 (src/api/manage.py) ──────────────────────────────────────────────

export type RegisterSourceType = 'video' | 'news' | 'blog' | 'shopping_insight' | 'persona_insight'

export interface RegisterInput {
  source_type: RegisterSourceType
  title: string
  description: string
  keywords?: string[]
  /** video: 채널 URL·@핸들·영상 URL */
  targets?: string[]
  /** news·blog: 검색어 */
  queries?: string[]
  /** shopping·persona: 'ID:이름' */
  categories?: string[]
  /** P{n}D */
  periodicity?: string
  visibility?: 'PUBLIC' | 'ORG' | 'PRIVATE'
  temporal_start?: string
  credentials?: Record<string, string>
  allow_duplicate?: boolean
}

export interface CheckResult {
  ok: boolean
  source_type: string
  subjects: unknown
  resolved?: { input: string; kind: string; value: string; title?: string }[]
  problems: { input: string; reason: string }[]
  duplicates: { dataset_id: string; title: string }[]
}

/** 등록 전 확인 — 대상 해석·중복 경고. 아무것도 쓰지 않는다 */
export function checkRegistration(input: RegisterInput) {
  return apiPost<CheckResult>('/v1/console/datasets/check', input)
}

export function registerDataset(input: RegisterInput) {
  return apiPost<{ dataset_id: string; status: string; credentials_stored: string[]; note: string }>(
    '/v1/console/datasets',
    input,
  )
}

export interface DatasetPatch {
  title?: string
  description?: string
  keywords?: string[]
  accrual_periodicity?: string
  visibility?: string
  category?: string[]
}

export function updateDataset(datasetId: string, patch: DatasetPatch) {
  return apiPatch<{ dataset_id: string; updated: string[] }>(`/v1/console/datasets/${enc(datasetId)}`, patch)
}

/** 되돌릴 수 없다 — confirm에 같은 id를 다시 보낸다 */
export function deleteDataset(datasetId: string) {
  return apiDelete<{ deleted: boolean; storage: Record<string, unknown> }>(
    `/v1/console/datasets/${enc(datasetId)}`,
    { confirm: datasetId },
  )
}

export interface RunState {
  known: boolean
  running: boolean
  returncode?: number | null
  started_at?: string
  log_tail?: string
}

export function runCollection(datasetId: string) {
  return apiPost<{ started: boolean; pid: number }>(`/v1/console/datasets/${enc(datasetId)}/run`, {})
}

export function getRunState(datasetId: string) {
  return apiGet<RunState>(`/v1/console/datasets/${enc(datasetId)}/run`)
}

export interface Trend {
  kind: 'discovery' | 'periodic' | 'none'
  metric?: string
  new_items?: { date: string; value: number }[]
  observations?: { date: string; observations: number; value: number }[]
  series?: { date: string; value: number; rows: number }[]
  reason?: string
}

export function getTrend(datasetId: string) {
  return apiGet<Trend>(`/v1/console/datasets/${enc(datasetId)}/trend`)
}

/** 신뢰 패키지 주소. 서명키가 서버에 없으면 503과 사유가 온다 */
export const packageUrl = (datasetId: string) => `/v1/console/datasets/${enc(datasetId)}/package`

/** 패키지 데이터 버전(C5 데이터 히스토리) — 데이터 내용이 바뀐 뒤 처음 내려받을 때 새 번호가 생긴다 */
export interface PackageChangeSummary {
  files_added: string[]
  files_removed: string[]
  files_changed: string[]
  tables: { path: string; rows_before: number | null; rows_after: number | null; columns_added: string[]; columns_removed: string[] }[]
  new_collection_runs: number
  reference_changed: string[]
  checks_changed: number
}
export interface PackageVersionRef { data_version: number; content_sha256: string; issued_at: string }
export interface PackageVersion extends PackageVersionRef {
  file_count: number | null
  total_bytes: number | null
  tables: Record<string, { rows: number | null; columns: number }>
  collection_runs: number
  changes: PackageChangeSummary | null
}
export function getPackageVersions(datasetId: string) {
  return apiGet<{ dataset_id: string; provisioned: boolean; items: PackageVersion[] }>(
    `/v1/console/datasets/${enc(datasetId)}/package/versions`)
}
export interface PackageCompare {
  data_version_before: number
  data_version_after: number
  files: { added: string[]; removed: string[]; changed: { path: string; bytes_before: number | null; bytes_after: number | null }[]; unchanged: number }
  tables: { path: string; rows_before: number | null; rows_after: number | null; columns_added: string[]; columns_removed: string[] }[]
  check_changes: { check: string; target: string; before: boolean | null; after: boolean | null }[]
  new_collection_runs: { started_at?: string; status?: string; agent?: string }[]
  reference_changes: Record<string, { before: unknown; after: unknown }>
  column_stats: { path: string; column: string; changes: Record<string, { before: number | null; after: number | null }> }[]
  identical_content: boolean
}
export function comparePackageVersions(datasetId: string, base: number, target: number) {
  return apiGet<PackageCompare>(`/v1/console/datasets/${enc(datasetId)}/package/compare`, { base, target })
}

/** 신뢰 패키지 서명 공개키 — 받은 패키지가 이 서버에서 만든 것인지 확인할 때 쓴다. 서버에 설정이 없으면 null */
export interface PackagingPublicKey { algorithm: string; fingerprint: string; public_key_pem: string }
export async function getPackagingPublicKey(): Promise<PackagingPublicKey | null> {
  try {
    return await apiGet<PackagingPublicKey>('/v1/packaging/public-key')
  } catch {
    return null
  }
}

/** 외부 반출(허깅페이스 형식) 가능 여부 — 전체 공개 + 재배포 허용 라이선스만(결정 7) */
export interface ExportEligibility {
  allowed: boolean
  reasons: string[]
  license: { name: string; hf_id: string; link: string; attribution: string } | null
}

export function getHfExportCheck(datasetId: string) {
  return apiGet<ExportEligibility>(`/v1/console/datasets/${enc(datasetId)}/export/hf/check`)
}

/** 허깅페이스 데이터셋 형식 zip(Parquet + 데이터셋 카드). 허브에는 올리지 않는다 */
export const hfExportUrl = (datasetId: string) => `/v1/console/datasets/${enc(datasetId)}/export/hf`

// ── 상세 부속 ─────────────────────────────────────────────────────────────

export interface ItemsPreview {
  table: string | null
  columns: string[]
  items: Record<string, unknown>[]
  /** 아이템 테이블이 없을 때(외부 포털 연합분) 그 이유 */
  reason?: string
}

export function getDatasetItems(datasetId: string, limit = 20) {
  return apiGet<ItemsPreview>(`/v1/console/datasets/${enc(datasetId)}/items`, { limit })
}

export interface ErrorCause {
  kind: string
  label: string
  admin_action: string
  user_message: string
  user_action: boolean
}

export interface CollectionStatus {
  registry: {
    status: string
    item_count: number | null
    row_count: number | null
    last_collected_at: string | null
    next_collect_at: string | null
    last_error: string | null
    /** 실패 원인 분류(src/common/error_kind.py) — status가 error일 때만 */
    cause: ErrorCause | null
    pg_meta_table: string | null
    s3_raw_prefix: string | null
  } | null
  runs: {
    activity_type: string
    triggered_by: string | null
    started_at: string
    ended_at: string | null
    status: string
    rows_affected: number | null
  }[]
}

export function getDatasetStatus(datasetId: string) {
  return apiGet<CollectionStatus>(`/v1/console/datasets/${enc(datasetId)}/status`)
}

/** DCAT JSON-LD 내려받기 주소 (공개 API) */
export const jsonldUrl = (datasetId: string) => `/v1/datasets/${enc(datasetId)}/jsonld`

/** 리니지 — 원천·수집·저장·가공·제공 단계와 최근 수집 실행 */
export interface LineageStage { key: string; label: string; items: { label: string; value: string | null; link?: boolean }[] }
export interface Lineage {
  dataset_id: string
  title: string
  stages: LineageStage[]
  recent_runs: { activity: string; trigger: string; started_at: string | null; ended_at: string | null; status: string; rows: number | null }[]
}
export const getLineage = (datasetId: string) => apiGet<Lineage>(`/v1/datasets/${enc(datasetId)}/lineage`)

/** 아이템 원본 행만 CSV로 */
export const itemsCsvUrl = (datasetId: string) => `/v1/console/datasets/${enc(datasetId)}/items.csv`

/** 받은 신뢰 패키지를 포털의 공식 공개키로 검증(로그인) */
export interface PackageVerifyResult {
  ok: boolean
  signature_ok: boolean
  files_ok: boolean
  signatures: Record<string, 'ok' | 'fail' | 'unchecked'>
  signer_trusted: boolean
  signer_fingerprint: string | null
  server_key_configured: boolean
  problems: string[]
  repairable: string[]
  unrepairable: string[]
  manifest: { dataset_id: string; version: string; created_at: string; manifest_version: string; file_count: number; total_bytes: number } | null
  source_title: string | null
  quality: { passed: number; failed: number; tables?: PackageQualityTable[] } | null
  collection_runs: number
  /** 형식 1.2 패키지의 데이터 버전(history 절). 1.1 이하면 null */
  history?: {
    data_version: number
    issued_at: string
    content_sha256: string
    previous: PackageVersionRef | null
    changes: PackageChangeSummary | null
    version_count: number
    recent_versions: PackageVersionRef[]
  } | null
  /** 이전 패키지를 함께 올렸을 때 — linked: true 이어짐 / false 이력에 없음 / null 같은 버전·히스토리 없음 */
  history_link?: { status: string; linked: boolean | null; note: string } | null
}
/** 패키지 manifest의 열 기술통계(만든 쪽 기록). 통계를 넣기 전 패키지는 type 이하가 없다 */
export interface PackageQualityColumn {
  name: string
  type?: 'number' | 'text'
  empty_ratio: number
  distinct: number
  distinct_capped?: boolean
  min?: number
  max?: number
  mean?: number
  std?: number
  avg_length?: number
  max_length?: number
}
export interface PackageQualityTable {
  file: string
  rows: number
  duplicate_rows?: number
  column_count: number
  columns_truncated: boolean
  columns: PackageQualityColumn[]
}
export async function verifyPackage(file: File, previous?: File | null) {
  const fd = new FormData()
  fd.append('file', file)
  if (previous) fd.append('previous', previous)
  return apiUpload<PackageVerifyResult>('/v1/packaging/verify', fd)
}
