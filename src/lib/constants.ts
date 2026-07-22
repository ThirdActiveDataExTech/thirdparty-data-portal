export type NavChild = {
  label: string
  path: string
}

export type NavItem = {
  label: string
  path: string
  children?: readonly NavChild[]
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: '데이터셋 검색', path: '/search' },
  { label: '데이터셋 관리', path: '/datasets' },
  { label: '데이터셋 현황', path: '/status' },
  {
    label: '게시판',
    path: '/board',
    children: [
      { label: '공지사항', path: '/board/notices' },
      { label: '문의사항', path: '/board/inquiries' },
    ],
  },
] as const

export const CATEGORIES = [
  '공공·행정',
  '의료·보건',
  '미디어·방송',
  '경제·금융',
  '산업·제조',
  '교통·모빌리티',
  '환경·에너지',
  '과학기술',
  '교육·연구',
  '사회·문화',
] as const
