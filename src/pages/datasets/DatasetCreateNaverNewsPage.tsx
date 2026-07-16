import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CollectionFormField } from '@/components/dataset/CollectionFormField'
import { SecretInput } from '@/components/dataset/SecretInput'
import {
  naverNewsCollectionSchema,
  type NaverNewsCollectionValues,
} from '@/schemas/collectionForm'

export function DatasetCreateNaverNewsPage() {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NaverNewsCollectionValues>({
    resolver: zodResolver(naverNewsCollectionSchema),
    defaultValues: { query: '', clientId: '', clientSecret: '' },
  })

  function onSubmit(values: NaverNewsCollectionValues) {
    const payload = {
      source: 'naver-news' as const,
      query: values.query,
      clientId: values.clientId,
      clientSecret: values.clientSecret,
    }
    console.info('[collection request]', payload)
    toast.success('수집 요청이 접수되었습니다')
    navigate('/datasets')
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
          검색어 1개 기준으로 수집합니다. 이 화면에서는 데이터셋 메타데이터를 입력하지 않으며, 수집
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
