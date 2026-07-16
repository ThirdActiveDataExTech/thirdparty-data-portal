import type {
  DataType,
  SearchConditionParams,
  SearchResult,
  SearchResultGroup,
} from '@/types/dataset'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import { mockStore, delay } from '@/services/mockStore'
import { mockEmbedding, cosineSimilarity, toSimilarityScore } from '@/lib/embedding'

/** 문장검색 데모: 고정 쿼리 → 단일 결과 매핑 */
export const DEMO_NL_QUERY =
  '심혈관질환 의심 환자에게 제공할 수 있는 의료 데이터중에 영상 컨텐츠로 된 데이터를 찾아줘'
const DEMO_NL_DATASET_ID = 'ds-007'

function isTimestampInRange(iso: string, from?: string, to?: string): boolean {
  const ts = new Date(iso).getTime()
  if (from && ts < new Date(from).getTime()) return false
  if (to && ts > new Date(`${to}T23:59:59.999`).getTime()) return false
  return true
}

function matchesCreatedAtRange(createdAt: string, from?: string, to?: string): boolean {
  if (!from && !to) return true
  return isTimestampInRange(createdAt, from, to)
}

export async function searchByCondition(params: SearchConditionParams) {
  let items = mockStore.getAll()

  if (params.keyword) {
    const kw = params.keyword.toLowerCase()
    items = items.filter(
      (d) =>
        d.title.toLowerCase().includes(kw) || d.description.toLowerCase().includes(kw)
    )
  }
  if (params.subject) {
    items = items.filter((d) => d.subjects.includes(params.subject!))
  }
  if (params.sourceType) {
    items = items.filter((d) => d.source_type === params.sourceType)
  }
  if (params.publisher) {
    items = items.filter((d) => d.publisher === params.publisher)
  }
  if (params.dateFrom || params.dateTo) {
    items = items.filter((d) => matchesCreatedAtRange(d.created_at, params.dateFrom, params.dateTo))
  }
  if (params.keywords && params.keywords.length > 0) {
    items = items.filter((d) => params.keywords!.every((k) => d.keywords.includes(k)))
  }

  const results: SearchResult[] = items
  return delay(results, 500)
}

export async function searchByNaturalLanguage(query: string) {
  if (query.trim() === DEMO_NL_QUERY) {
    const item = mockStore.getById(DEMO_NL_DATASET_ID)
    if (item) {
      return delay([{ ...item, similarityScore: 94 }], 600)
    }
  }

  const queryVector = mockEmbedding(query)
  const items = mockStore.getAll()

  const results: SearchResult[] = items
    .map((d) => ({
      ...d,
      similarityScore: toSimilarityScore(cosineSimilarity(queryVector, d.embeddingVector)),
    }))
    .sort((a, b) => (b.similarityScore ?? 0) - (a.similarityScore ?? 0))

  return delay(results, 600)
}

export function groupSearchResults(results: SearchResult[]): SearchResultGroup[] {
  const order: DataType[] = ['structured', 'news', 'youtube', 'blog']

  const groups: SearchResultGroup[] = order.map((dataType) => {
    const filtered = results.filter((r) => r.dataType === dataType)
    return {
      dataType,
      label: DATA_TYPE_LABEL[dataType],
      count: filtered.length,
      results: filtered,
    }
  })

  const allGroup: SearchResultGroup = {
    dataType: 'all',
    label: '전체데이터',
    count: results.length,
    results,
  }

  return [allGroup, ...groups.filter((g) => g.count > 0)]
}
