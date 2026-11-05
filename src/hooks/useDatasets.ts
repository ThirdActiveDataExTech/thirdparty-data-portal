import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  listDatasets,
  getDataset,
  getPortalStats,
  getDatasetItems,
  getDatasetStatus,
  getTrend,
  getRunState,
  runCollection,
  registerDataset,
  updateDataset,
  deleteDataset,
  type DatasetPatch,
  type ListDatasetsParams,
} from '@/services/datasetService'

export function useDatasetList(params: ListDatasetsParams = {}) {
  return useQuery({ queryKey: ['datasets', params], queryFn: () => listDatasets(params) })
}

export function useDataset(id: string | undefined) {
  return useQuery({ queryKey: ['dataset', id], queryFn: () => getDataset(id as string), enabled: !!id })
}

export function usePortalStats() {
  return useQuery({ queryKey: ['portal-stats'], queryFn: getPortalStats })
}

export function useDatasetItems(id: string | undefined, limit = 20) {
  return useQuery({ queryKey: ['dataset-items', id, limit], queryFn: () => getDatasetItems(id as string, limit), enabled: !!id })
}

export function useDatasetStatus(id: string | undefined) {
  return useQuery({ queryKey: ['dataset-status', id], queryFn: () => getDatasetStatus(id as string), enabled: !!id })
}

export function useTrend(id: string | undefined) {
  return useQuery({ queryKey: ['dataset-trend', id], queryFn: () => getTrend(id as string), enabled: !!id })
}

/** 수집 실행 상태 — 돌고 있으면 3초마다 다시 본다 */
export function useRunState(id: string | undefined) {
  return useQuery({
    queryKey: ['dataset-run', id],
    queryFn: () => getRunState(id as string),
    enabled: !!id,
    refetchInterval: (q) => (q.state.data?.running ? 3000 : false),
  })
}

function useInvalidateDataset() {
  const qc = useQueryClient()
  return (id?: string) => {
    qc.invalidateQueries({ queryKey: ['datasets'] })
    qc.invalidateQueries({ queryKey: ['facets'] })
    qc.invalidateQueries({ queryKey: ['portal-stats'] })
    if (id) {
      qc.invalidateQueries({ queryKey: ['dataset', id] })
      qc.invalidateQueries({ queryKey: ['dataset-status', id] })
      qc.invalidateQueries({ queryKey: ['dataset-run', id] })
      qc.invalidateQueries({ queryKey: ['dataset-trend', id] })
    }
  }
}

export function useRegisterDataset() {
  const inv = useInvalidateDataset()
  return useMutation({ mutationFn: registerDataset, onSuccess: () => inv() })
}

export function useUpdateDataset() {
  const inv = useInvalidateDataset()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: DatasetPatch }) => updateDataset(id, patch),
    onSuccess: (_, v) => inv(v.id),
  })
}

export function useDeleteDataset() {
  const inv = useInvalidateDataset()
  return useMutation({ mutationFn: deleteDataset, onSuccess: () => inv() })
}

export function useRunCollection() {
  const inv = useInvalidateDataset()
  return useMutation({ mutationFn: runCollection, onSuccess: (_, id) => inv(id) })
}
