import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useNotReady } from '@/components/common/NotReady'
import { CollectionFormField } from '@/components/dataset/CollectionFormField'
import { CollectionScheduleModal } from '@/components/dataset/CollectionScheduleModal'
import { SecretInput } from '@/components/dataset/SecretInput'
import {
  naverNewsCollectionSchema,
  type CollectionScheduleValues,
  type NaverNewsCollectionValues,
} from '@/schemas/collectionForm'

export function DatasetCreateNaverNewsPage() {
  const navigate = useNavigate()
  const notReady = useNotReady()
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [pendingValues, setPendingValues] = useState<NaverNewsCollectionValues | null>(null)
  const isSubmitting = false

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NaverNewsCollectionValues>({
    resolver: zodResolver(naverNewsCollectionSchema),
    defaultValues: { query: '', title: '', description: '', clientId: '', clientSecret: '' },
  })

  function onSubmit(values: NaverNewsCollectionValues) {
    setPendingValues(values)
    setScheduleOpen(true)
  }

  function onScheduleConfirm(_schedule: CollectionScheduleValues) {
    if (!pendingValues) return
    // ⚠️ 목업은 여기서 **API Key/Client Secret을 포함한 요청 전체를 console에 찍고**
    // "수집 요청이 접수되었습니다"를 띄웠다. 실제로는 아무 데도 가지 않았다.
    // 비밀값은 절대 로그로 남기지 않는다. 등록 API가 붙기 전까지는 미구현으로 알린다.
    setScheduleOpen(false)
    notReady('manage.registerUnstructured')
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-xl font-bold mb-1">네이버 뉴스 수집 설정</h1>
      <p className="text-sm text-muted-foreground mb-6">
        검색어와 네이버 데이터랩 API 인증 정보를 입력하세요
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground">수집 대상</h3>
          <CollectionFormField
            label="검색어"
            error={errors.query?.message}
            hint="수집에 사용할 검색어를 하나 입력하세요."
          >
            <Input {...register('query')} placeholder="검색어" />
          </CollectionFormField>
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
          <p className="text-xs text-muted-foreground">네이버 데이터랩 API 사용 키입니다.</p>
          <div className="grid grid-cols-1 gap-y-4 md:grid-cols-2 md:gap-x-6">
            <CollectionFormField label="Client ID" error={errors.clientId?.message}>
              <Input {...register('clientId')} placeholder="Client ID" autoComplete="off" />
            </CollectionFormField>
            <CollectionFormField label="Client Secret" error={errors.clientSecret?.message}>
              <SecretInput {...register('clientSecret')} placeholder="Client Secret" />
            </CollectionFormField>
          </div>
        </section>

        <p className="text-sm text-muted-foreground">
          검색어 1개 기준으로 수집합니다. 수집 요청 시 일정(주기·기간)을 이어서 설정합니다.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate('/datasets/new/unstructured')}>
            취소
          </Button>
          <Button type="submit">수집 요청</Button>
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
