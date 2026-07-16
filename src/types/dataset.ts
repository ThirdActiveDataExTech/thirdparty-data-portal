import type { DatasetMetadata } from '@/schemas/datasetMetadata'

export type DataType = 'structured' | 'news' | 'youtube' | 'blog'

export const DATA_TYPE_LABEL: Record<DataType, string> = {
  structured: '정형데이터',
  news: '뉴스데이터',
  youtube: '유튜브데이터',
  blog: '블로그데이터',
}

/** 포털 UI·검색용 확장 필드 + 21개 필수 메타데이터 */
export interface Dataset extends DatasetMetadata {
  dataType: DataType
  isPublic: boolean
  files: { name: string; size: number; type: string }[]
  /** 데이터 유형별 추가 메타데이터 (key-value) */
  customMetadata: Record<string, string>
  embeddingVector: number[]
}

export interface SearchResult extends Dataset {
  similarityScore?: number
}

export interface SearchResultGroup {
  dataType: 'all' | DataType
  label: string
  count: number
  results: SearchResult[]
}

export interface SearchConditionParams {
  keyword?: string
  subject?: string
  sourceType?: string
  publisher?: string
  dateFrom?: string
  dateTo?: string
  keywords?: string[]
}

export interface PortalStats {
  totalData: number
  totalDatasets: number
  totalServices: number
}

export interface CurrentUser {
  name: string
  role: 'institution' | 'admin' | 'user'
}
