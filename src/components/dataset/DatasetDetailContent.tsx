import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Download, Network, Code2, Heart, Link2, BarChart3, Settings, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { PlannedButton, PlannedSection } from '@/components/common/NotReady'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import type { Dataset } from '@/types/dataset'
import { jsonldUrl } from '@/services/datasetService'
import { downloadWithAuth } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'
import { rememberDataset } from '@/hooks/useRecentlyViewed'
import { HfExportButton, PackageButton } from '@/components/dataset/DatasetActions'
import { useFavorites } from '@/hooks/useFavorites'
import { useDatasetUsage, useRecordView } from '@/hooks/useUsage'
import { AlsoViewed } from '@/components/dataset/AlsoViewed'
import { itemsCsvUrl } from '@/services/datasetService'
import { MetadataTab } from '@/components/dataset/detail/MetadataTab'
import { PreviewTab } from '@/components/dataset/detail/PreviewTab'
import { RelationsTab } from '@/components/dataset/detail/RelationsTab'
import { FeaturesTab } from '@/components/dataset/detail/FeaturesTab'
import { CollectionTab } from '@/components/dataset/detail/CollectionTab'
import { VersionsTab } from '@/components/dataset/detail/VersionsTab'
import { SourceTypeIcon } from '@/components/dataset/SourceTypeIcon'
import { platformLabel } from '@/lib/labels'

interface DatasetDetailContentProps {
  dataset: Dataset
  mode: 'view' | 'manage'
}

export function DatasetDetailContent({ dataset, mode }: DatasetDetailContentProps) {
  const { isAdmin } = useAuth()
  useEffect(() => {
    rememberDataset({ dataset_id: dataset.dataset_id, title: dataset.title, dataType: dataset.dataType })
  }, [dataset.dataset_id, dataset.title, dataset.dataType])
  // 활용 기록 — 사용자 화면(view)에서 연 것만 조회로 센다. 관리자 관리 화면은 세지 않는다
  useRecordView(dataset.dataset_id, mode === 'view')

  const rels = dataset.relations?.length ?? 0

  return (
    <div className="space-y-6">
      <div className="surface relative flex flex-wrap items-start justify-between gap-5 overflow-hidden p-6 md:p-7">
        {/* 장식: 오른쪽 위의 옅은 빛번짐 */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/[0.07] blur-3xl" aria-hidden />
        <div className="relative min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <SourceTypeIcon type={dataset.dataType} />
            <Badge variant="secondary">{DATA_TYPE_LABEL[dataset.dataType]}</Badge>
            {dataset.category.map((c) => (
              <Badge key={c} variant="outline">
                {c}
              </Badge>
            ))}
          </div>
          <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight">{dataset.title}</h1>
          <p className="mt-2 max-w-4xl text-[15px] leading-relaxed text-muted-foreground line-clamp-3" title={dataset.description}>{dataset.description}</p>
          <p className="mt-3 text-[13px] text-muted-foreground">
            {/* 제공기관과 원천 플랫폼이 같으면(예: Naver · Naver) 한 번만 쓴다 */}
            {[...new Set([dataset.publisher, platformLabel(dataset.source)].filter((v) => v && v !== '—'))].join(' · ')}
            {dataset.dataType === 'external_catalog'
              ? ' · 메타데이터 연계'
              : ` · 아이템 ${dataset.item_count?.toLocaleString() ?? '—'}건`}
            {' · '}갱신 {dataset.updated_at.slice(0, 10)}
          </p>
          <UsageLine datasetId={dataset.dataset_id} />
          {dataset.keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {dataset.keywords.map((k) => (
                <span key={k} className="rounded-full bg-primary/[0.06] px-2.5 py-0.5 text-xs font-medium text-primary">
                  #{k}
                </span>
              ))}
            </div>
          )}
        </div>

        {mode === 'view' && (
          <div className="relative flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() =>
              downloadWithAuth(jsonldUrl(dataset.dataset_id), `${dataset.dataset_id.replace(/[:/]/g, '_')}.jsonld`)
                .catch((e) => toast.error(`내려받지 못했습니다: ${(e as Error).message}`))}>
              <Download className="mr-1 h-3.5 w-3.5" />
              메타데이터 (JSON-LD)
            </Button>
            <PackageButton dataset={dataset} />
            {dataset.dataType !== 'external_catalog' && (
              <Button variant="outline" size="sm" onClick={() =>
                downloadWithAuth(itemsCsvUrl(dataset.dataset_id), `${dataset.dataset_id.replace(/[:/]/g, '_')}_items.csv`)
                  .catch((e) => toast.error(`내려받지 못했습니다: ${(e as Error).message}`))}>
                <Download className="mr-1 h-3.5 w-3.5" />
                아이템 CSV
              </Button>
            )}
            <HfExportButton dataset={dataset} />
            <Button variant="outline" size="sm" asChild>
              <Link to={`/catalog/${encodeURIComponent(dataset.dataset_id)}/graph`}>
                <Network className="mr-1 h-3.5 w-3.5" />
                관계 지도
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href="/docs" target="_blank" rel="noreferrer">
                <Code2 className="mr-1 h-3.5 w-3.5" />
                API
              </a>
            </Button>
            <FavoriteButton dataset={dataset} />
            <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(window.location.href).then(
              () => toast.success('링크를 복사했습니다'), () => toast.error('복사하지 못했습니다'))}>
              <Link2 className="mr-1 h-3.5 w-3.5" />
              링크 복사
            </Button>
            <PlannedButton feature="m6.vdap" variant="ghost">
              <BarChart3 className="mr-1 h-3.5 w-3.5" />
              분석 도구로 보내기
            </PlannedButton>
            {/* 운영 작업(수집 실행·분류 확정·수정·삭제)은 관리자 페이지에서만 한다 — 관리자에게만 보인다 */}
            {isAdmin && <Button variant="ghost" size="sm" asChild>
              <Link to={`/admin/datasets/${encodeURIComponent(dataset.dataset_id)}`}>
                <Settings className="mr-1 h-3.5 w-3.5" />
                관리
              </Link>
            </Button>}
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
          <TabsTrigger value="versions">버전 이력</TabsTrigger>
          <TabsTrigger value="community">사용자 참여·품질</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4 space-y-4">
          <MetadataTab dataset={dataset} />
          {mode === 'view' && <AlsoViewed datasetId={dataset.dataset_id} />}
        </TabsContent>
        <TabsContent value="preview" className="mt-4">
          <PreviewTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="relations" className="mt-4">
          <RelationsTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="features" className="mt-4">
          <FeaturesTab dataset={dataset} manage={mode === 'manage'} />
        </TabsContent>
        <TabsContent value="collection" className="mt-4">
          <CollectionTab dataset={dataset} manage={mode === 'manage'} />
        </TabsContent>
        <TabsContent value="versions" className="mt-4">
          <VersionsTab dataset={dataset} />
        </TabsContent>
        <TabsContent value="community" className="mt-4">
          {/* 연구계획서 케이웨어 과업(④) — 사용자 기반 액티브 메타데이터·적합성 검증·공유.
              참고 포털의 태그·사용자 리뷰·추천과 같은 자리다. 계정·권한이 먼저 필요하다 */}
          <div className="grid gap-3 md:grid-cols-2">
            <PlannedSection feature="k1.userMeta" />
            <PlannedSection feature="k3.feedback" title="사용자 리뷰·추천" />
            <PlannedSection feature="k3.suitability" />
            <PlannedSection feature="k1.history" />
            <PlannedSection feature="k3.share" />
            <PlannedSection feature="k2.recommend" />
            <PlannedSection feature="k4.virtual" />
            <PlannedSection feature="m5.tamper" />
            <PlannedSection feature="detail.extract" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/** 최근 30일 활용 수. 기록 기능이 준비되지 않았거나 0건이면 아무것도 그리지 않는다 */
function UsageLine({ datasetId }: { datasetId: string }) {
  const { data } = useDatasetUsage(datasetId, 30)
  if (!data?.available) return null
  const views = data.recent.view ?? 0
  const downloads = data.recent.download ?? 0
  if (views + downloads === 0) return null
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted-foreground" title="같은 사람이 30분 안에 다시 본 것은 한 번으로 셉니다">
      <Eye className="h-3.5 w-3.5" aria-hidden />
      최근 {data.days}일 조회 <span className="font-num font-medium text-foreground/80">{views.toLocaleString()}</span>
      <span aria-hidden>·</span>
      내려받기 <span className="font-num font-medium text-foreground/80">{downloads.toLocaleString()}</span>
    </p>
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
