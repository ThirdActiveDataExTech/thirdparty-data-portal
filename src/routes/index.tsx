import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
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
import { ErrorsPage } from '@/pages/admin/ErrorsPage'
import { ReviewPage } from '@/pages/admin/ReviewPage'
import { LabelingPage } from '@/pages/admin/LabelingPage'
import { PipelinesPage } from '@/pages/admin/PipelinesPage'
import { IntegrationsPage } from '@/pages/admin/IntegrationsPage'
import { QualityPage } from '@/pages/admin/QualityPage'
import { RoadmapPage } from '@/pages/roadmap/RoadmapPage'
import { MyCatalogPage } from '@/pages/my/MyCatalogPage'
import { PlannedPage } from '@/pages/support/PlannedPage'
import { SitemapPage } from '@/pages/sitemap/SitemapPage'
import { PolicyNoticePage } from '@/pages/policy/PolicyNoticePage'
import { ComingSoonPage } from '@/pages/placeholder/ComingSoonPage'

/** 예전 주소(`/datasets/...`)로 들어오면 관리자 페이지의 같은 화면으로 보낸다 — 북마크·공유 링크 보존 */
function LegacyDatasetsRedirect() {
  const { pathname, search } = useLocation()
  return <Navigate to={`/admin${pathname}${search}`} replace />
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <MainPage /> },
      // 데이터 검색
      { path: 'search', element: <SearchPage /> },
      { path: 'search/category', element: <CategoryMapPage /> },
      { path: 'search/synonym', element: <PlannedPage title="카탈로그 동의어" desc="대표어와 동의어를 관리해 검색이 표기 차이를 넘게 합니다" features={['search.synonym', 'adm.synonymReq']} /> },
      { path: 'search/standard', element: <PlannedPage title="카탈로그 표준" desc="표준 용어·도메인 사전" features={['catalog.standard']} /> },
      { path: 'catalog/:id', element: <DatasetViewPage /> },
      { path: 'catalog/:id/graph', element: <RelationGraphPage /> },
      { path: 'bundle', element: <BundlePage /> },
      { path: 'status', element: <DatasetStatusPage /> },
      // 고객 지원
      { path: 'support/notice', element: <PlannedPage title="공지사항" desc="포털 공지" features={['support.notice']} /> },
      { path: 'support/help', element: <PlannedPage title="FAQ" desc="자주 묻는 질문" features={['support.faq']} /> },
      { path: 'support/request', element: <PlannedPage title="데이터 요청" desc="필요한 데이터를 요청하고 처리 상태를 봅니다" features={['support.request']} /> },
      { path: 'support/share', element: <PlannedPage title="활용 사례" desc="포털 데이터를 활용한 사례" features={['share.board', 'exp.pilot']} /> },
      { path: 'support/inquiry', element: <PlannedPage title="1:1 문의" desc="문의를 남기고 답변을 받습니다" features={['web.inquiry']} /> },
      { path: 'policy/terms', element: <PolicyNoticePage kind="terms" /> },
      { path: 'policy/privacy', element: <PolicyNoticePage kind="privacy" /> },
      { path: 'policy/data', element: <PlannedPage title="데이터 이용 정책" desc="원천별 이용 조건과 저작권 — 데이터셋마다 라이선스·이용 제한은 상세 화면에 표시됩니다" features={['web.dataPolicy']} /> },
      { path: 'developer', element: <PlannedPage title="개발자 센터" desc="OpenAPI 문서는 백엔드(/docs)에서 볼 수 있습니다" features={['web.apiKey', 'm8.datahub']} /> },
      { path: 'login', element: <PlannedPage title="로그인" desc="지금은 총괄 관리자 시점으로 모든 데이터를 봅니다" features={['common.auth', 'web.signup', 'k4.auth']} /> },
      { path: 'sitemap', element: <SitemapPage /> },
      { path: 'datasets/*', element: <LegacyDatasetsRedirect /> },
      { path: 'mypage', element: <MyCatalogPage /> },
      // 사용자 데이터 등록 — 관리자 등록과 같은 화면, 등록자(owner)가 나로 남는다(src/api/my.py)
      { path: 'my/register', element: <Navigate to="/my/register/video" replace /> },
      { path: 'my/register/:source', element: <DatasetRegisterPage mode="user" /> },
      { path: 'roadmap', element: <RoadmapPage /> },
      { path: '*', element: <ComingSoonPage title="페이지를 찾을 수 없습니다" /> },
    ],
  },
  {
    // 관리자 페이지 — 화면 틀(AdminLayout)이 다르다. 권한이 생기면 여기만 막는다
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="/admin/collection" replace /> },
      { path: 'datasets', element: <DatasetListPage /> },
      { path: 'datasets/new', element: <DatasetCreateTypePage /> },
      { path: 'datasets/new/structured', element: <DatasetCreatePage /> },
      { path: 'datasets/new/unstructured', element: <DatasetCreateUnstructuredPage /> },
      { path: 'datasets/new/unstructured/:source', element: <DatasetRegisterPage /> },
      { path: 'datasets/:id', element: <DatasetDetailPage /> },
      { path: 'datasets/:id/edit', element: <DatasetEditPage /> },
      { path: 'collection', element: <CollectionPage /> },
      { path: 'errors', element: <ErrorsPage /> },
      { path: 'review', element: <ReviewPage /> },
      { path: 'labeling', element: <LabelingPage /> },
      { path: 'pipelines', element: <PipelinesPage /> },
      { path: 'integrations', element: <IntegrationsPage /> },
      { path: 'quality', element: <QualityPage /> },
      { path: 'usage', element: <PlannedPage title="활용 현황" desc="접속자·메타데이터 조회·추출·요청 집계와 이력 (참고: 모비젠 DATA CATALOG 관리자)" features={['adm.usage', 'adm.logs', 'status.popular']} /> },
      { path: 'system', element: <PlannedPage title="시스템 관리" desc="사용자·권한·메뉴·메일 템플릿·플랫폼 운영" features={['adm.users', 'adm.dataPerm', 'k4.auth', 'adm.mail', 'k4.monitor', 'adm.board', 'admin.deploy']} /> },
      { path: '*', element: <ComingSoonPage title="페이지를 찾을 수 없습니다" /> },
    ],
  },
])
