import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { CollectionFormField } from '@/components/dataset/CollectionFormField'
import { SecretInput } from '@/components/dataset/SecretInput'
import {
  parseYoutubeTargets,
  youtubeCollectionSchema,
  type YoutubeCollectionValues,
} from '@/schemas/collectionForm'

export function DatasetCreateYoutubePage() {
  const navigate = useNavigate()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<YoutubeCollectionValues>({
    resolver: zodResolver(youtubeCollectionSchema),
    defaultValues: { targetsText: '', apiKey: '' },
  })

  const targetsText = useWatch({ control, name: 'targetsText' }) ?? ''
  const targetCount = parseYoutubeTargets(targetsText).length

  function onSubmit(values: YoutubeCollectionValues) {
    const payload = {
      source: 'youtube' as const,
      targets: parseYoutubeTargets(values.targetsText),
      apiKey: values.apiKey,
    }
    console.info('[collection request]', payload)
    toast.success('수집 요청이 접수되었습니다')
    navigate('/datasets')
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-xl font-bold mb-1">YouTube 수집 설정</h1>
      <p className="text-sm text-muted-foreground mb-6">
        영상·채널 URL 또는 채널명과 YouTube Data API Key를 입력하세요
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground">수집 대상</h3>
          <CollectionFormField
            label="영상 URL / 채널 URL / 채널명"
            error={errors.targetsText?.message}
            hint="한 줄에 하나씩 입력하세요. 영상 URL, 채널 URL, 채널명을 섞어 입력할 수 있습니다. YouTube Shorts는 수집 대상에서 제외됩니다."
          >
            <textarea
              {...register('targetsText')}
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder={`https://www.youtube.com/watch?v=...\nhttps://www.youtube.com/@channel\n채널명예시`}
            />
          </CollectionFormField>
          <p className="text-xs text-muted-foreground">입력 수 {targetCount}개</p>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground">API 인증</h3>
          <CollectionFormField
            label="YouTube Data API Key"
            error={errors.apiKey?.message}
            hint="YouTube Data API v3 키입니다. 수집 서버에서만 사용됩니다."
          >
            <SecretInput {...register('apiKey')} placeholder="API Key" />
          </CollectionFormField>
        </section>

        <p className="text-sm text-muted-foreground">
          Shorts URL은 제출할 수 없습니다. 이 화면에서는 데이터셋 메타데이터를 입력하지 않으며, 수집
          완료 후 데이터셋으로 정리됩니다.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/datasets/new/unstructured')}>
            취소
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '요청 중...' : '수집 요청'}
          </Button>
        </div>
      </form>
    </div>
  )
}
