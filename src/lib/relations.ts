// relation_type_registry 8종 (와이즈넛 v2 설계 초안 HSY6 메모로 확정)
export const RELATION_LABEL: Record<string, string> = {
  SEMANTICALLY_RELATED: '의미 유사',
  KEYWORD_OVERLAP: '키워드 유사',
  DETAIL_FOR: '속성 보완',
  STATISTIC_FOR: '집계 맥락',
  ADJACENT_TO: '인접 맥락',
  SAME_KIND: '동종 판본',
  TIMESERIES_SUCCESSOR: '시계열 연속',
  COLUMN_NAME_SIMILAR: '컬럼명 유사',
}

export const RELATION_COLOR: Record<string, string> = {
  SEMANTICALLY_RELATED: '#1E5AA8',
  KEYWORD_OVERLAP: '#0F8A6C',
  DETAIL_FOR: '#8B5CF6',
  STATISTIC_FOR: '#E07B1F',
  ADJACENT_TO: '#0EA5E9',
  SAME_KIND: '#64748B',
  TIMESERIES_SUCCESSOR: '#DB2777',
  COLUMN_NAME_SIMILAR: '#65A30D',
}

export const STATUS_TEXT: Record<string, string> = {
  PENDING: '검토 대기',
  APPROVED: '승인',
  REJECTED: '거부',
}

export const relationLabel = (t: string) => RELATION_LABEL[t] ?? t
