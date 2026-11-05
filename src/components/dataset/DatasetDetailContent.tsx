import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Download, Network, Code2, Heart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import type { Dataset } from '@/types/dataset'
import { jsonldUrl } from '@/services/datasetService'
import { rememberDataset } from '@/hooks/useRecentlyViewed'
import { PackageButton } from '@/components/dataset/DatasetActions'
import { useFavorites } from '@/hooks/useFavorites'
import { MetadataTab } from '@/components/dataset/detail/MetadataTab'
import { PreviewTab } from '@/components/dataset/detail/PreviewTab'
import { RelationsTab } from '@/components/dataset/detail/RelationsTab'
import { FeaturesTab } from '@/components/dataset/detail/FeaturesTab'
import { CollectionTab } from '@/components/dataset/detail/CollectionTab'

interface DatasetDetailContentProps {
  dataset: Dataset
  mode: 'view' | 'manage'
}

export function DatasetDetailContent({ dataset, mode }: DatasetDetailContentProps) {
  useEffect(() => {
    rememberDataset({ dataset_id: dataset.dataset_id, title: dataset.title, dataType: dataset.dataType })
  }, [dataset.dataset_id, dataset.title, dataset.dataType])

  const rels = dataset.relations?.length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{DATA_TYPE_LABEL[dataset.dataType]}</Badge>
            {dataset.category.map((c) => (
              <Badge key={c} variant="outline">
                {c}
              </Badge>
            ))}
          </div>
          <h1 className="mt-2 text-2xl font-bold">{dataset.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{dataset.description}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {dataset.publisher} · {dataset.source} · 아이템 {dataset.item_count?.toLocaleString() ?? '—'}건 · 갱신{' '}
            {dataset.updated_at.slice(0, 10)}
          </p>
          {dataset.keywords.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {dataset.keywords.map((k) => (
                <span key={k} className="rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">
                  #{k}
                </span>
              ))}
            </div>
          )}
        </div>

        {mode === 'view' && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href={jsonldUrl(dataset.dataset_id)} download={`${dataset.dataset_id.replace(/[:/]/g, '_')}.jsonld`}>
                <Download className="mr-1 h-3.5 w-3.5" />
                메타데이터 (JSON-LD)
              </a>
            </Button>
            <PackageButton dataset={dataset} />
            <Button variant="outline" size="sm" asChild>
              <Link to={`/catalog/${encodeURIComponent(dataset.dataset_id)}/graph`}>
                <Network className="mr-1 h-3.5 w-3.5" />
                관계 지도
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer">
                <Code2 className="mr-1 h-3.5 w-3.5" />
                API
              </a>
            </Button>
            <FavoriteButton dataset={dataset} />
          </div>
        )}
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="overview">개요</TabsTrigger>
          <TabsTrigger value="preview">데이터 미리보기</TabsTrigger>
          <TabsTrigger value="relations">연관 데이터셋 ({rels})</TabsTrigger>
          <TabsTrigger value="features">데이터 특징</TabsTrigger>
          <TabsTrigger value="collection">수집 정보</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4">
          <MetadataTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="preview" className="mt-4">
          <PreviewTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="relations" className="mt-4">
          <RelationsTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="features" className="mt-4">
          <FeaturesTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="collection" className="mt-4">
          <CollectionTab dataset={dataset} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

/** 관심 데이터 — 이 브라우저에 저장된다(계정이 없어서). 마이페이지에서 모아 본다 */
function FavoriteButton({ dataset }: { dataset: Dataset }) {
  const fav = useFavorites()
  const on = fav.has(dataset.dataset_id)
  return (
    <Button variant="ghost" size="sm" onClick={() => fav.toggle({ dataset_id: dataset.dataset_id, title: dataset.title, dataType: dataset.dataType })}>
      <Heart className={`mr-1 h-3.5 w-3.5 ${on ? 'fill-red-500 text-red-500' : ''}`} />
      {on ? '관심 해제' : '관심'}
    </Button>
  )
}
