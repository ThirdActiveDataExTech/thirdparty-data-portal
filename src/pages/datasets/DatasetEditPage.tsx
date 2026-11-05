import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { DatasetForm, type DatasetFormValues } from '@/components/dataset/DatasetForm'
import { useDataset, useUpdateDataset } from '@/hooks/useDatasets'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { additionalMetadataToRecord, recordToAdditionalMetadata } from '@/schemas/datasetMetadata'

export function DatasetEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const { data: dataset, isLoading } = useDataset(id)
  const updateMutation = useUpdateDataset()

  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (!dataset) return <div className="container py-16 text-center text-muted-foreground">데이터셋을 찾을 수 없습니다.</div>

  function handleSubmit(values: DatasetFormValues) {
    updateMutation.mutate(
      {
        id: id as string,
        patch: {
          title: values.title,
          description: values.description,
          source_type: values.source_type,
          landing_page: values.landing_page,
          access_url: values.access_url,
          subjects: values.subject ? [values.subject] : [],
          language: values.language,
          spatial: values.spatial,
          temporal_start: values.temporal_start,
          temporal_end: values.temporal_end,
          temporal_resolution: values.temporal_resolution,
          accrual_periodicity: values.accrual_periodicity,
          keywords: values.keywords.split(',').map((k) => k.trim()).filter(Boolean),
          license: values.license,
          rights: values.rights,
          dataset_origin: values.dataset_origin,
          version: values.version,
          dataType: values.dataType,
          isPublic: values.isPublic,
          customMetadata: additionalMetadataToRecord(values.additionalMetadata),
        },
      },
      {
        onSuccess: () => {
          toast.success('데이터셋이 수정되었습니다')
          navigate(`/datasets/${id}`)
        },
      }
    )
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-xl font-bold mb-6">데이터셋 수정</h1>
      <DatasetForm
        publisher={user.name}
        defaultValues={{
          title: dataset.title,
          description: dataset.description,
          source_type: dataset.source_type,
          landing_page: dataset.landing_page,
          access_url: dataset.access_url,
          subject: dataset.subjects[0] ?? '',
          language: dataset.language,
          spatial: dataset.spatial,
          temporal_start: dataset.temporal_start,
          temporal_end: dataset.temporal_end,
          temporal_resolution: dataset.temporal_resolution,
          accrual_periodicity: dataset.accrual_periodicity,
          keywords: dataset.keywords.join(', '),
          license: dataset.license,
          rights: dataset.rights,
          dataset_origin: dataset.dataset_origin,
          version: dataset.version,
          // 등록 폼이 고를 수 있는 유형(정형·영상·뉴스·블로그) 밖이면 정형으로 둔다
          dataType: (['structured', 'video', 'news', 'blog'] as const).find((t) => t === dataset.dataType) ?? 'structured',
          isPublic: dataset.isPublic,
          additionalMetadata: recordToAdditionalMetadata(dataset.customMetadata),
        }}
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
      />
    </div>
  )
}
