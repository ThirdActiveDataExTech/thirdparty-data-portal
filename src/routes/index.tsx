import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { MainPage } from '@/pages/home/MainPage'
import { SearchPage } from '@/pages/search/SearchPage'
import { DatasetListPage } from '@/pages/datasets/DatasetListPage'
import { DatasetCreateTypePage } from '@/pages/datasets/DatasetCreateTypePage'
import { DatasetCreatePage } from '@/pages/datasets/DatasetCreatePage'
import { DatasetCreateUnstructuredPage } from '@/pages/datasets/DatasetCreateUnstructuredPage'
import { DatasetCreateYoutubePage } from '@/pages/datasets/DatasetCreateYoutubePage'
import { DatasetCreateNaverNewsPage } from '@/pages/datasets/DatasetCreateNaverNewsPage'
import { DatasetDetailPage } from '@/pages/datasets/DatasetDetailPage'
import { DatasetEditPage } from '@/pages/datasets/DatasetEditPage'
import { DatasetViewPage } from '@/pages/catalog/DatasetViewPage'
import { DatasetStatusPage } from '@/pages/status/DatasetStatusPage'
import { ComingSoonPage } from '@/pages/placeholder/ComingSoonPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <MainPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'catalog/:id', element: <DatasetViewPage /> },
      { path: 'datasets', element: <DatasetListPage /> },
      { path: 'datasets/new', element: <DatasetCreateTypePage /> },
      { path: 'datasets/new/structured', element: <DatasetCreatePage /> },
      { path: 'datasets/new/unstructured', element: <DatasetCreateUnstructuredPage /> },
      { path: 'datasets/new/unstructured/youtube', element: <DatasetCreateYoutubePage /> },
      { path: 'datasets/new/unstructured/naver-news', element: <DatasetCreateNaverNewsPage /> },
      { path: 'datasets/:id', element: <DatasetDetailPage /> },
      { path: 'datasets/:id/edit', element: <DatasetEditPage /> },
      { path: 'status', element: <DatasetStatusPage /> },
      { path: 'board', element: <Navigate to="/board/notices" replace /> },
      { path: 'board/notices', element: <ComingSoonPage title="공지사항" /> },
      { path: 'board/inquiries', element: <ComingSoonPage title="문의사항" /> },
      { path: 'mypage', element: <ComingSoonPage title="마이페이지" /> },
      { path: '*', element: <ComingSoonPage title="페이지를 찾을 수 없습니다" /> },
    ],
  },
])
