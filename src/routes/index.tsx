import type { ComponentType } from 'react'
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { MainPage } from '@/pages/home/MainPage'
import { PlannedPage } from '@/pages/support/PlannedPage'
import { ComingSoonPage } from '@/pages/placeholder/ComingSoonPage'
import { LoginPage } from '@/pages/auth/LoginPage'

// 화면별로 코드를 나눠 받는다(2026-11-11) — 한 덩어리 780KB였다. 첫 화면(홈)·공용 틀·안내 화면만 바로 싣고
// 나머지는 그 화면을 열 때 받는다. 관리자 화면 묶음은 일반 사용자는 아예 받지 않는다.
type Loader = () => Promise<Record<string, unknown>>
const page = (load: Loader, name: string) => ({
  lazy: async () => ({ Component: (await load())[name] as ComponentType }),
})
/** 속성을 넘겨야 하는 화면 */
const pageWith = <P extends object>(load: Loader, name: string, props: P) => ({
  lazy: async () => {
    const C = (await load())[name] as ComponentType<P>
    return { Component: () => <C {...props} /> }
  },
})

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
      { path: 'search', ...page(() => import('@/pages/search/SearchPage'), 'SearchPage') },
      { path: 'search/category', ...page(() => import('@/pages/search/CategoryMapPage'), 'CategoryMapPage') },
      { path: 'search/synonym', element: <PlannedPage title="카탈로그 동의어" desc="대표어와 동의어를 관리해 검색이 표기 차이를 넘게 합니다" features={['search.synonym', 'adm.synonymReq']} /> },
      { path: 'search/standard', element: <PlannedPage title="카탈로그 표준" desc="표준 용어·도메인 사전" features={['catalog.standard']} /> },
      { path: 'catalog/:id', ...page(() => import('@/pages/catalog/DatasetViewPage'), 'DatasetViewPage') },
      { path: 'catalog/:id/graph', ...page(() => import('@/pages/graph/RelationGraphPage'), 'RelationGraphPage') },
      { path: 'bundle', ...page(() => import('@/pages/bundle/BundlePage'), 'BundlePage') },
      { path: 'status', ...page(() => import('@/pages/status/DatasetStatusPage'), 'DatasetStatusPage') },
      // 고객 지원
      { path: 'support/notice', element: <PlannedPage title="공지사항" desc="포털 공지" features={['support.notice']} /> },
      { path: 'support/help', element: <PlannedPage title="FAQ" desc="자주 묻는 질문" features={['support.faq']} /> },
      { path: 'support/request', element: <PlannedPage title="데이터 요청" desc="필요한 데이터를 요청하고 처리 상태를 봅니다" features={['support.request']} /> },
      { path: 'support/share', element: <PlannedPage title="활용 사례" desc="포털 데이터를 활용한 사례" features={['share.board', 'exp.pilot']} /> },
      { path: 'support/inquiry', element: <PlannedPage title="1:1 문의" desc="문의를 남기고 답변을 받습니다" features={['web.inquiry']} /> },
      { path: 'policy/terms', ...pageWith(() => import('@/pages/policy/PolicyNoticePage'), 'PolicyNoticePage', { kind: 'terms' as const }) },
      { path: 'policy/privacy', ...pageWith(() => import('@/pages/policy/PolicyNoticePage'), 'PolicyNoticePage', { kind: 'privacy' as const }) },
      { path: 'policy/data', element: <PlannedPage title="데이터 이용 정책" desc="원천별 이용 조건과 저작권 — 데이터셋마다 라이선스·이용 제한은 상세 화면에 표시됩니다" features={['web.dataPolicy']} /> },
      { path: 'developer', element: <PlannedPage title="개발자 센터" desc="OpenAPI 문서는 백엔드(/docs)에서 볼 수 있습니다" features={['web.apiKey', 'm8.datahub']} /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'sitemap', ...page(() => import('@/pages/sitemap/SitemapPage'), 'SitemapPage') },
      { path: 'datasets/*', element: <LegacyDatasetsRedirect /> },
      { path: 'mypage', ...page(() => import('@/pages/my/MyCatalogPage'), 'MyCatalogPage') },
      // 사용자 데이터 등록 — 관리자 등록과 같은 화면, 등록자(owner)가 나로 남는다(src/api/my.py)
      { path: 'my/register', element: <Navigate to="/my/register/video" replace /> },
      { path: 'my/register/:source', ...pageWith(() => import('@/pages/datasets/DatasetRegisterPage'), 'DatasetRegisterPage', { mode: 'user' as const }) },
      { path: 'roadmap', ...page(() => import('@/pages/roadmap/RoadmapPage'), 'RoadmapPage') },
      { path: 'verify', ...page(() => import('@/pages/verify/PackageVerifyPage'), 'PackageVerifyPage') },
      { path: '*', element: <ComingSoonPage title="페이지를 찾을 수 없습니다" /> },
    ],
  },
  {
    // 관리자 페이지 — 화면 틀(AdminLayout)이 다르다. 권한이 생기면 여기만 막는다
    path: '/admin',
    ...page(() => import('@/layouts/AdminLayout'), 'AdminLayout'),
    children: [
      { index: true, element: <Navigate to="/admin/collection" replace /> },
      { path: 'datasets', ...page(() => import('@/pages/datasets/DatasetListPage'), 'DatasetListPage') },
      { path: 'datasets/new', ...page(() => import('@/pages/datasets/DatasetCreateTypePage'), 'DatasetCreateTypePage') },
      { path: 'datasets/new/structured', ...page(() => import('@/pages/datasets/DatasetCreatePage'), 'DatasetCreatePage') },
      { path: 'datasets/new/unstructured', ...page(() => import('@/pages/datasets/DatasetCreateUnstructuredPage'), 'DatasetCreateUnstructuredPage') },
      { path: 'datasets/new/unstructured/:source', ...page(() => import('@/pages/datasets/DatasetRegisterPage'), 'DatasetRegisterPage') },
      { path: 'datasets/:id', ...page(() => import('@/pages/datasets/DatasetDetailPage'), 'DatasetDetailPage') },
      { path: 'datasets/:id/edit', ...page(() => import('@/pages/datasets/DatasetEditPage'), 'DatasetEditPage') },
      { path: 'collection', ...page(() => import('@/pages/admin/CollectionPage'), 'CollectionPage') },
      { path: 'errors', ...page(() => import('@/pages/admin/ErrorsPage'), 'ErrorsPage') },
      { path: 'review', ...page(() => import('@/pages/admin/ReviewPage'), 'ReviewPage') },
      { path: 'labeling', ...page(() => import('@/pages/admin/LabelingPage'), 'LabelingPage') },
      { path: 'pipelines', ...page(() => import('@/pages/admin/PipelinesPage'), 'PipelinesPage') },
      { path: 'integrations', ...page(() => import('@/pages/admin/IntegrationsPage'), 'IntegrationsPage') },
      { path: 'quality', ...page(() => import('@/pages/admin/QualityPage'), 'QualityPage') },
      { path: 'usage', ...page(() => import('@/pages/admin/UsagePage'), 'UsagePage') },
      { path: 'system', element: <PlannedPage title="시스템 관리" desc="사용자·권한·메뉴·메일 템플릿·플랫폼 운영" features={['adm.users', 'adm.dataPerm', 'k4.auth', 'adm.mail', 'k4.monitor', 'adm.board', 'admin.deploy']} /> },
      { path: '*', element: <ComingSoonPage title="페이지를 찾을 수 없습니다" /> },
    ],
  },
])
