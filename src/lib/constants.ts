export type NavChild = {
  label: string
  path: string
}

export type NavItem = {
  label: string
  path: string
  children?: readonly NavChild[]
}

/** 사용자 포털 상단 메뉴. 관리 화면은 여기 두지 않는다 — `ADMIN_NAV`(관리자 페이지)로 간다 */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: '데이터 검색',
    path: '/search',
    children: [
      { label: '통합 검색', path: '/search' },
      { label: '카테고리 트리맵', path: '/search/category' },
      { label: '카탈로그 동의어', path: '/search/synonym' },
      { label: '카탈로그 표준', path: '/search/standard' },
    ],
  },
  { label: '데이터 합치기', path: '/bundle' },
  { label: '데이터셋 현황', path: '/status' },
  {
    label: '고객 지원',
    path: '/support',
    children: [
      { label: '공지사항', path: '/support/notice' },
      { label: 'FAQ', path: '/support/help' },
      { label: '데이터 요청', path: '/support/request' },
      { label: '1:1 문의', path: '/support/inquiry' },
      { label: '활용 사례', path: '/support/share' },
    ],
  },
  { label: 'My Catalog', path: '/mypage' },
] as const

export type AdminNavGroup = {
  label: string
  items: readonly NavChild[]
}

/**
 * 관리자 페이지 왼쪽 메뉴. 모든 관리 화면은 `/admin` 아래에 둔다 —
 * 권한이 생기면 이 경로 하나만 막으면 되고, 별도 앱으로 떼어 낼 때도 이 아래만 옮긴다.
 */
export const ADMIN_NAV: readonly AdminNavGroup[] = [
  {
    label: '데이터셋',
    items: [
      { label: '데이터셋 목록', path: '/admin/datasets' },
      { label: '데이터셋 추가', path: '/admin/datasets/new' },
    ],
  },
  {
    label: '수집',
    items: [
      { label: '수집 현황', path: '/admin/collection' },
      { label: '수집 오류', path: '/admin/errors' },
      { label: '파이프라인', path: '/admin/pipelines' },
      { label: '연계 관리', path: '/admin/integrations' },
    ],
  },
  {
    label: '품질·검토',
    items: [
      { label: '관계 검토', path: '/admin/review' },
      { label: '검색 평가', path: '/admin/labeling' },
      { label: '품질·배포', path: '/admin/quality' },
    ],
  },
  {
    label: '운영',
    items: [
      { label: '활용 현황', path: '/admin/usage' },
      { label: '시스템 관리', path: '/admin/system' },
    ],
  },
] as const

/**
 * 공통 분류(category) — 대분류 7 / 중분류 76.
 * 출처: metadata-ingestion docs/database/category_taxonomy.md (디지털 집현전 주제 분류).
 * 값은 `'대분류 > 중분류'`로 저장되고 구분 기호 앞뒤 공백은 1칸이다.
 * 중분류의 가운뎃점·괄호는 그대로 쓴다(임의 정규화 금지).
 *
 * 목업은 임의의 10개 분류(공공·행정, 의료·보건 …)를 썼는데 실제 분류표와 달랐다.
 */
export const TAXONOMY: Record<string, readonly string[]> = {
  과학: ['수학', '통계학', '물리학', '천문학', '화학', '생물학', '지구과학', '지질학', '대기과학', '생활과학'],
  기술: [
    '기계공학', '재료공학', '화학공학', '전기·전자', '정보·통신', '인공지능·컴퓨팅', '에너지·자원',
    '원자력', '환경공학', '토목·건설·교통', '도시공학', '항공우주공학', '조선·해양',
  ],
  인문: ['문학', '언어', '철학', '종교', '심리', '역사', '지리'],
  사회: [
    '공공질서·안전', '복지', '사회문제', '인권', '국토·지역개발', '일반공공행정', '외교',
    '안보국방', '경제·경영', '산업', '정치',
  ],
  교육: ['유아', '초등학교', '중학교', '고등학교', '고등(대학)', '해외유학', '특수교육', '직업·평생', '자격', '교양'],
  의료: ['의학', '치의학', '한의학', '약학', '간호학', '공중보건', '질병관리', '건강검진', '재활', '요양', '의료공학', '의약품'],
  문화: [
    '미술', '방송·미디어', '공예', '게임·오락', '축제·전시', '연극', '무용', '영상·영화', '음악',
    '디자인', '사진', '만화', '스포츠',
  ],
}

/** 대분류 7 */
export const CATEGORIES = Object.keys(TAXONOMY) as readonly string[]

/** `'기술 > 전기·전자'` → `'기술'` */
export const majorOf = (category: string) => category.split(' > ')[0]
