import { COMMON_METADATA_KEYS } from '@/schemas/datasetMetadata'
import type { Dataset } from '@/types/dataset'

function buildMockCsvContent(dataset: Dataset): string {
  const header = 'dataset_id,title,publisher,created_at'
  const row = `${dataset.dataset_id},"${dataset.title}","${dataset.publisher}",${dataset.created_at.slice(0, 10)}`
  return [header, row, '# Mock export — portal preview only'].join('\n')
}

function buildMetadataJson(dataset: Dataset): string {
  const metadata: Record<string, unknown> = {}
  for (const key of COMMON_METADATA_KEYS) {
    metadata[key] = dataset[key]
  }
  if (Object.keys(dataset.customMetadata).length > 0) {
    metadata.customMetadata = dataset.customMetadata
  }
  metadata.dataType = dataset.dataType
  return JSON.stringify(metadata, null, 2)
}

function triggerDownload(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c
  }
  return table
})()

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function encodeUtf8(text: string): Uint8Array {
  return new TextEncoder().encode(text)
}

function u16(n: number): Uint8Array {
  const b = new Uint8Array(2)
  new DataView(b.buffer).setUint16(0, n, true)
  return b
}

function u32(n: number): Uint8Array {
  const b = new Uint8Array(4)
  new DataView(b.buffer).setUint32(0, n, true)
  return b
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, p) => sum + p.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

/** Store-method ZIP (no compression) for mock package downloads. */
function buildZip(files: { name: string; content: string }[]): Uint8Array {
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const nameBytes = encodeUtf8(file.name)
    const data = encodeUtf8(file.content)
    const checksum = crc32(data)
    const size = data.length

    const localHeader = concatBytes([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(checksum),
      u32(size),
      u32(size),
      u16(nameBytes.length),
      u16(0),
      nameBytes,
    ])

    localParts.push(localHeader, data)

    const centralHeader = concatBytes([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(checksum),
      u32(size),
      u32(size),
      u16(nameBytes.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      nameBytes,
    ])
    centralParts.push(centralHeader)

    offset += localHeader.length + data.length
  }

  const centralDir = concatBytes(centralParts)
  const endRecord = concatBytes([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralDir.length),
    u32(offset),
    u16(0),
  ])

  return concatBytes([...localParts, centralDir, endRecord])
}

function sanitizeZipFilename(title: string, datasetId: string): string {
  const base = title.replace(/[\\/:*?"<>|]+/g, '_').trim() || datasetId
  return `${base}.zip`
}

function downloadZip(filename: string, files: { name: string; content: string }[]) {
  const zipBytes = buildZip(files)
  const zipBuffer = new ArrayBuffer(zipBytes.byteLength)
  new Uint8Array(zipBuffer).set(zipBytes)
  triggerDownload(filename, new Blob([zipBuffer], { type: 'application/zip' }))
}

function toZipEntries(
  dataset: Dataset,
  files: Dataset['files'],
  includeMetadata: boolean,
): { name: string; content: string }[] {
  const csv = buildMockCsvContent(dataset)
  const entries: { name: string; content: string }[] = []

  if (includeMetadata) {
    entries.push({ name: 'metadata.json', content: buildMetadataJson(dataset) })
  }

  for (const file of files) {
    entries.push({ name: file.name, content: csv })
  }

  return entries
}

export function downloadDatasetFile(dataset: Dataset, file: Dataset['files'][number]) {
  const content = buildMockCsvContent(dataset)
  triggerDownload(file.name, new Blob([content], { type: file.type || 'text/csv' }))
}

/** 메타데이터 JSON 단독 다운로드 */
export function downloadMetadataOnly(dataset: Dataset) {
  triggerDownload(
    `${dataset.dataset_id}_metadata.json`,
    new Blob([buildMetadataJson(dataset)], { type: 'application/json' }),
  )
}

/** 메타데이터 + 원본 전체 ZIP */
export function downloadDatasetPackage(dataset: Dataset) {
  const sourceFiles =
    dataset.files.length > 0
      ? dataset.files
      : [{ name: `${dataset.dataset_id}.csv`, size: 0, type: 'text/csv' }]

  downloadZip(
    sanitizeZipFilename(dataset.title, dataset.dataset_id),
    toZipEntries(dataset, sourceFiles, true),
  )
}

/** 선택 원본 ZIP (메타데이터 포함 여부 선택) */
export function downloadSelected(
  dataset: Dataset,
  fileNames: string[],
  includeMetadata: boolean,
) {
  if (fileNames.length === 0) return

  const selected = dataset.files.filter((f) => fileNames.includes(f.name))
  if (selected.length === 0) return

  if (!includeMetadata && selected.length === 1) {
    downloadDatasetFile(dataset, selected[0])
    return
  }

  downloadZip(
    sanitizeZipFilename(dataset.title, dataset.dataset_id),
    toZipEntries(dataset, selected, includeMetadata),
  )
}
