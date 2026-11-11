import type {
  DataType,
  RarestToken,
  SearchConditionParams,
  SearchResult,
  SearchResultGroup,
} from '@/types/dataset'
import { DATA_TYPE_LABEL, DATA_TYPE_ORDER } from '@/types/dataset'
import { apiGet } from '@/services/api'
import { toDataset, type CatalogRow } from '@/services/adapters'

/** 키워드검색 = 카탈로그 조건 검색 (제목·설명·키워드 부분 일치 + 필터) */
export async function searchByCondition(params: SearchConditionParams): Promise<SearchResult[]> {
  const res = await apiGet<{ items: CatalogRow[] }>('/v1/console/datasets', {
    q: params.keyword,
    category: params.category,
    source_type: params.sourceType,
    publisher: params.publisher,
    date_from: params.dateFrom,
    date_to: params.dateTo,
    sort: 'updated_at',
    limit: 200,
  })
  return res.items.map(toDataset)
}

interface HybridHit {
  id: string
  rrf: number | null
  vec_rank: number | null
  kw_rank: number | null
}

interface HybridResponse {
  query: string
  tokens: string[]
  /** 키워드 검색에 더한 동의어 토큰과 가중치 */
  expansions?: Record<string, number>
  rarest_token: RarestToken | null
  total: number
  hits: HybridHit[]
}

export interface NaturalSearchResult {
  results: SearchResult[]
  tokens: string[]
  expansions: string[]
  rarest: RarestToken | null
}

/**
 * 문장검색 = 하이브리드 검색(벡터 + 형태소 키워드, RRF 결합 — ADR-010).
 *
 * 목업은 특정 문장 하나에 정답을 하드코딩하고 나머지는 해시 가짜 임베딩이었다.
 * 여기서는 실제 검색 결과의 순서를 그대로 쓰고, 카탈로그 정보로 채운다.
 */
export async function searchByNaturalLanguage(query: string): Promise<NaturalSearchResult> {
  const res = await apiGet<HybridResponse>('/v1/search', {
    q: query,
    source: 'dataset',
    limit: 50,
    explain: true,
  })
  const expansions = Object.keys(res.expansions ?? {})
  if (res.hits.length === 0) return { results: [], tokens: res.tokens, expansions, rarest: res.rarest_token }

  const ids = res.hits.map((h) => h.id)
  const cat = await apiGet<{ items: CatalogRow[] }>('/v1/console/datasets', {
    ids: ids.join(','),
    limit: 200,
  })
  const byId = new Map(cat.items.map((r) => [r.dataset_id, r]))
  const results: SearchResult[] = []
  res.hits.forEach((h, i) => {
    const row = byId.get(h.id)
    if (!row) return
    results.push({
      ...toDataset(row),
      rrf: h.rrf ?? undefined,
      vecRank: h.vec_rank,
      kwRank: h.kw_rank,
      searchRank: i + 1,
    })
  })
  return { results, tokens: res.tokens, expansions, rarest: res.rarest_token }
}

export interface Suggestion { text: string; kind: 'dataset' | 'keyword'; dataset_id?: string; datasets?: number }
/** 검색어 자동완성 — 볼 수 있는 데이터셋의 제목·키워드에서(검색 기록은 쓰지 않는다) */
export async function getSuggestions(q: string): Promise<Suggestion[]> {
  const r = await apiGet<{ items: Suggestion[] }>('/v1/search/suggest', { q, limit: 8 })
  return r.items ?? []
}

export type ItemSource = 'video' | 'news' | 'blog'

export interface ItemHit {
  id: number
  title: string
  byline: string | null
  description: string | null
  url: string | null
  thumbnail_url: string | null
  published_at: string | null
  dataset_id: string | null
  dataset_title: string | null
  rrf: number | null
  vec_rank: number | null
  kw_rank: number | null
  ai_summary: string | null
  ai_keywords: string[]
}

export interface ItemSearchResult {
  query: string
  source: ItemSource
  total: number
  items: ItemHit[]
  rarest_token: RarestToken | null
}

/** 콘텐츠 검색 — 영상·기사·글 단위 (C1 하이브리드 검색이 실제로 만든 것) */
export function searchItems(query: string, source: ItemSource) {
  return apiGet<ItemSearchResult>('/v1/console/search/items', { q: query, source, limit: 30 })
}

export function groupSearchResults(results: SearchResult[]): SearchResultGroup[] {
  const groups: SearchResultGroup[] = DATA_TYPE_ORDER.map((dataType: DataType) => {
    const filtered = results.filter((r) => r.dataType === dataType)
    return { dataType, label: DATA_TYPE_LABEL[dataType], count: filtered.length, results: filtered }
  })
  const allGroup: SearchResultGroup = {
    dataType: 'all',
    label: '전체데이터',
    count: results.length,
    results,
  }
  return results.length ? [allGroup, ...groups.filter((g) => g.count > 0)] : []
}
