// 백엔드 응답 → 화면 타입. 모양 변환은 여기 한 곳에서만 한다.
import { toDataType, type Dataset, type Relation } from '@/types/dataset'

/** `/v1/console/datasets` 한 행 (src/api/console.py `_CATALOG_COLS`) */
export interface CatalogRow {
  dataset_id: string
  title: string | null
  description: string | null
  publisher: string | null
  source_type: string | null
  source: string | null
  landing_page: string | null
  access_url: string | null
  subjects: string[]
  language: string | null
  spatial: string | null
  temporal_start: string | null
  temporal_end: string | null
  temporal_resolution: string | null
  accrual_periodicity: string | null
  keywords: string[]
  license: string | null
  rights: string | null
  dataset_origin: string | null
  version: string | null
  created_at: string
  updated_at: string
  item_count: number | null
  category: string[]
  theme: string[]
  external_ids: string[]
  party: string | null
  visibility: string | null
  features?: Record<string, unknown>
  relations?: Relation[]
}

const s = (v: string | null | undefined) => v ?? ''

/** 외부 포털(CKAN)은 설명을 HTML로 준다(`<p>…<br>`). 화면에는 글만 보인다 */
function plain(v: string | null | undefined): string {
  if (!v) return ''
  const txt = v.replace(/<[^>]*>?/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  return txt.replace(/\s+/g, ' ').trim()
}

/** 21개 메타데이터 밖이지만 사람이 볼 만한 것 — 상세의 '추가 메타데이터' */
function customMetadata(r: CatalogRow): Record<string, string> {
  const out: Record<string, string> = {}
  if (r.theme?.length) out['원천 분류'] = r.theme.join(', ')
  if (r.external_ids?.length) out['외부 식별자'] = r.external_ids.join(', ')
  if (r.party) out['데이터 공급 구분'] = r.party === '3rd' ? '써드파티(외부 원천)' : r.party
  return out
}

export function toDataset(r: CatalogRow): Dataset {
  return {
    dataset_id: r.dataset_id,
    title: s(r.title),
    description: plain(r.description),
    publisher: s(r.publisher),
    source_type: s(r.source_type),
    landing_page: s(r.landing_page),
    access_url: s(r.access_url),
    subjects: r.subjects ?? [],
    language: s(r.language),
    spatial: s(r.spatial),
    temporal_start: s(r.temporal_start),
    temporal_end: s(r.temporal_end),
    temporal_resolution: s(r.temporal_resolution),
    accrual_periodicity: s(r.accrual_periodicity),
    keywords: r.keywords ?? [],
    license: s(r.license),
    rights: s(r.rights),
    dataset_origin: s(r.dataset_origin),
    version: s(r.version),
    created_at: r.created_at,
    updated_at: r.updated_at,
    dataType: toDataType(r.source_type),
    isPublic: r.visibility === 'PUBLIC',
    visibility: s(r.visibility),
    source: s(r.source),
    item_count: r.item_count,
    category: r.category ?? [],
    theme: r.theme ?? [],
    external_ids: r.external_ids ?? [],
    party: r.party,
    files: [],
    customMetadata: customMetadata(r),
    features: r.features,
    relations: r.relations,
  }
}
