import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  listDatasets,
  getDataset,
  createDataset,
  updateDataset,
  deleteDataset,
  getPortalStats,
  getDatasetItems,
  getDatasetStatus,
  type ListDatasetsParams,
} from '@/services/datasetService'
import type { Dataset } from '@/types/dataset'

export function useDatasetList(params: ListDatasetsParams = {}) {
  return useQuery({
    queryKey: ['datasets', params],
    queryFn: () => listDatasets(params),
  })
}

export function useDataset(id: string | undefined) {
  return useQuery({
    queryKey: ['dataset', id],
    queryFn: () => getDataset(id as string),
    enabled: !!id,
  })
}

export function usePortalStats() {
  return useQuery({
    queryKey: ['portal-stats'],
    queryFn: getPortalStats,
  })
}

export function useCreateDataset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createDataset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] })
    },
  })
}

export function useUpdateDataset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Dataset> }) => updateDataset(id, patch),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] })
      queryClient.invalidateQueries({ queryKey: ['dataset', variables.id] })
    },
  })
}

export function useDeleteDataset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDataset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] })
    },
  })
}

export function useDatasetItems(id: string | undefined, limit = 20) {
  return useQuery({
    queryKey: ['dataset-items', id, limit],
    queryFn: () => getDatasetItems(id as string, limit),
    enabled: !!id,
  })
}

export function useDatasetStatus(id: string | undefined) {
  return useQuery({
    queryKey: ['dataset-status', id],
    queryFn: () => getDatasetStatus(id as string),
    enabled: !!id,
  })
}
