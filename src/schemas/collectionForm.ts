import { z } from 'zod'

function isYoutubeUrl(value: string): boolean {
  try {
    const url = new URL(value.startsWith('http') ? value : `https://${value}`)
    const host = url.hostname.replace(/^www\./, '')
    return host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com'
  } catch {
    return false
  }
}

function isShortsUrl(value: string): boolean {
  return /youtube\.com\/shorts\//i.test(value) || /youtu\.be\/shorts\//i.test(value)
}

const youtubeTargetEntrySchema = z.object({
  value: z.string(),
})

export const youtubeCollectionSchema = z.object({
  targets: z
    .array(youtubeTargetEntrySchema)
    .superRefine((entries, ctx) => {
      const lines = entries.map((entry) => entry.value.trim()).filter(Boolean)

      if (lines.length === 0) {
        ctx.addIssue({ code: 'custom', message: '수집 대상을 1개 이상 입력하세요' })
        return
      }

      entries.forEach((entry, index) => {
        const line = entry.value.trim()
        if (!line) return

        if (isShortsUrl(line)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Shorts는 수집 대상에서 제외됩니다',
            path: [index, 'value'],
          })
          return
        }

        const looksLikeUrl = /^https?:\/\//i.test(line) || line.includes('.')
        if (looksLikeUrl && !isYoutubeUrl(line)) {
          ctx.addIssue({
            code: 'custom',
            message: '유효한 YouTube URL 또는 채널명을 입력하세요',
            path: [index, 'value'],
          })
        }
      })
    }),
  title: z.string().trim().min(1, '제목을 입력해주세요'),
  description: z.string(),
  apiKey: z.string().trim().min(1, 'YouTube Data API Key를 입력하세요'),
})

export type YoutubeCollectionValues = z.infer<typeof youtubeCollectionSchema>

export function parseYoutubeTargets(targets: YoutubeCollectionValues['targets']): string[] {
  return targets.map((entry) => entry.value.trim()).filter(Boolean)
}

export const naverNewsCollectionSchema = z.object({
  query: z.string().trim().min(1, '검색어를 입력하세요'),
  title: z.string().trim().min(1, '제목을 입력해주세요'),
  description: z.string(),
  clientId: z.string().trim().min(1, 'Client ID를 입력하세요'),
  clientSecret: z.string().trim().min(1, 'Client Secret을 입력하세요'),
})

export type NaverNewsCollectionValues = z.infer<typeof naverNewsCollectionSchema>

export const CRON_SAMPLES = [
  { label: '매일 자정', value: '0 0 * * *' },
  { label: '매시간', value: '0 * * * *' },
  { label: '6시간마다', value: '0 */6 * * *' },
  { label: '평일 오전 9시', value: '0 9 * * 1-5' },
  { label: '매주 월요일 자정', value: '0 0 * * 1' },
  { label: '매월 1일 자정', value: '0 0 1 * *' },
] as const

export const collectionScheduleSchema = z
  .object({
    cron: z
      .string()
      .trim()
      .min(1, '수집 주기(cron)를 입력하세요')
      .refine((value) => value.split(/\s+/).length === 5, {
        message: 'cron 표현식은 분 시 일 월 요일 5개 필드여야 합니다',
      }),
    startAt: z.string().min(1, '수집 시작 시점을 입력하세요'),
    endAt: z.string().min(1, '수집 종료 시점을 입력하세요'),
  })
  .superRefine((value, ctx) => {
    const start = new Date(value.startAt)
    const end = new Date(value.endAt)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      ctx.addIssue({ code: 'custom', message: '유효한 날짜·시간을 입력하세요', path: ['endAt'] })
      return
    }
    if (end <= start) {
      ctx.addIssue({
        code: 'custom',
        message: '종료 시점은 시작 시점보다 이후여야 합니다',
        path: ['endAt'],
      })
    }
  })

export type CollectionScheduleValues = z.infer<typeof collectionScheduleSchema>

/** datetime-local 입력용 로컬 시각 문자열 */
export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** 종료 시점 기준 N주/월/년 전 */
export function subtractScheduleDuration(
  from: Date,
  duration: 'week' | 'month' | 'year'
): Date {
  const prev = new Date(from)
  if (duration === 'week') prev.setDate(prev.getDate() - 7)
  else if (duration === 'month') prev.setMonth(prev.getMonth() - 1)
  else prev.setFullYear(prev.getFullYear() - 1)
  return prev
}
