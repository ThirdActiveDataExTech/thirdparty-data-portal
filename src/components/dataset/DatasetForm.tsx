import { useCallback, useRef, useState, isValidElement, cloneElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Plus, Trash2, Upload } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CATEGORIES } from '@/lib/constants'
import { parseDatasetMetadataFile } from '@/lib/parseDatasetMetadata'
import {
  DATASET_FORM_REQUIRED_FIELDS,
  datasetFormSchema,
  type DatasetFormValues,
} from '@/schemas/datasetForm'
import { DATA_TYPE_LABEL } from '@/types/dataset'
import { cn } from '@/lib/utils'

export type { DatasetFormValues }

const REQUIRED = new Set<string>(DATASET_FORM_REQUIRED_FIELDS)

interface Props {
  defaultValues?: Partial<DatasetFormValues>
  publisher: string
  onSubmit: (values: DatasetFormValues) => void
  isSubmitting?: boolean
}

export function DatasetForm({ defaultValues, publisher, onSubmit, isSubmitting }: Props) {
  const metadataInputRef = useRef<HTMLInputElement>(null)
  const [metadataFileName, setMetadataFileName] = useState<string | null>(null)
  const [isParsingMetadata, setIsParsingMetadata] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    control,
    formState: { errors },
  } = useForm<DatasetFormValues>({
    resolver: zodResolver(datasetFormSchema),
    mode: 'onTouched',
    defaultValues: {
      title: '',
      dataType: 'structured',
      subject: CATEGORIES[0],
      source_type: 'structured-data',
      language: 'ko',
      spatial: 'KR',
      temporal_resolution: 'monthly',
      accrual_periodicity: 'annual',
      license: 'CC-BY-4.0',
      dataset_origin: 'admin',
      version: '1.0',
      description: '',
      landing_page: '',
      access_url: '',
      temporal_start: '',
      temporal_end: '',
      keywords: '',
      rights: '',
      isPublic: true,
      additionalMetadata: [],
      ...defaultValues,
    },
  })

  const {
    fields: additionalFields,
    append: appendAdditionalField,
    remove: removeAdditionalField,
  } = useFieldArray({
    control,
    name: 'additionalMetadata',
  })

  const handleMetadataFile = useCallback(
    async (file: File) => {
      setIsParsingMetadata(true)
      setMetadataFileName(file.name)

      const result = await parseDatasetMetadataFile(file)
      setIsParsingMetadata(false)

      if (!result.ok) {
        toast.error(result.error)
        setMetadataFileName(null)
        return
      }

      reset({ ...getValues(), ...result.values })
      toast.success('메타데이터 파일에서 폼 필드를 채웠습니다')
    },
    [getValues, reset],
  )

  const onMetadataInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) void handleMetadataFile(file)
      e.target.value = ''
    },
    [handleMetadataFile],
  )

  const onMetadataDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) void handleMetadataFile(file)
    },
    [handleMetadataFile],
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground">메타데이터 파일</h3>
        <p className="text-xs text-muted-foreground">
          JSON 또는 XML 메타데이터 파일을 업로드하면 공통 필드와 추가 필드가 자동으로 채워집니다.
        </p>
        <div
          role="button"
          tabIndex={0}
          onClick={() => metadataInputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && metadataInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={onMetadataDrop}
          className="flex cursor-pointer flex-col items-center gap-2 rounded-md border-2 border-dashed p-8 text-center text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:bg-muted/30"
        >
          <Upload className="h-6 w-6" />
          {isParsingMetadata ? (
            <span>메타데이터 분석 중...</span>
          ) : metadataFileName ? (
            <span>
              <span className="font-medium text-foreground">{metadataFileName}</span> 적용됨 — 클릭하여 다른 파일
              선택
            </span>
          ) : (
            <span>메타데이터 파일(JSON, XML)을 드래그하거나 클릭하여 업로드</span>
          )}
        </div>
        <input
          ref={metadataInputRef}
          type="file"
          accept=".json,.xml,application/json,application/xml,text/xml"
          className="hidden"
          onChange={onMetadataInputChange}
        />
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground">기본 메타데이터 (공통)</h3>
          <p className="text-xs text-muted-foreground mt-1">
            DB NOT NULL 필드는 <span className="text-destructive">*</span> 표시입니다. 나머지는 비워도 저장할 수
            있습니다.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <Field label="제목 (title)" required={REQUIRED.has('title')} error={errors.title?.message}>
            <Input {...register('title')} placeholder="데이터셋 제목" />
          </Field>
          <Field label="설명 (description)" error={errors.description?.message}>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              placeholder="데이터셋 설명 (선택)"
            />
          </Field>
          <Field label="소스 유형 (source_type)" error={errors.source_type?.message}>
            <Input {...register('source_type')} placeholder="structured-data, news, video, blog" />
          </Field>
          <Field label="데이터유형">
            <select {...register('dataType')} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
              {Object.entries(DATA_TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="랜딩 페이지 (landing_page)" error={errors.landing_page?.message}>
            <Input {...register('landing_page')} placeholder="https://... (선택)" />
          </Field>
          <Field label="접근 URL (access_url)" error={errors.access_url?.message}>
            <Input {...register('access_url')} placeholder="https://... (선택)" />
          </Field>
          <Field label="주제 (subjects)" error={errors.subject?.message}>
            <select {...register('subject')} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
              <option value="">선택 안 함</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="언어 (language)" error={errors.language?.message}>
            <Input {...register('language')} placeholder="ko" />
          </Field>
          <Field label="공간 범위 (spatial)" error={errors.spatial?.message}>
            <Input {...register('spatial')} placeholder="KR, KR-11 등" />
          </Field>
          <Field label="시작일 (temporal_start)" error={errors.temporal_start?.message}>
            <Input {...register('temporal_start')} type="date" />
          </Field>
          <Field label="종료일 (temporal_end)" error={errors.temporal_end?.message}>
            <Input {...register('temporal_end')} type="date" />
          </Field>
          <Field label="시간 해상도 (temporal_resolution)" error={errors.temporal_resolution?.message}>
            <Input {...register('temporal_resolution')} placeholder="daily, monthly, yearly" />
          </Field>
          <Field label="갱신 주기 (accrual_periodicity)" error={errors.accrual_periodicity?.message}>
            <Input {...register('accrual_periodicity')} placeholder="weekly, monthly, annual" />
          </Field>
          <Field label="키워드 (keywords)" error={errors.keywords?.message}>
            <Input {...register('keywords')} placeholder="쉼표로 구분 (예: 심혈관, 임상)" />
          </Field>
          <Field label="라이선스 (license)" error={errors.license?.message}>
            <Input {...register('license')} placeholder="CC-BY-4.0" />
          </Field>
          <Field label="권리 (rights)" error={errors.rights?.message}>
            <Input {...register('rights')} placeholder="이용 조건 및 제한 사항 (선택)" />
          </Field>
          <Field
            label="데이터 출처 (dataset_origin)"
            required={REQUIRED.has('dataset_origin')}
            error={errors.dataset_origin?.message}
          >
            <Input {...register('dataset_origin')} placeholder="원본 시스템 또는 수집 경로" />
          </Field>
          <Field label="버전 (version)" required={REQUIRED.has('version')} error={errors.version?.message}>
            <Input {...register('version')} placeholder="1.0" />
          </Field>
          <Field label="발행기관 (publisher)">
            <Input value={publisher} readOnly disabled />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground">사용자설정 메타데이터</h3>
          <p className="text-xs text-muted-foreground mt-1">
            공통 21개 필드 외 JSON에 포함된 추가 메타데이터입니다.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">키 · 값</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendAdditionalField({ key: '', value: '' })}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              항목 추가
            </Button>
          </div>
          {additionalFields.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              메타데이터 JSON에 추가 필드가 있으면 자동으로 채워지며, 직접 추가할 수도 있습니다.
            </p>
          ) : (
            <div className="space-y-2">
              {additionalFields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <Input
                    {...register(`additionalMetadata.${index}.key`)}
                    placeholder="키"
                    className="flex-1"
                  />
                  <Input
                    {...register(`additionalMetadata.${index}.value`)}
                    placeholder="값"
                    className="flex-[2]"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={() => removeAdditionalField(index)}
                    aria-label="항목 삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">원본 파일</h3>
        <div className="rounded-md border-2 border-dashed p-10 text-center text-sm text-muted-foreground">
          파일을 드래그하거나 클릭하여 업로드 (Mock)
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('isPublic')} />
          공개 데이터로 등록
        </label>
      </section>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : '저장'}
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  children: ReactNode
}) {
  const control =
    isValidElement(children) && typeof children.type !== 'symbol'
      ? cloneElement(children as ReactElement<{ className?: string; 'aria-invalid'?: boolean }>, {
          className: cn(
            (children as ReactElement<{ className?: string }>).props.className,
            error && 'border-destructive focus-visible:ring-destructive',
          ),
          'aria-invalid': !!error,
        })
      : children

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">
        {label}
        {required && (
          <span className="text-destructive ml-0.5" aria-label="필수">
            *
          </span>
        )}
      </label>
      {control}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
