export interface CatalogCategory {
  id: string
  name: string
  subthemes: string[]
}

export const seedCatalog: CatalogCategory[] = [
  { id: 'cat-public', name: '공공·행정', subthemes: ['행정통계', '민원', '정책'] },
  { id: 'cat-medical', name: '의료·보건', subthemes: ['진단', '임상', '생체신호'] },
  { id: 'cat-media', name: '미디어·방송', subthemes: ['뉴스', '영상', '방송콘텐츠'] },
  { id: 'cat-finance', name: '경제·금융', subthemes: ['정책자금', '소비', '투자'] },
  { id: 'cat-industry', name: '산업·제조', subthemes: ['생산', '공급망', '품질'] },
  { id: 'cat-traffic', name: '교통·모빌리티', subthemes: ['통행량', '대중교통', '스마트시티'] },
  { id: 'cat-environment', name: '환경·에너지', subthemes: ['대기질', '에너지', '탄소'] },
  { id: 'cat-science', name: '과학기술', subthemes: ['AI', '연구데이터', 'R&D'] },
  { id: 'cat-education', name: '교육·연구', subthemes: ['학습', '학술', '학교'] },
  { id: 'cat-society', name: '사회·문화', subthemes: ['인구', '문화', '복지'] },
]
