import { useParams, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { DatasetDetailContent } from '@/components/dataset/DatasetDetailContent'
import { useDataset, useDeleteDataset } from '@/hooks/useDatasets'

export function DatasetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: dataset, isLoading } = useDataset(id)
  const deleteMutation = useDeleteDataset()

  if (isLoading) {
    return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  }
  if (!dataset) {
    return <div className="container py-16 text-center text-muted-foreground">데이터셋을 찾을 수 없습니다.</div>
  }

  return (
    <div className="container py-8 max-w-4xl space-y-6">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/datasets/${dataset.dataset_id}/edit`}>수정</Link>
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            if (confirm('삭제하시겠습니까?')) deleteMutation.mutate(dataset.dataset_id)
          }}
        >
          삭제
        </Button>
      </div>
      <DatasetDetailContent dataset={dataset} mode="manage" />
    </div>
  )
}
