import type { Dataset, PortalStats } from '@/types/dataset'
import { ApiError, apiGet, enc } from '@/services/api'
import { toDataset, type CatalogRow } from '@/services/adapters'

export interface ListDatasetsParams {
  keyword?: string
  publisher?: string
  sourceType?: string
  category?: string
  origin?: string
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
    category: params.category,
    origin: params.origin,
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

// ── 쓰기 ─────────────────────────────────────────────────────────────────
// 등록·수정·삭제는 다음 단계에서 백엔드 API를 붙인다. 그 전까지는 **조용히 성공한
// 척하지 않고** 실패를 돌려준다 — 목업은 메모리에만 써서 새로고침하면 사라졌다.
function notYet(what: string): never {
  throw new ApiError(501, `${what}는 아직 백엔드에 연결되지 않았습니다`)
}

export async function createDataset(_data: Partial<Dataset>): Promise<Dataset> {
  return notYet('데이터셋 등록')
}

export async function updateDataset(_datasetId: string, _patch: Partial<Dataset>): Promise<Dataset> {
  return notYet('데이터셋 수정')
}

export async function deleteDataset(_datasetId: string): Promise<boolean> {
  return notYet('데이터셋 삭제')
}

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

export interface CollectionStatus {
  registry: {
    status: string
    item_count: number | null
    row_count: number | null
    last_collected_at: string | null
    next_collect_at: string | null
    last_error: string | null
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
