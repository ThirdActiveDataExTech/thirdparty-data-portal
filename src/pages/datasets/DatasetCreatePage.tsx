import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { DatasetForm, type DatasetFormValues } from '@/components/dataset/DatasetForm'
import { useCreateDataset } from '@/hooks/useDatasets'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { additionalMetadataToRecord } from '@/schemas/datasetMetadata'
import type { DataType } from '@/types/dataset'

const SOURCE_TYPE_BY_DATA_TYPE: Record<DataType, string> = {
  structured: 'structured-data',
  news: 'news',
  youtube: 'video',
  blog: 'blog',
}

function formToDataset(values: DatasetFormValues, publisher: string) {
  return {
    title: values.title,
    description: values.description,
    publisher,
    source_type: values.source_type || SOURCE_TYPE_BY_DATA_TYPE[values.dataType],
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
    files: [],
  }
}

export function DatasetCreatePage() {
  const navigate = useNavigate()
  const user = useCurrentUser()
  const createMutation = useCreateDataset()

  function handleSubmit(values: DatasetFormValues) {
    createMutation.mutate(formToDataset(values, user.name), {
      onSuccess: (dataset) => {
        toast.success('데이터셋이 등록되었습니다')
        navigate(`/datasets/${dataset.dataset_id}`)
      },
    })
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-xl font-bold mb-1">정형 데이터셋 추가</h1>
      <p className="text-sm text-muted-foreground mb-6">
        메타데이터 21개 필드로 등록합니다. <span className="text-destructive">*</span> 표시는 DB NOT NULL
        항목입니다.
      </p>
      <DatasetForm publisher={user.name} onSubmit={handleSubmit} isSubmitting={createMutation.isPending} />
    </div>
  )
}
