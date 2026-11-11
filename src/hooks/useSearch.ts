import { useQuery } from '@tanstack/react-query'
import {
  searchByCondition,
  searchByNaturalLanguage,
  searchItems,
  groupSearchResults,
  type ItemSource,
} from '@/services/searchService'
import type { SearchConditionParams } from '@/types/dataset'

export function useConditionSearch(params: SearchConditionParams, enabled = true) {
  const query = useQuery({
    queryKey: ['search', 'condition', params],
    queryFn: () => searchByCondition(params),
    enabled,
  })
  return { ...query, groups: query.data ? groupSearchResults(query.data) : [] }
}

export function useNaturalLanguageSearch(text: string, enabled = true) {
  const query = useQuery({
    queryKey: ['search', 'nl', text],
    queryFn: () => searchByNaturalLanguage(text),
    enabled: enabled && text.trim().length > 0,
  })
  return {
    ...query,
    groups: query.data ? groupSearchResults(query.data.results) : [],
    tokens: query.data?.tokens ?? [],
    expansions: query.data?.expansions ?? [],
    rarest: query.data?.rarest ?? null,
  }
}

export function useItemSearch(text: string, source: ItemSource, enabled = true) {
  return useQuery({
    queryKey: ['search', 'items', source, text],
    queryFn: () => searchItems(text, source),
    enabled: enabled && text.trim().length > 0,
  })
}
