import { useParams } from 'react-router-dom'
import { DatasetDetailContent } from '@/components/dataset/DatasetDetailContent'
import { useDataset } from '@/hooks/useDatasets'

export function DatasetViewPage() {
  const { id } = useParams<{ id: string }>()
  const { data: dataset, isLoading, error } = useDataset(id)

  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (error) return <div className="container py-16 text-center text-destructive">불러오지 못했습니다: {(error as Error).message}</div>
  if (!dataset) return <div className="container py-16 text-center text-muted-foreground">데이터셋을 찾을 수 없습니다.</div>

  return (
    <div className="container max-w-6xl py-8">
      <DatasetDetailContent dataset={dataset} mode="view" />
    </div>
  )
}
