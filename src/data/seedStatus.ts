import { CATEGORIES } from '@/lib/constants'

export type CategoryStatusItem = {
  category: (typeof CATEGORIES)[number]
  count: number
  color: string
}

export type PlatformStatusItem = {
  id: string
  name: string
  count: number
}

export type PopularDatasetItem = {
  dataset_id: string
  title: string
  created_at: string
  viewCount: number
}

/** 카테고리별 데이터 수집 누적량 (목업) */
export const CATEGORY_STATUS: CategoryStatusItem[] = [
  { category: '공공·행정', count: 24800, color: '#5BA3E0' },
  { category: '의료·보건', count: 18500, color: '#2BB8A8' },
  { category: '미디어·방송', count: 9200, color: '#8B7BC8' },
  { category: '경제·금융', count: 15600, color: '#9B6BC8' },
  { category: '산업·제조', count: 7800, color: '#F0A070' },
  { category: '교통·모빌리티', count: 13200, color: '#6BB5E8' },
  { category: '환경·에너지', count: 11400, color: '#5DC9B0' },
  { category: '과학기술', count: 22100, color: '#5A6FBF' },
  { category: '교육·연구', count: 8900, color: '#5CB87A' },
  { category: '사회·문화', count: 16700, color: '#E88B4A' },
]

/** 수집 플랫폼별 연계 건수 (목업) */
export const PLATFORM_STATUS: PlatformStatusItem[] = [
  { id: 'data-go-kr', name: '공공데이터포털', count: 45200 },
  { id: 'youtube', name: 'YouTube', count: 12800 },
  { id: 'naver-news', name: 'Naver News', count: 9600 },
  { id: 'naver-blog', name: 'Naver Blog', count: 7400 },
]

/** 최근 7일 조회수 기준 인기 데이터셋 (목업) */
export const POPULAR_DATASETS: PopularDatasetItem[] = [
  {
    dataset_id: 'ds-001',
    title: '심혈관질환 임상데이터',
    created_at: '2026-06-01',
    viewCount: 1842,
  },
  {
    dataset_id: 'ds-002',
    title: '서울시 교통량 데이터',
    created_at: '2026-05-20',
    viewCount: 1563,
  },
  {
    dataset_id: 'ds-004',
    title: '의료 AI 진단 보조 모델 학습 데이터셋',
    created_at: '2026-04-11',
    viewCount: 1298,
  },
  {
    dataset_id: 'ds-007',
    title: '[유튜브] 심혈관질환 자가진단법 안내',
    created_at: '2026-06-20',
    viewCount: 1104,
  },
  {
    dataset_id: 'ds-005',
    title: '[뉴스] 심혈관질환 예방 정책 확대 보도',
    created_at: '2026-06-15',
    viewCount: 987,
  },
  {
    dataset_id: 'ds-003',
    title: '중소벤처기업 정책자금 지역본부 정보',
    created_at: '2026-01-05',
    viewCount: 876,
  },
  {
    dataset_id: 'ds-008',
    title: '[유튜브] 서울시 스마트 교통 시스템 소개',
    created_at: '2026-05-10',
    viewCount: 754,
  },
  {
    dataset_id: 'ds-006',
    title: '[뉴스] 서울시 교통정책 개편 특집',
    created_at: '2026-05-30',
    viewCount: 632,
  },
  {
    dataset_id: 'ds-010',
    title: '[블로그] 흉부 X-ray AI 진단, 어디까지 왔나',
    created_at: '2026-04-25',
    viewCount: 521,
  },
  {
    dataset_id: 'ds-009',
    title: '[블로그] 정책자금 신청 A to Z',
    created_at: '2026-01-20',
    viewCount: 418,
  },
]
