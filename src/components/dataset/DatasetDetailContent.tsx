import { useState } from 'react'
import { Download, CheckSquare } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  downloadDatasetFile,
  downloadDatasetPackage,
  downloadMetadataOnly,
  downloadSelected,
} from '@/lib/downloadDataset'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import { DATASET_METADATA_FIELDS } from '@/schemas/datasetMetadata'
import type { Dataset } from '@/types/dataset'
import type { DatasetMetadata } from '@/schemas/datasetMetadata'

interface DatasetDetailContentProps {
  dataset: Dataset
  mode: 'view' | 'manage'
}

export function DatasetDetailContent({ dataset, mode }: DatasetDetailContentProps) {
  const isViewMode = mode === 'view'
  const hasFiles = dataset.files.length > 0

  const [isSelecting, setIsSelecting] = useState(false)
  const [selectedNames, setSelectedNames] = useState<Set<string>>(new Set())
  const [includeMetadata, setIncludeMetadata] = useState(false)

  function enterSelectionMode() {
    setIsSelecting(true)
    setSelectedNames(new Set())
    setIncludeMetadata(false)
  }

  function exitSelectionMode() {
    setIsSelecting(false)
    setSelectedNames(new Set())
    setIncludeMetadata(false)
  }

  function toggleFile(name: string) {
    setSelectedNames((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  function selectAll() {
    setSelectedNames(new Set(dataset.files.map((f) => f.name)))
  }

  function clearSelection() {
    setSelectedNames(new Set())
  }

  function handleSelectedDownload() {
    if (selectedNames.size === 0) return
    downloadSelected(dataset, [...selectedNames], includeMetadata)
    exitSelectionMode()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">{dataset.title}</h1>
          <div className="flex gap-1.5 mt-2">
            <Badge variant="secondary">{DATA_TYPE_LABEL[dataset.dataType]}</Badge>
            {dataset.subjects.map((s) => (
              <Badge key={s} variant="outline">
                {s}
              </Badge>
            ))}
          </div>
        </div>
        {isViewMode && (
          <div className="flex items-center gap-2 shrink-0">
            {hasFiles && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadDatasetPackage(dataset)}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                전체 다운로드 (.zip)
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => downloadMetadataOnly(dataset)}>
              <Download className="h-3.5 w-3.5 mr-1" />
              메타데이터 다운로드
            </Button>
          </div>
        )}
      </div>

      <section className="rounded-md border p-5">
        <h2 className="font-semibold mb-3">메타데이터</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          {DATASET_METADATA_FIELDS.map(({ key, label, type }) => (
            <MetadataRow key={key} label={label} type={type} value={dataset[key]} />
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4 pt-4 border-t">{dataset.description}</p>
      </section>

      {Object.keys(dataset.customMetadata ?? {}).length > 0 && (
        <section className="rounded-md border p-5">
          <h2 className="font-semibold mb-3">사용자설정 메타데이터</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {Object.entries(dataset.customMetadata).map(([key, value]) => (
              <Info key={key} label={key} value={value} />
            ))}
          </div>
        </section>
      )}

      <section className="rounded-md border p-5">
        <h2 className="font-semibold mb-3">포털 정보</h2>
        <div className="grid grid-cols-2 gap-y-2 text-sm">
          <Info label="공개여부" value={dataset.isPublic ? '공개' : '비공개'} />
          <Info label="데이터유형" value={DATA_TYPE_LABEL[dataset.dataType]} />
        </div>
      </section>

      <section className="rounded-md border p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold">원본데이터</h2>
          {isViewMode && hasFiles && !isSelecting && (
            <Button variant="outline" size="sm" onClick={enterSelectionMode}>
              <CheckSquare className="h-3.5 w-3.5 mr-1" />
              선택 다운로드
            </Button>
          )}
        </div>

        {isViewMode && isSelecting && hasFiles && (
          <div className="flex flex-wrap items-center gap-2 mb-3 text-sm">
            <Button variant="ghost" size="sm" className="h-7 px-2" onClick={selectAll}>
              전체 선택
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2" onClick={clearSelection}>
              선택 해제
            </Button>
            <span className="text-muted-foreground">{selectedNames.size}개 선택됨</span>
          </div>
        )}

        {dataset.files.length === 0 ? (
          <p className="text-sm text-muted-foreground">등록된 원본데이터가 없습니다.</p>
        ) : (
          <ul className="space-y-1.5">
            {dataset.files.map((f) => {
              const checked = selectedNames.has(f.name)
              return (
                <li
                  key={f.name}
                  className={`flex items-center justify-between gap-3 text-sm rounded bg-secondary/40 px-3 py-2 ${
                    isSelecting ? 'cursor-pointer' : ''
                  } ${checked ? 'ring-1 ring-primary/40' : ''}`}
                  onClick={isSelecting ? () => toggleFile(f.name) : undefined}
                  onKeyDown={
                    isSelecting
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            toggleFile(f.name)
                          }
                        }
                      : undefined
                  }
                  role={isSelecting ? 'checkbox' : undefined}
                  aria-checked={isSelecting ? checked : undefined}
                  tabIndex={isSelecting ? 0 : undefined}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isSelecting && (
                      <input
                        type="checkbox"
                        className="h-4 w-4 shrink-0 accent-primary"
                        checked={checked}
                        onChange={() => toggleFile(f.name)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${f.name} 선택`}
                      />
                    )}
                    <span className="truncate">{f.name}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-muted-foreground">{(f.size / 1024).toFixed(0)}KB</span>
                    {isViewMode && !isSelecting && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2"
                        onClick={() => downloadDatasetFile(dataset, f)}
                      >
                        <Download className="h-3.5 w-3.5 mr-1" />
                        다운로드
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {isViewMode && isSelecting && hasFiles && (
          <div className="mt-4 pt-4 border-t flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={includeMetadata}
                onChange={(e) => setIncludeMetadata(e.target.checked)}
              />
              메타데이터 포함
            </label>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={exitSelectionMode}>
                취소
              </Button>
              <Button
                size="sm"
                disabled={selectedNames.size === 0}
                onClick={handleSelectedDownload}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                선택 항목 다운로드
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function MetadataRow({
  label,
  type,
  value,
}: {
  label: string
  type: string
  value: DatasetMetadata[keyof DatasetMetadata]
}) {
  const display =
    type === 'jsonb' && Array.isArray(value)
      ? value.join(', ')
      : type === 'timestamptz' && typeof value === 'string'
        ? value.slice(0, 10)
        : String(value)

  return (
    <div className="flex gap-2 py-1">
      <span className="text-muted-foreground w-28 shrink-0">{label}</span>
      <span className="break-all">{display}</span>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-muted-foreground w-28 shrink-0">{label}</span>
      <span className="break-all">{value}</span>
    </div>
  )
}
