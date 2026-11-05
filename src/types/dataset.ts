import type { DatasetMetadata } from '@/schemas/datasetMetadata'

/**
 * 데이터 유형 = 백엔드 `dcat_dataset.source_type` 그대로.
 * 목업은 4종(structured/news/youtube/blog)이었으나 실제로는 7종이다.
 */
export type DataType =
  | 'structured'
  | 'video'
  | 'news'
  | 'blog'
  | 'shopping_insight'
  | 'persona_insight'
  | 'external_catalog'

export const DATA_TYPE_LABEL: Record<DataType, string> = {
  structured: '정형데이터',
  video: '유튜브데이터',
  news: '뉴스데이터',
  blog: '블로그데이터',
  shopping_insight: '쇼핑인사이트',
  persona_insight: '페르소나인사이트',
  external_catalog: '외부포털',
}

/** 검색 결과 묶음·필터의 표시 순서 */
export const DATA_TYPE_ORDER: DataType[] = [
  'structured',
  'video',
  'news',
  'blog',
  'shopping_insight',
  'persona_insight',
  'external_catalog',
]

export function toDataType(sourceType: string | null | undefined): DataType {
  return (DATA_TYPE_ORDER as string[]).includes(sourceType ?? '')
    ? (sourceType as DataType)
    : 'structured'
}

export interface Relation {
  id: number
  dataset_id: string
  title: string
  source_type: string
  relation_type: string
  relation_label: string | null
  score: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  evidence: Record<string, unknown> | null
}

/** 포털 UI·검색용 확장 필드 + 21개 필수 메타데이터 */
export interface Dataset extends DatasetMetadata {
  dataType: DataType
  isPublic: boolean
  /** PUBLIC · ORG · PRIVATE */
  visibility: string
  /** 원천 플랫폼 (YouTube · Naver · CKAN:…) */
  source: string
  item_count: number | null
  /** 공통 분류 `대분류 > 중분류` 1~3개 */
  category: string[]
  theme: string[]
  external_ids: string[]
  /** 1st · 3rd */
  party: string | null
  /** 정형 원본 파일. 비정형은 아이템 미리보기로 대신한다 */
  files: { name: string; size: number; type: string }[]
  /** 데이터 유형별 추가 메타데이터 (key-value) */
  customMetadata: Record<string, string>
  /** B1 특징 추출 결과 (상세에서만) */
  features?: Record<string, unknown>
  /** B2 관계 (상세에서만) */
  relations?: Relation[]
}

export interface SearchResult extends Dataset {
  /** 문장검색: 두 채널 결합(RRF) 결과 */
  rrf?: number
  vecRank?: number | null
  kwRank?: number | null
  searchRank?: number
}

export interface SearchResultGroup {
  dataType: 'all' | DataType
  label: string
  count: number
  results: SearchResult[]
}

export interface SearchConditionParams {
  keyword?: string
  category?: string
  sourceType?: string
  publisher?: string
  dateFrom?: string
  dateTo?: string
}

/** 질의에서 가장 드문 낱말과 그 문서빈도 — 0이면 답이 없을 가능성이 높다(ADR-018) */
export interface RarestToken {
  token: string
  df: number
  df_pct: number
  absent: boolean
  all_df: Record<string, number>
}

export interface PortalStats {
  totalData: number
  totalDatasets: number
  totalPlatforms: number
  totalRelations: number
}

export interface CurrentUser {
  name: string
  role: 'institution' | 'admin' | 'user'
}
