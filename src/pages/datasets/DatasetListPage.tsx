import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useDatasetList, useDeleteDataset } from '@/hooks/useDatasets'

export function DatasetListPage() {
  const user = useCurrentUser()
  const [keyword, setKeyword] = useState('')
  const { data, isLoading } = useDatasetList({ publisher: user.name, keyword: keyword || undefined })
  const deleteMutation = useDeleteDataset()

  return (
    <div className="container py-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">나의 데이터셋</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {user.name} 기관이 등록한 데이터셋을 관리합니다
          </p>
        </div>
        <Button asChild>
          <Link to="/datasets/new">
            <Plus className="h-4 w-4 mr-1.5" />
            데이터셋 추가
          </Link>
        </Button>
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder="데이터셋명 검색"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="max-w-xs"
        />
      </div>

      <div className="rounded-md border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>
              <th className="px-4 py-2.5 font-medium">제목</th>
              <th className="px-4 py-2.5 font-medium">주제</th>
              <th className="px-4 py-2.5 font-medium">등록일</th>
              <th className="px-4 py-2.5 font-medium">수정일</th>
              <th className="px-4 py-2.5 font-medium">공개여부</th>
              <th className="px-4 py-2.5 font-medium text-right">작업</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  불러오는 중...
                </td>
              </tr>
            )}
            {!isLoading && data?.items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  등록된 데이터셋이 없습니다.{' '}
                  <Link to="/datasets/new" className="text-primary font-medium">
                    지금 등록하기
                  </Link>
                </td>
              </tr>
            )}
            {data?.items.map((d) => (
              <tr key={d.dataset_id} className="border-t">
                <td className="px-4 py-3">
                  <Link to={`/datasets/${d.dataset_id}`} className="font-medium hover:text-primary">
                    {d.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{d.subjects.join(', ')}</td>
                <td className="px-4 py-3 text-muted-foreground">{d.created_at.slice(0, 10)}</td>
                <td className="px-4 py-3 text-muted-foreground">{d.updated_at.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <Badge variant={d.isPublic ? 'success' : 'outline'}>
                    {d.isPublic ? '공개' : '비공개'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link to={`/datasets/${d.dataset_id}/edit`} className="text-primary text-xs font-medium">
                    수정
                  </Link>
                  <button
                    onClick={() => {
                      if (confirm(`'${d.title}'을(를) 삭제하시겠습니까?`)) {
                        deleteMutation.mutate(d.dataset_id)
                      }
                    }}
                    className="text-destructive text-xs font-medium"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
