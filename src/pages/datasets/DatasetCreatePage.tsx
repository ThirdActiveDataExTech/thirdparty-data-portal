import { DatasetForm, type DatasetFormValues } from '@/components/dataset/DatasetForm'
import { useNotReady } from '@/components/common/NotReady'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { additionalMetadataToRecord } from '@/schemas/datasetMetadata'
const SOURCE_TYPE_BY_DATA_TYPE: Record<DatasetFormValues['dataType'], string> = {
  structured: 'structured',
  video: 'video',
  news: 'news',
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
  const user = useCurrentUser()
  const notReady = useNotReady()

  // 정형 등록은 와이즈넛 저장 구조 합의(A3) 뒤에 붙는다. 그 전까지는 미구현으로 알린다 —
  // 목업은 메모리에만 써서 새로고침하면 사라졌다.
  function handleSubmit(values: DatasetFormValues) {
    void formToDataset(values, user.name)
    notReady('manage.registerStructured')
  }

  return (
    <div className="container py-8 max-w-3xl">
      <h1 className="text-xl font-bold mb-1">정형 데이터셋 등록</h1>
      <p className="text-sm text-muted-foreground mb-6">
        메타데이터 파일(JSON·XML)을 올리면 21개 항목을 자동으로 채웁니다. 저장은 아직 연결되지 않았습니다.
      </p>
      <DatasetForm publisher={user.name} onSubmit={handleSubmit} isSubmitting={false} />
    </div>
  )
}
