import { z } from 'zod'
import { CATEGORIES } from '@/lib/constants'
import type { DatasetFormValues } from '@/schemas/datasetForm'
import { extractAdditionalMetadata } from '@/schemas/datasetMetadata'
import type { DataType } from '@/types/dataset'

/** 업로드 파일에서 읽을 수 있는 메타데이터 (서버 생성 필드 제외) */
const uploadableMetadataSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  source_type: z.string().min(1),
  landing_page: z.string().url(),
  access_url: z.string().url(),
  subjects: z.array(z.string()).min(1),
  language: z.string().min(1),
  spatial: z.string().min(1),
  temporal_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  temporal_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  temporal_resolution: z.string().min(1),
  accrual_periodicity: z.string().min(1),
  keywords: z.array(z.string()).min(1),
  license: z.string().min(1),
  rights: z.string().min(1),
  dataset_origin: z.string().min(1),
  version: z.string().min(1),
})

type UploadableMetadata = z.infer<typeof uploadableMetadataSchema>

const SOURCE_TYPE_TO_DATA_TYPE: Record<string, DataType> = {
  'structured-data': 'structured',
  news: 'news',
  video: 'youtube',
  blog: 'blog',
}

export type ParseMetadataResult =
  | { ok: true; values: Partial<DatasetFormValues> }
  | { ok: false; error: string }

export function parseDatasetMetadataFile(file: File): Promise<ParseMetadataResult> {
  const ext = file.name.split('.').pop()?.toLowerCase()

  if (ext !== 'json' && ext !== 'xml') {
    return Promise.resolve({
      ok: false,
      error: 'JSON 또는 XML 파일만 업로드할 수 있습니다.',
    })
  }

  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = () => {
      try {
        const text = reader.result as string
        const raw = ext === 'json' ? parseJson(text) : parseXml(text)
        const normalized = normalizeRawMetadata(raw)
        const parsed = uploadableMetadataSchema.safeParse(normalized)

        if (!parsed.success) {
          const message = parsed.error.issues.map((i) => i.message).join(', ')
          resolve({ ok: false, error: `메타데이터 형식이 올바르지 않습니다: ${message}` })
          return
        }

        resolve({
          ok: true,
          values: {
            ...metadataToFormValues(parsed.data),
            additionalMetadata: extractAdditionalMetadata(normalized),
          },
        })
      } catch (e) {
        resolve({
          ok: false,
          error: e instanceof Error ? e.message : '메타데이터 파일을 읽을 수 없습니다.',
        })
      }
    }

    reader.onerror = () => resolve({ ok: false, error: '파일을 읽는 중 오류가 발생했습니다.' })
    reader.readAsText(file)
  })
}

function metadataToFormValues(metadata: UploadableMetadata): Partial<DatasetFormValues> {
  const subject = resolveSubject(metadata.subjects[0])

  return {
    title: metadata.title,
    description: metadata.description,
    source_type: metadata.source_type,
    landing_page: metadata.landing_page,
    access_url: metadata.access_url,
    subject,
    language: metadata.language,
    spatial: metadata.spatial,
    temporal_start: metadata.temporal_start,
    temporal_end: metadata.temporal_end,
    temporal_resolution: metadata.temporal_resolution,
    accrual_periodicity: metadata.accrual_periodicity,
    keywords: metadata.keywords.join(', '),
    license: metadata.license,
    rights: metadata.rights,
    dataset_origin: metadata.dataset_origin,
    version: metadata.version,
    dataType: SOURCE_TYPE_TO_DATA_TYPE[metadata.source_type] ?? 'structured',
  }
}

function resolveSubject(value: string): string {
  if ((CATEGORIES as readonly string[]).includes(value)) return value
  return CATEGORIES[0]
}

function parseJson(text: string): Record<string, unknown> {
  const data = JSON.parse(text) as Record<string, unknown>
  return normalizeRawMetadata(data)
}

function parseXml(text: string): Record<string, unknown> {
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  const parseError = doc.querySelector('parsererror')
  if (parseError) {
    throw new Error('XML 파싱 오류가 발생했습니다.')
  }

  const root = doc.documentElement
  const data: Record<string, unknown> = {}

  for (const child of Array.from(root.children)) {
    const tag = child.tagName
    if (tag === 'subjects' || tag === 'keywords') {
      data[tag] = Array.from(child.children).map((el) => el.textContent?.trim() ?? '').filter(Boolean)
    } else {
      data[tag] = child.textContent?.trim() ?? ''
    }
  }

  return normalizeRawMetadata(data)
}

/** JSON/XML 공통: subjects·keywords가 문자열이면 배열로 변환 */
function normalizeRawMetadata(data: Record<string, unknown>): Record<string, unknown> {
  return {
    ...data,
    subjects: toStringArray(data.subjects),
    keywords: toStringArray(data.keywords),
  }
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean)
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}
