import { DATASET_METADATA_FIELDS } from '@/schemas/datasetMetadata'
import type { DatasetMetadata } from '@/schemas/datasetMetadata'
import type { Dataset } from '@/types/dataset'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import { sourceTypeLabel } from '@/lib/searchFilterOptions'
import { languageLabel, periodLabel, platformLabel, spatialLabel } from '@/lib/labels'

// 목업의 라벨 중 실제 의미와 다른 것을 바로잡는다.
// `subjects`는 주제가 아니라 **수집 대상**(채널 ID·검색어·카테고리 코드)이다.
const LABEL_FIX: Partial<Record<keyof DatasetMetadata, string>> = {
  subjects: '수집 대상',
  dataset_origin: '등록 주체',
  publisher: '제공기관',
}

const ORIGIN_TEXT: Record<string, string> = { admin: '관리자', user: '사용자', external: '외부 포털 연합' }
// 코드값은 한글 표시명으로 보이고, 원래 값은 옆에 작게 남긴다
// 외부 포털(CKAN)이 쓰는 주기 표기 — labels.ts에 없는 값이라 여기서 보탠다
const EXTRA_PERIOD: Record<string, string> = { as_needed: '필요 시', irregular: '비정기', continual: '수시', continuous: '수시', unknown: '알 수 없음' }
const CODE_LABEL: Partial<Record<keyof DatasetMetadata, (v: string) => string>> = {
  source_type: sourceTypeLabel,
  accrual_periodicity: (v) => EXTRA_PERIOD[v] ?? periodLabel(v),
  language: languageLabel,
  spatial: spatialLabel,
}

const SUBJECT_KEY: Record<string, string> = { channels: '채널', videos: '영상' }

// YouTube 수집 대상은 [{channels:[…], videos:[…]}] 처럼 객체가 온다 — String()이면 [object Object]가 된다
function plain(v: unknown): string {
  if (v && typeof v === 'object' && !Array.isArray(v))
    return Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => `${SUBJECT_KEY[k] ?? k} ${Array.isArray(x) ? `${x.length}개` : String(x)}`)
      .join(' · ')
  return String(v)
}

const VIS_TEXT: Record<string, string> = { PUBLIC: '전체 공개', ORG: '기관 내부', PRIVATE: '비공개' }

export function MetadataTab({ dataset }: { dataset: Dataset }) {
  return (
    <div className="space-y-5">
      <section className="rounded-md border p-5">
        <h2 className="mb-3 font-semibold">표준 메타데이터 (21개)</h2>
        <div className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm md:grid-cols-2">
          {DATASET_METADATA_FIELDS.map(({ key, label, type }) => {
            let value = dataset[key] as unknown
            let raw: string | undefined
            if (key === 'dataset_origin') value = ORIGIN_TEXT[String(value)] ?? value
            const fn = CODE_LABEL[key]
            if (fn && typeof value === 'string' && value) {
              raw = value
              value = fn(value)
            }
            return <Row key={key} label={LABEL_FIX[key] ?? label} type={type} value={value} raw={raw} />
          })}
        </div>
      </section>

      <section className="rounded-md border p-5">
        <h2 className="mb-3 font-semibold">포털 정보</h2>
        <div className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm md:grid-cols-2">
          <Row label="데이터 유형" value={DATA_TYPE_LABEL[dataset.dataType]} />
          <Row label="원천 플랫폼" value={platformLabel(dataset.source)} raw={dataset.source || undefined} />
          <Row label="공개 범위" value={VIS_TEXT[dataset.visibility] ?? dataset.visibility} />
          <Row label="아이템 수" value={dataset.dataType === 'external_catalog' ? '없음 (메타데이터만 연계)' : dataset.item_count?.toLocaleString()} />
          <Row label="공통 분류" value={dataset.category.length ? dataset.category.join(', ') : '분류 정비 중'} />
          {Object.entries(dataset.customMetadata).map(([k, v]) => (
            <Row key={k} label={k} value={v} />
          ))}
        </div>
      </section>
    </div>
  )
}

function Row({ label, value, type, raw }: { label: string; value: unknown; type?: string; raw?: string }) {
  let display: string
  if (value == null || value === '' || (Array.isArray(value) && value.length === 0)) display = '—'
  else if (Array.isArray(value)) display = value.map(plain).join(', ')
  else if (type === 'timestamptz' && typeof value === 'string') display = value.slice(0, 16).replace('T', ' ')
  else display = plain(value)
  const isUrl = /^https?:\/\//.test(display)
  return (
    <div className="flex gap-2 border-b border-dashed py-1.5 last:border-0">
      <span className="w-28 shrink-0 text-muted-foreground">{label}</span>
      {isUrl ? (
        <a href={display} target="_blank" rel="noreferrer" className="break-all text-primary hover:underline">
          {display}
        </a>
      ) : (
        <span className={`min-w-0 break-words ${display === '—' ? 'text-muted-foreground' : ''}`}>
          {display}
          {raw && raw !== display && <span className="ml-1.5 font-mono text-[11px] text-muted-foreground" title="원래 코드값">{raw}</span>}
        </span>
      )}
    </div>
  )
}
