import type { Dataset } from '@/types/dataset'
import { seedDatasets } from '@/data/seedDatasets'

// In-memory store — 새로고침 시 초기화된다 (데모 목적).
let datasets: Dataset[] = [...seedDatasets]

export function delay<T>(value: T, ms = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export const mockStore = {
  getAll(): Dataset[] {
    return datasets
  },
  getById(datasetId: string): Dataset | undefined {
    return datasets.find((d) => d.dataset_id === datasetId)
  },
  create(dataset: Dataset): Dataset {
    datasets = [dataset, ...datasets]
    return dataset
  },
  update(datasetId: string, patch: Partial<Dataset>): Dataset | undefined {
    let updated: Dataset | undefined
    datasets = datasets.map((d) => {
      if (d.dataset_id === datasetId) {
        updated = { ...d, ...patch, updated_at: new Date().toISOString() }
        return updated
      }
      return d
    })
    return updated
  },
  remove(datasetId: string): void {
    datasets = datasets.filter((d) => d.dataset_id !== datasetId)
  },
}
