import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getDatasetUsage, getPopular, getUsageSummary, recordView, type UsageEventType } from '@/services/usageService'

// 활용 기록 훅. 집계는 자주 바뀌지 않으므로 1분 동안 다시 묻지 않는다.
const STALE = 60_000

/**
 * 상세 화면을 열 때 조회 1건을 기록한다. 같은 화면이 떠 있는 동안 데이터셋마다 한 번만 보낸다
 * (StrictMode의 이중 effect도 ref로 거른다). 실패는 조용히 무시한다 — 기록이 화면을 방해하면 안 된다.
 * 같은 사람의 30분 내 재조회는 서버가 한 번으로 친다.
 */
export function useRecordView(datasetId: string | undefined, enabled = true) {
  const qc = useQueryClient()
  const sent = useRef<string | null>(null)
  useEffect(() => {
    if (!enabled || !datasetId || sent.current === datasetId) return
    sent.current = datasetId
    recordView(datasetId)
      .then((r) => {
        // 새로 기록됐으면 이 화면의 활용 수도 다시 읽는다
        if (r?.recorded) qc.invalidateQueries({ queryKey: ['usage', 'dataset', datasetId] })
      })
      .catch(() => {
        /* 기록 실패는 화면에 알리지 않는다 */
      })
  }, [datasetId, enabled, qc])
}

export function useDatasetUsage(datasetId: string | undefined, days = 30) {
  return useQuery({
    queryKey: ['usage', 'dataset', datasetId, days],
    queryFn: () => getDatasetUsage(datasetId as string, days),
    enabled: !!datasetId,
    staleTime: STALE,
    retry: false,
  })
}

export function usePopularDatasets(days = 30, limit = 6, eventType: UsageEventType = 'view') {
  return useQuery({
    queryKey: ['usage', 'popular', days, limit, eventType],
    queryFn: () => getPopular(days, limit, eventType),
    staleTime: STALE,
    retry: false,
  })
}

export function useUsageSummary(days = 30) {
  return useQuery({
    queryKey: ['usage', 'summary', days],
    queryFn: () => getUsageSummary(days),
    staleTime: STALE,
  })
}
