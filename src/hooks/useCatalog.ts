import { useQuery } from '@tanstack/react-query'
import { getFacets, getStatusStats } from '@/services/catalogService'

/** 필터 선택지 — 자주 안 바뀌므로 길게 캐시한다 */
export function useFacets() {
  return useQuery({ queryKey: ['facets'], queryFn: getFacets, staleTime: 5 * 60_000 })
}

export function useStatusStats() {
  return useQuery({ queryKey: ['status-stats'], queryFn: getStatusStats })
}
