import { z } from 'zod'

const additionalMetadataEntrySchema = z.object({
  key: z.string(),
  value: z.string(),
})

/** 빈 문자열 허용, 값이 있으면 URL 형식 검증 */
const optionalUrl = z
  .string()
  .refine((v) => v === '' || z.string().url().safeParse(v).success, {
    message: '유효한 URL을 입력해주세요',
  })

/**
 * DB NOT NULL (폼에서 사용자가 채워야 하는 것):
 * - title (필수 입력)
 * - dataset_origin (기본값 'admin')
 * - version (기본값 '1.0')
 * dataset_id / created_at / updated_at 은 시스템 자동 생성
 *
 * 그 외 컬럼은 nullable — 비워도 저장 가능
 */
export const datasetFormSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요'),
  description: z.string(),
  source_type: z.string(),
  landing_page: optionalUrl,
  access_url: optionalUrl,
  subject: z.string(),
  language: z.string(),
  spatial: z.string(),
  temporal_start: z.string(),
  temporal_end: z.string(),
  temporal_resolution: z.string(),
  accrual_periodicity: z.string(),
  keywords: z.string(),
  license: z.string(),
  rights: z.string(),
  dataset_origin: z.string().min(1, '데이터 출처를 입력해주세요'),
  version: z.string().min(1, '버전을 입력해주세요'),
  dataType: z.enum(['structured', 'news', 'youtube', 'blog']),
  isPublic: z.boolean(),
  additionalMetadata: z.array(additionalMetadataEntrySchema),
})

/** 폼 UI에서 필수(NOT NULL)로 표시·검증할 필드 */
export const DATASET_FORM_REQUIRED_FIELDS = ['title', 'dataset_origin', 'version'] as const

export type DatasetFormValues = z.infer<typeof datasetFormSchema>
