// 필터 선택지·현황 통계. 화면이 선택지를 하드코딩하지 않도록 데이터에서 뽑는다.
import { apiGet } from '@/services/api'

export interface FacetValue {
  value: string
  count: number
}

export interface Facets {
  source_types: FacetValue[]
  publishers: FacetValue[]
  sources: FacetValue[]
  origins: FacetValue[]
  /** 1st · 3rd · none(미지정) */
  parties: FacetValue[]
  /** 공통 분류 대분류 (과학·기술·인문·사회·교육·의료·문화 중 실제로 쓰인 것) */
  categories: FacetValue[]
  /** 중분류(`대분류 > 중분류`)별 건수 */
  subcategories: FacetValue[]
}

export function getFacets() {
  return apiGet<Facets>('/v1/console/facets')
}

export interface StatusStats {
  totals: { datasets: number; items: number; platforms: number; relations: number }
  by_category: { category: string; datasets: number; items: number }[]
  by_platform: { platform: string; datasets: number; items: number }[]
  top_by_items: {
    dataset_id: string
    title: string
    source_type: string
    item_count: number | null
    created_at: string
  }[]
  /** 조회수를 기록하는가. false면 '인기'를 만들 수 없다 */
  view_tracking: boolean
}

export function getStatusStats() {
  return apiGet<StatusStats>('/v1/console/stats')
}
