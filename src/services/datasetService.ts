import type { Dataset, PortalStats } from '@/types/dataset'
import { mockStore, delay } from '@/services/mockStore'
import { mockEmbedding } from '@/lib/embedding'

export interface ListDatasetsParams {
  keyword?: string
  publisher?: string
  sort?: 'title' | 'created_at' | 'updated_at'
  limit?: number
  page?: number
  pageSize?: number
}

export async function listDatasets(params: ListDatasetsParams = {}) {
  let items = mockStore.getAll()

  if (params.publisher) {
    items = items.filter((d) => d.publisher === params.publisher)
  }
  if (params.keyword) {
    const kw = params.keyword.toLowerCase()
    items = items.filter(
      (d) =>
        d.title.toLowerCase().includes(kw) || d.description.toLowerCase().includes(kw)
    )
  }
  if (params.sort) {
    items = [...items].sort((a, b) => (a[params.sort!] > b[params.sort!] ? -1 : 1))
  }
  if (params.limit) {
    items = items.slice(0, params.limit)
  }

  const pageSize = params.pageSize ?? 10
  const page = params.page ?? 1
  const total = items.length
  const paged = params.pageSize
    ? items.slice((page - 1) * pageSize, page * pageSize)
    : items

  return delay({ items: paged, total })
}

export async function getDataset(datasetId: string) {
  return delay(mockStore.getById(datasetId) ?? null)
}

export async function createDataset(
  data: Omit<Dataset, 'dataset_id' | 'embeddingVector' | 'created_at' | 'updated_at'>
) {
  const now = new Date().toISOString()
  const dataset: Dataset = {
    ...data,
    dataset_id: `ds-${Date.now()}`,
    embeddingVector: mockEmbedding(
      `${data.title} ${data.description} ${data.subjects.join(' ')} ${data.keywords.join(' ')}`
    ),
    created_at: now,
    updated_at: now,
  }
  return delay(mockStore.create(dataset), 500)
}

export async function updateDataset(datasetId: string, patch: Partial<Dataset>) {
  return delay(mockStore.update(datasetId, patch), 500)
}

export async function deleteDataset(datasetId: string) {
  mockStore.remove(datasetId)
  return delay(true, 300)
}

export async function getPortalStats(): Promise<PortalStats> {
  const items = mockStore.getAll()
  return delay({
    totalData: items.length * 124,
    totalDatasets: items.length,
    totalServices: 48,
  })
}
