import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { MainPage } from '@/pages/home/MainPage'
import { SearchPage } from '@/pages/search/SearchPage'
import { CategoryMapPage } from '@/pages/search/CategoryMapPage'
import { DatasetListPage } from '@/pages/datasets/DatasetListPage'
import { DatasetCreateTypePage } from '@/pages/datasets/DatasetCreateTypePage'
import { DatasetCreatePage } from '@/pages/datasets/DatasetCreatePage'
import { DatasetCreateUnstructuredPage } from '@/pages/datasets/DatasetCreateUnstructuredPage'
import { DatasetRegisterPage } from '@/pages/datasets/DatasetRegisterPage'
import { DatasetDetailPage } from '@/pages/datasets/DatasetDetailPage'
import { DatasetEditPage } from '@/pages/datasets/DatasetEditPage'
import { DatasetViewPage } from '@/pages/catalog/DatasetViewPage'
import { RelationGraphPage } from '@/pages/graph/RelationGraphPage'
import { BundlePage } from '@/pages/bundle/BundlePage'
import { DatasetStatusPage } from '@/pages/status/DatasetStatusPage'
import { CollectionPage } from '@/pages/admin/CollectionPage'
import { ReviewPage } from '@/pages/admin/ReviewPage'
import { LabelingPage } from '@/pages/admin/LabelingPage'
import { PipelinesPage } from '@/pages/admin/PipelinesPage'
import { IntegrationsPage } from '@/pages/admin/IntegrationsPage'
import { QualityPage } from '@/pages/admin/QualityPage'
import { RoadmapPage } from '@/pages/roadmap/RoadmapPage'
import { MyCatalogPage } from '@/pages/my/MyCatalogPage'
import { PlannedPage } from '@/pages/support/PlannedPage'
import { ComingSoonPage } from '@/pages/placeholder/ComingSoonPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <MainPage /> },
      // 데이터 검색
      { path: 'search', element: <SearchPage /> },
      { path: 'search/category', element: <CategoryMapPage /> },
      { path: 'search/synonym', element: <PlannedPage title="카탈로그 동의어" desc="대표어와 동의어를 관리해 검색이 표기 차이를 넘게 합니다" features={['search.synonym']} /> },
      { path: 'search/standard', element: <PlannedPage title="카탈로그 표준" desc="표준 용어·도메인 사전" features={['catalog.standard']} /> },
      { path: 'catalog/:id', element: <DatasetViewPage /> },
      { path: 'catalog/:id/graph', element: <RelationGraphPage /> },
      { path: 'bundle', element: <BundlePage /> },
      // 데이터셋 관리
      { path: 'datasets', element: <DatasetListPage /> },
      { path: 'datasets/new', element: <DatasetCreateTypePage /> },
      { path: 'datasets/new/structured', element: <DatasetCreatePage /> },
      { path: 'datasets/new/unstructured', element: <DatasetCreateUnstructuredPage /> },
      { path: 'datasets/new/unstructured/:source', element: <DatasetRegisterPage /> },
      { path: 'datasets/:id', element: <DatasetDetailPage /> },
      { path: 'datasets/:id/edit', element: <DatasetEditPage /> },
      { path: 'status', element: <DatasetStatusPage /> },
      // 운영 관리
      { path: 'admin/collection', element: <CollectionPage /> },
      { path: 'admin/review', element: <ReviewPage /> },
      { path: 'admin/labeling', element: <LabelingPage /> },
      { path: 'admin/pipelines', element: <PipelinesPage /> },
      { path: 'admin/integrations', element: <IntegrationsPage /> },
      { path: 'admin/quality', element: <QualityPage /> },
      // 고객 지원
      { path: 'support/notice', element: <PlannedPage title="공지사항" desc="포털 공지" features={['support.notice']} /> },
      { path: 'support/help', element: <PlannedPage title="FAQ" desc="자주 묻는 질문" features={['support.faq']} /> },
      { path: 'support/request', element: <PlannedPage title="데이터 요청" desc="필요한 데이터를 요청하고 처리 상태를 봅니다" features={['support.request']} /> },
      { path: 'support/share', element: <PlannedPage title="활용 사례" desc="포털 데이터를 활용한 사례" features={['share.board']} /> },
      { path: 'mypage', element: <MyCatalogPage /> },
      { path: 'roadmap', element: <RoadmapPage /> },
      { path: '*', element: <ComingSoonPage title="페이지를 찾을 수 없습니다" /> },
    ],
  },
])
