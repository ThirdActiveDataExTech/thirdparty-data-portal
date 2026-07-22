import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CollectionFormField } from '@/components/dataset/CollectionFormField'
import { CollectionScheduleModal } from '@/components/dataset/CollectionScheduleModal'
import { SecretInput } from '@/components/dataset/SecretInput'
import {
  parseYoutubeTargets,
  youtubeCollectionSchema,
  type CollectionScheduleValues,
  type YoutubeCollectionValues,
} from '@/schemas/collectionForm'

/** Mock: YouTube Data API Key / 수집 대상 검증 (실제 API 연동 전) */
async function mockValidateYoutubeAccess(
  _apiKey: string,
  targets: string[],
): Promise<{ ok: true } | { ok: false; message: string }> {
  await new Promise((resolve) => setTimeout(resolve, 700))

  if (targets.length === 0) {
    return { ok: false, message: '수집 대상을 1개 이상 입력하세요' }
  }
  return { ok: true }
}

export function DatasetCreateYoutubePage() {
  const navigate = useNavigate()
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [pendingValues, setPendingValues] = useState<YoutubeCollectionValues | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isValidated, setIsValidated] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<YoutubeCollectionValues>({
    resolver: zodResolver(youtubeCollectionSchema),
    defaultValues: {
      targets: [{ value: '' }],
      title: '',
      description: '',
      apiKey: '',
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'targets',
  })

  const targets = useWatch({ control, name: 'targets' }) ?? []
  const apiKey = useWatch({ control, name: 'apiKey' }) ?? ''
  const parsedTargets = parseYoutubeTargets(targets)
  const targetCount = parsedTargets.length
  const targetsRootError = errors.targets?.root?.message ?? errors.targets?.message
  const validationKey = `${parsedTargets.join('\n')}::${apiKey.trim()}`

  useEffect(() => {
    setIsValidated(false)
  }, [validationKey])

  async function onValidate() {
    const fieldsOk = await trigger(['targets', 'apiKey'])
    if (!fieldsOk) {
      toast.error('수집 대상과 API Key를 확인하세요')
      return
    }

    const keyAtStart = `${parseYoutubeTargets(getValues('targets')).join('\n')}::${getValues('apiKey').trim()}`

    setIsValidating(true)
    const result = await mockValidateYoutubeAccess(
      getValues('apiKey'),
      parseYoutubeTargets(getValues('targets')),
    )
    setIsValidating(false)

    if (!result.ok) {
      setIsValidated(false)
      toast.error(result.message)
      return
    }

    const keyNow = `${parseYoutubeTargets(getValues('targets')).join('\n')}::${getValues('apiKey').trim()}`
    if (keyAtStart !== keyNow) {
      setIsValidated(false)
      toast.error('입력이 변경되었습니다. 다시 검증하세요')
      return
    }

    setIsValidated(true)
    toast.success('수집 대상과 API Key 검증이 완료되었습니다')
  }

  function onSubmit(values: YoutubeCollectionValues) {
    if (!isValidated) {
      toast.error('먼저 수집 대상과 API Key를 검증하세요')
      return
    }
    setPendingValues(values)
    setScheduleOpen(true)
  }

  function onScheduleConfirm(schedule: CollectionScheduleValues) {
    if (!pendingValues) return
    setIsSubmitting(true)
    const payload = {
      source: 'youtube' as const,
      targets: parseYoutubeTargets(pendingValues.targets),
      title: pendingValues.title,
      description: pendingValues.description,
      apiKey: pendingValues.apiKey,
      cron: schedule.cron,
      startAt: schedule.startAt,
      endAt: schedule.endAt,
    }
    console.info('[collection request]', payload)
    toast.success('수집 요청이 접수되었습니다')
    setScheduleOpen(false)
    setIsSubmitting(false)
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
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-muted-foreground">수집 대상</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ value: '' })}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              대상 추가
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            영상 URL, 채널 URL, 채널명을 하나씩 추가하세요. YouTube Shorts는 수집 대상에서 제외됩니다.
          </p>

          <div className="space-y-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-start">
                <div className="flex-1 space-y-1">
                  <Input
                    {...register(`targets.${index}.value`)}
                    placeholder="https://www.youtube.com/watch?v=... 또는 채널명"
                    aria-invalid={!!errors.targets?.[index]?.value}
                  />
                  {errors.targets?.[index]?.value?.message && (
                    <p className="text-xs text-destructive">
                      {errors.targets[index].value.message}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                  aria-label="대상 삭제"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {targetsRootError && (
            <p className="text-xs text-destructive">{targetsRootError}</p>
          )}
          <p className="text-xs text-muted-foreground">입력 수 {targetCount}개</p>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground">데이터셋 정보</h3>
          <CollectionFormField label="제목 (title)" error={errors.title?.message}>
            <Input {...register('title')} placeholder="데이터셋 제목" />
          </CollectionFormField>
          <CollectionFormField
            label="설명 (description)"
            error={errors.description?.message}
            hint="데이터셋에 대한 간단한 설명을 입력하세요."
          >
            <textarea
              {...register('description')}
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="데이터셋 설명 (선택)"
            />
          </CollectionFormField>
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
          Shorts URL은 제출할 수 없습니다. 수집 대상과 API Key를 검증한 뒤 수집을 요청할 수 있으며, 일정(주기·기간)을
          이어서 설정합니다.
        </p>

        <div className="flex items-center gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/datasets/new/unstructured')}>
            취소
          </Button>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant={isValidated ? 'secondary' : 'default'}
              onClick={onValidate}
              disabled={isValidating}
            >
              {isValidating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  검증 중...
                </>
              ) : isValidated ? (
                '검증 완료'
              ) : (
                '검증'
              )}
            </Button>
            <Button
              type="submit"
              variant={isValidated ? 'default' : 'secondary'}
              disabled={!isValidated || isValidating}
            >
              수집 요청
            </Button>
          </div>
        </div>
      </form>

      <CollectionScheduleModal
        open={scheduleOpen}
        onOpenChange={setScheduleOpen}
        onConfirm={onScheduleConfirm}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}
