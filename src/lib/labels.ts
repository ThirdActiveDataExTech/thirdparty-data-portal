// 화면에 내보내는 코드값의 한글 표시명 — 원래 값은 툴팁·관리 화면에만 남긴다.
// 새 코드가 생기면 여기만 늘린다. 모르는 값은 원래 값을 그대로 돌려준다.

const PERIOD: Record<string, string> = { P1D: '매일', P3D: '3일마다', P7D: '매주', P14D: '2주마다', P30D: '매월', P1M: '매월', P1Y: '매년' }
/** ISO 8601 수집 주기(P1D 등) → 매일·매주 */
export function periodLabel(v: string | null | undefined): string {
  if (!v) return '—'
  if (PERIOD[v]) return PERIOD[v]
  const m = /^P(\d+)D$/.exec(v)
  return m ? `${m[1]}일마다` : v
}

const REGISTRY_STATUS: Record<string, string> = {
  active: '운영 중', pending: '수집 대기', error: '오류', paused: '일시 중지', disabled: '사용 안 함', deleted: '삭제됨',
}
/** data_registry.status */
export function registryStatusLabel(v: string | null | undefined): string {
  return v ? REGISTRY_STATUS[v] ?? v : '—'
}

const RUN_STATUS: Record<string, string> = { success: '성공', failure: '실패', failed: '실패', running: '실행 중', partial: '일부 성공' }
/** 수집 실행 결과(dcat_provenance.status) */
export function runStatusLabel(v: string | null | undefined): string {
  return v ? RUN_STATUS[v] ?? v : '—'
}

const RUN_KIND: Record<string, string> = { initial: '최초 수집', update: '정기 갱신', backfill: '소급 수집', retry: '재시도' }
export function runKindLabel(v: string | null | undefined): string {
  return v ? RUN_KIND[v] ?? v : '—'
}

/** 실행 주체(스크립트·스케줄러 이름) → 사람이 읽는 이름 */
export function runActorLabel(v: string | null | undefined): string {
  if (!v) return '—'
  if (v === 'scheduler_tick') return '자동(스케줄러)'
  if (v === 'manual') return '수동 실행'
  if (v === 'portal') return '포털'
  return v
}

const LANG: Record<string, string> = { ko: '한국어', en: '영어', fr: '프랑스어', ja: '일본어', zh: '중국어' }
export function languageLabel(v: string | null | undefined): string {
  return v ? LANG[v] ?? v : '—'
}

const SPATIAL: Record<string, string> = { KR: '대한민국', CA: '캐나다', US: '미국', GLOBAL: '전 세계' }
export function spatialLabel(v: string | null | undefined): string {
  return v ? SPATIAL[v] ?? v : '—'
}

/** 원천 플랫폼 이름 — 외부 포털 식별자(CKAN:open-canada-ca)를 사람이 읽는 이름으로 */
export function platformLabel(v: string | null | undefined): string {
  if (!v) return '—'
  if (v.startsWith('CKAN:')) return v === 'CKAN:open-canada-ca' ? '캐나다 공공데이터 포털' : `외부 포털(${v.slice(5)})`
  return v
}

const VISIBILITY: Record<string, string> = { PUBLIC: '전체 공개', ORG: '기관 내부', PRIVATE: '비공개' }
/** 공개 범위(dcat_dataset.visibility) */
export function visibilityLabel(v: string | null | undefined): string {
  return v ? VISIBILITY[v] ?? v : '—'
}
