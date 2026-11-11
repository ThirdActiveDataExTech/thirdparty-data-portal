import { Info } from 'lucide-react'
import { Panel } from '@/pages/admin/AdminParts'

/**
 * 통계 포털 연합(SDMX) — 와이즈넛 연계 예정 안내만 보여 준다(2026-11-11 결정).
 *
 * SDMX 통계표 수집·적재는 와이즈넛이 맡는다. 우리 쪽에서도 받아 오면 같은 통계표가 다른 ID로 두 번 들어가
 * 카탈로그가 중복된다. 모비젠 몫(계획서 3차년도 "SDMX 통합 탐색")은 와이즈넛이 적재한 통계표가
 * 우리 통합 검색에 함께 나오게 하는 것이다. 백엔드의 SDMX 수집 코드(src/federation/sdmx.py)는 예비로 남겨 둔다.
 */
export function SdmxPanel() {
  return (
    <Panel title="통계 포털 연합 (SDMX)" desc="OECD·Eurostat 같은 통계작성기구의 통계표를 포털 검색에 합칩니다.">
      <div className="flex gap-3 rounded-md border border-dashed bg-muted/30 p-4 text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        <div className="space-y-1">
          <p className="font-medium">와이즈넛 연계 예정입니다</p>
          <p className="text-muted-foreground">
            SDMX 통계표 수집과 적재는 와이즈넛이 맡습니다. 적재가 시작되면 이 포털의 데이터 검색에서
            내부 데이터·외부 포털 데이터와 함께 찾을 수 있습니다.
          </p>
        </div>
      </div>
    </Panel>
  )
}
