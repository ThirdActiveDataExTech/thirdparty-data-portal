// 필터 선택지는 데이터에서 뽑는다 — useFacets() (hooks/useCatalog.ts).
// 목업은 메모리 목업에서 기관 목록을 뽑고 소스 유형을 4개로 하드코딩했다.
import { DATA_TYPE_LABEL, toDataType } from '@/types/dataset'

export function sourceTypeLabel(value: string): string {
  return DATA_TYPE_LABEL[toDataType(value)] ?? value
}
