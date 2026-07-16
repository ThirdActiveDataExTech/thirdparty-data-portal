import { z } from 'zod'

/** DB 스키마와 동일한 21개 필수 메타데이터 필드 */
export const datasetMetadataSchema = z.object({
  dataset_id: z.string().min(1),
  title: z.string().min(1, '제목을 입력해주세요'),
  description: z.string().min(1, '설명을 입력해주세요'),
  publisher: z.string().min(1, '발행기관을 입력해주세요'),
  source_type: z.string().min(1, '소스 유형을 입력해주세요'),
  landing_page: z.string().url('유효한 URL을 입력해주세요'),
  access_url: z.string().url('유효한 URL을 입력해주세요'),
  subjects: z.array(z.string()).min(1, '주제를 1개 이상 선택해주세요'),
  language: z.string().min(1),
  spatial: z.string().min(1),
  temporal_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식이어야 합니다'),
  temporal_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식이어야 합니다'),
  temporal_resolution: z.string().min(1),
  accrual_periodicity: z.string().min(1),
  keywords: z.array(z.string()).min(1, '키워드를 1개 이상 입력해주세요'),
  license: z.string().min(1),
  rights: z.string().min(1),
  dataset_origin: z.string().min(1),
  version: z.string().min(1),
  created_at: z.string().datetime({ offset: true }),
  updated_at: z.string().datetime({ offset: true }),
})

export type DatasetMetadata = z.infer<typeof datasetMetadataSchema>

/** 21개 공통 메타데이터 필드 키 (JSON 업로드 시 추가 필드 분리 기준) */
export const COMMON_METADATA_KEYS = new Set<keyof DatasetMetadata>([
  'dataset_id',
  'title',
  'description',
  'publisher',
  'source_type',
  'landing_page',
  'access_url',
  'subjects',
  'language',
  'spatial',
  'temporal_start',
  'temporal_end',
  'temporal_resolution',
  'accrual_periodicity',
  'keywords',
  'license',
  'rights',
  'dataset_origin',
  'version',
  'created_at',
  'updated_at',
])

export type AdditionalMetadataEntry = { key: string; value: string }

export function additionalMetadataToRecord(entries: AdditionalMetadataEntry[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const { key, value } of entries) {
    const trimmedKey = key.trim()
    if (trimmedKey && value.trim()) result[trimmedKey] = value.trim()
  }
  return result
}

export function recordToAdditionalMetadata(record: Record<string, string> = {}): AdditionalMetadataEntry[] {
  return Object.entries(record).map(([key, value]) => ({ key, value }))
}

export function extractAdditionalMetadata(raw: Record<string, unknown>): AdditionalMetadataEntry[] {
  return Object.entries(raw)
    .filter(([key]) => !COMMON_METADATA_KEYS.has(key as keyof DatasetMetadata))
    .map(([key, value]) => ({ key, value: formatMetadataValue(value) }))
}

function formatMetadataValue(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) return value.map(String).join(', ')
  return JSON.stringify(value)
}

export const DATASET_METADATA_FIELDS: { key: keyof DatasetMetadata; label: string; type: string }[] = [
  { key: 'dataset_id', label: '데이터셋 ID', type: 'text' },
  { key: 'title', label: '제목', type: 'text' },
  { key: 'description', label: '설명', type: 'text' },
  { key: 'publisher', label: '발행기관', type: 'text' },
  { key: 'source_type', label: '소스 유형', type: 'text' },
  { key: 'landing_page', label: '랜딩 페이지', type: 'text' },
  { key: 'access_url', label: '접근 URL', type: 'text' },
  { key: 'subjects', label: '주제', type: 'jsonb' },
  { key: 'language', label: '언어', type: 'text' },
  { key: 'spatial', label: '공간 범위', type: 'text' },
  { key: 'temporal_start', label: '시작일', type: 'date' },
  { key: 'temporal_end', label: '종료일', type: 'date' },
  { key: 'temporal_resolution', label: '시간 해상도', type: 'text' },
  { key: 'accrual_periodicity', label: '갱신 주기', type: 'text' },
  { key: 'keywords', label: '키워드', type: 'jsonb' },
  { key: 'license', label: '라이선스', type: 'text' },
  { key: 'rights', label: '권리', type: 'text' },
  { key: 'dataset_origin', label: '데이터 출처', type: 'text' },
  { key: 'version', label: '버전', type: 'text' },
  { key: 'created_at', label: '생성일시', type: 'timestamptz' },
  { key: 'updated_at', label: '수정일시', type: 'timestamptz' },
]
