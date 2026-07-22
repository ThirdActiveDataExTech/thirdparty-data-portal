import { StatusSection } from '@/components/status/StatusSection'
import { CategoryBarChart } from '@/components/status/CategoryBarChart'
import { PlatformBubbleChart } from '@/components/status/PlatformBubbleChart'
import { PopularDatasetsTable } from '@/components/status/PopularDatasetsTable'
import {
  CATEGORY_STATUS,
  PLATFORM_STATUS,
  POPULAR_DATASETS,
} from '@/data/seedStatus'

export function DatasetStatusPage() {
  return (
    <div className="container max-w-4xl space-y-8 py-8">
      <div>
        <h1 className="text-xl font-bold">데이터셋 현황</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          카테고리·플랫폼별 연계 현황과 인기 데이터셋을 확인합니다
        </p>
      </div>

      <StatusSection
        title="데이터 분류별 연계 현황"
        description="써드아이와 연계된 데이터 분류별 데이터의 현황이 표출됩니다."
      >
        <CategoryBarChart data={CATEGORY_STATUS} />
      </StatusSection>

      <StatusSection
        title="플랫폼별 연계 현황"
        description="써드아이와 연계된 플랫폼별 데이터의 현황이 표출됩니다."
      >
        <PlatformBubbleChart data={PLATFORM_STATUS} />
      </StatusSection>

      <StatusSection
        title="인기 데이터 셋"
        description="최근 7일간 많이 조회된 데이터가 표출됩니다."
      >
        <PopularDatasetsTable data={POPULAR_DATASETS} />
      </StatusSection>
    </div>
  )
}
