import { useParams, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { DatasetDetailContent } from '@/components/dataset/DatasetDetailContent'
import { PlannedButton } from '@/components/common/NotReady'
import { useDataset } from '@/hooks/useDatasets'

// 관리 화면 — 조회 화면과 같은 내용에 운영 작업을 더한다.
export function DatasetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: dataset, isLoading } = useDataset(id)

  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">불러오는 중...</div>
  if (!dataset) return <div className="container py-16 text-center text-muted-foreground">데이터셋을 찾을 수 없습니다.</div>

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/catalog/${encodeURIComponent(dataset.dataset_id)}`}>포털에서 보기</Link>
        </Button>
        <PlannedButton feature="manage.runNow">지금 수집</PlannedButton>
        <PlannedButton feature="manage.visibility">공개 범위</PlannedButton>
        <PlannedButton feature="manage.edit">수정</PlannedButton>
        <PlannedButton feature="manage.delete">삭제</PlannedButton>
      </div>
      <DatasetDetailContent dataset={dataset} mode="manage" />
    </div>
  )
}
