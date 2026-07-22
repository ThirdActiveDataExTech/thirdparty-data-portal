import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CollectionFormField } from '@/components/dataset/CollectionFormField'
import {
  CRON_SAMPLES,
  collectionScheduleSchema,
  subtractScheduleDuration,
  toDatetimeLocalValue,
  type CollectionScheduleValues,
} from '@/schemas/collectionForm'

const DURATION_SHORTCUTS = [
  { label: '1주일 전', duration: 'week' as const },
  { label: '1개월 전', duration: 'month' as const },
  { label: '1년 전', duration: 'year' as const },
]

type CollectionScheduleModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (values: CollectionScheduleValues) => void
  isSubmitting?: boolean
}

export function CollectionScheduleModal({
  open,
  onOpenChange,
  onConfirm,
  isSubmitting = false,
}: CollectionScheduleModalProps) {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CollectionScheduleValues>({
    resolver: zodResolver(collectionScheduleSchema),
    defaultValues: {
      cron: '',
      startAt: '',
      endAt: '',
    },
  })

  useEffect(() => {
    if (!open) return
    const now = new Date()
    reset({
      cron: '0 0 * * *',
      startAt: toDatetimeLocalValue(subtractScheduleDuration(now, 'month')),
      endAt: toDatetimeLocalValue(now),
    })
  }, [open, reset])

  function applyCronSample(value: string) {
    setValue('cron', value, { shouldValidate: true, shouldDirty: true })
  }

  function setEndToNow() {
    setValue('endAt', toDatetimeLocalValue(new Date()), {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  function applyDuration(duration: 'week' | 'month' | 'year') {
    const endRaw = getValues('endAt')
    const end = endRaw ? new Date(endRaw) : new Date()
    const safeEnd = Number.isNaN(end.getTime()) ? new Date() : end
    if (!endRaw || Number.isNaN(end.getTime())) {
      setValue('endAt', toDatetimeLocalValue(safeEnd), { shouldValidate: true })
    }
    setValue('startAt', toDatetimeLocalValue(subtractScheduleDuration(safeEnd, duration)), {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>수집 일정 설정</DialogTitle>
          <DialogDescription>
            수집 주기(cron)와 시작·종료 시점을 입력한 뒤 요청을 확정하세요.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onConfirm)} className="min-w-0 space-y-5">
          <CollectionFormField
            label="수집 주기 (cron)"
            error={errors.cron?.message}
            hint="분 시 일 월 요일 형식입니다. 샘플을 누르면 입력란에 채워집니다."
          >
            <Input {...register('cron')} placeholder="0 0 * * *" autoComplete="off" />
          </CollectionFormField>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CRON_SAMPLES.map((sample) => (
              <Button
                key={sample.value}
                type="button"
                variant="outline"
                size="sm"
                className="h-auto min-w-0 flex-col items-start gap-0.5 whitespace-normal px-3 py-2 text-left text-xs"
                onClick={() => applyCronSample(sample.value)}
              >
                <span>{sample.label}</span>
                <span className="font-mono text-muted-foreground">{sample.value}</span>
              </Button>
            ))}
          </div>

          <div className="space-y-4">
            <CollectionFormField label="수집 시작" error={errors.startAt?.message}>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Input {...register('startAt')} type="datetime-local" className="min-w-0 flex-1" />
                <div className="flex flex-wrap gap-2">
                  {DURATION_SHORTCUTS.map(({ label, duration }) => (
                    <Button
                      key={duration}
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-10"
                      onClick={() => applyDuration(duration)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </CollectionFormField>

            <CollectionFormField label="수집 종료" error={errors.endAt?.message}>
              <div className="flex min-w-0 items-center gap-2">
                <Input {...register('endAt')} type="datetime-local" className="min-w-0 flex-1" />
                <Button type="button" variant="secondary" className="shrink-0" onClick={setEndToNow}>
                  현재
                </Button>
              </div>
            </CollectionFormField>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              취소
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '요청 중...' : '수집 요청 확정'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
