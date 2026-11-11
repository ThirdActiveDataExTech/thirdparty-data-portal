// 활용 기록 — 데이터셋 조회·내려받기 집계 (metadata-ingestion src/api/usage.py)
// 서버 테이블이 아직 없으면(마이그레이션 전) 모든 집계가 `available: false`와 빈 값으로 온다.
// 화면은 이 경우를 정상 상태로 다룬다 — 키가 빠져 있어도 깨지지 않게 normalize 한다.
import { apiGet, apiPost, enc } from '@/services/api'

export type UsageEventType = 'view' | 'download'

export interface RecordResult {
  recorded: boolean
  reason?: string
}

/** 상세 조회 기록. 내려받기는 서버가 직접 남기므로 화면에서는 'view'만 보낸다 */
export const recordView = (datasetId: string, itemId?: string) =>
  apiPost<RecordResult>('/v1/usage/events', { event_type: 'view', dataset_id: datasetId, ...(itemId ? { item_id: itemId } : {}) })

export interface DailyCount {
  day: string
  event_type: string
  count: number
}

export interface PopularItem {
  dataset_id: string
  title: string
  source_type: string
  publisher: string | null
  events: number
  users: number
}

export interface PopularResult {
  available: boolean
  note?: string
  days: number
  event_type: string
  items: PopularItem[]
}

export async function getPopular(days = 30, limit = 10, eventType: UsageEventType = 'view'): Promise<PopularResult> {
  const r = await apiGet<Partial<PopularResult>>('/v1/usage/popular', { days, limit, event_type: eventType })
  return {
    available: !!r.available,
    note: r.note,
    days: r.days ?? days,
    event_type: r.event_type ?? eventType,
    items: Array.isArray(r.items) ? r.items : [],
  }
}

export interface DatasetUsage {
  available: boolean
  note?: string
  dataset_id: string
  days: number
  total: Partial<Record<UsageEventType, number>>
  recent: Partial<Record<UsageEventType, number>>
  daily: DailyCount[]
}

export async function getDatasetUsage(datasetId: string, days = 30): Promise<DatasetUsage> {
  const r = await apiGet<Partial<DatasetUsage>>(`/v1/usage/datasets/${enc(datasetId)}`, { days })
  return {
    available: !!r.available,
    note: r.note,
    dataset_id: r.dataset_id ?? datasetId,
    days: r.days ?? days,
    total: r.total ?? {},
    recent: r.recent ?? {},
    daily: Array.isArray(r.daily) ? r.daily : [],
  }
}

export interface UsageSummary {
  available: boolean
  note?: string
  days: number
  /** detail: 내려받기 종류(package·jsonld·hf). 조회는 null. 사람이 식별된 기록만(API 직접 호출 제외) */
  by_type: { event_type: string; detail: string | null; events: number; users: number }[]
  daily: DailyCount[]
  top: { dataset_id: string; title: string; visibility: string | null; views: number; downloads: number }[]
  visitors: { logged_in: number; anonymous_sessions: number }
  /** 로그인·세션 없이 포털 밖에서 API로 직접 내려받은 호출 수 — 누구인지 몰라 중복 제거 없이 따로 센다 */
  api: { events: number; datasets: number; by_detail: { detail: string | null; events: number }[] }
}

/** 관리자 전용 */
export async function getUsageSummary(days = 30): Promise<UsageSummary> {
  const r = await apiGet<Partial<UsageSummary>>('/v1/console/usage/summary', { days })
  return {
    available: !!r.available,
    note: r.note,
    days: r.days ?? days,
    by_type: Array.isArray(r.by_type) ? r.by_type : [],
    daily: Array.isArray(r.daily) ? r.daily : [],
    top: Array.isArray(r.top) ? r.top : [],
    visitors: {
      logged_in: r.visitors?.logged_in ?? 0,
      anonymous_sessions: r.visitors?.anonymous_sessions ?? 0,
    },
    api: {
      events: r.api?.events ?? 0,
      datasets: r.api?.datasets ?? 0,
      by_detail: Array.isArray(r.api?.by_detail) ? r.api.by_detail : [],
    },
  }
}

/** 이 데이터셋을 본 사람들이 함께 본 데이터셋(서로 다른 사람 2명 이상일 때만) */
export interface AlsoViewed { available: boolean; items: { dataset_id: string; title: string; people: number }[] }
export const getAlsoViewed = (datasetId: string) =>
  apiGet<AlsoViewed>(`/v1/usage/also-viewed/${enc(datasetId)}`)

export interface DownloadRow { at: string; dataset_id: string; title: string | null; format: string; who?: string }
/** 내 내려받기 내역(로그인) */
export const getMyDownloads = (days = 90) =>
  apiGet<{ available: boolean; items: DownloadRow[] }>('/v1/my/downloads', { days })
/** 관리자 — 건별 내려받기 내역 */
export const getAdminDownloads = (days = 30) =>
  apiGet<{ available: boolean; items: DownloadRow[] }>('/v1/console/usage/downloads', { days, limit: 200 })
