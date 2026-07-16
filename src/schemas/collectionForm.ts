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

export const youtubeCollectionSchema = z.object({
  targetsText: z
    .string()
    .trim()
    .min(1, '수집 대상을 한 줄 이상 입력하세요')
    .superRefine((value, ctx) => {
      const lines = value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)

      if (lines.length === 0) {
        ctx.addIssue({ code: 'custom', message: '수집 대상을 한 줄 이상 입력하세요' })
        return
      }

      for (const line of lines) {
        if (isShortsUrl(line)) {
          ctx.addIssue({
            code: 'custom',
            message: `Shorts는 수집 대상에서 제외됩니다: ${line}`,
          })
          return
        }

        const looksLikeUrl = /^https?:\/\//i.test(line) || line.includes('.')
        if (looksLikeUrl && !isYoutubeUrl(line)) {
          ctx.addIssue({
            code: 'custom',
            message: `유효한 YouTube URL 또는 채널명을 입력하세요: ${line}`,
          })
          return
        }
      }
    }),
  apiKey: z.string().trim().min(1, 'YouTube Data API Key를 입력하세요'),
})

export type YoutubeCollectionValues = z.infer<typeof youtubeCollectionSchema>

export function parseYoutubeTargets(targetsText: string): string[] {
  return targetsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export const naverNewsCollectionSchema = z.object({
  query: z.string().trim().min(1, '검색어를 입력하세요'),
  clientId: z.string().trim().min(1, 'Client ID를 입력하세요'),
  clientSecret: z.string().trim().min(1, 'Client Secret을 입력하세요'),
})

export type NaverNewsCollectionValues = z.infer<typeof naverNewsCollectionSchema>
