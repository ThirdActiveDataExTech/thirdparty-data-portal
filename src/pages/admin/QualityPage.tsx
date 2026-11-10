import { PlannedSection } from '@/components/common/NotReady'
import { PageHead } from '@/pages/admin/AdminParts'

export function QualityPage() {
  return (
    <div className="container max-w-5xl space-y-5 py-8">
      <PageHead title="품질·배포" desc="품질·거버넌스 지표와 실증 환경을 관리합니다. 아직 서버 기능이 구현되지 않은 영역입니다." />
      <div className="grid gap-3 md:grid-cols-2">
        <PlannedSection feature="admin.quality" />
        <PlannedSection feature="admin.deploy" />
        <PlannedSection feature="search.synonym" title="카탈로그 동의어 사전" />
        <PlannedSection feature="catalog.standard" />
        <PlannedSection feature="w3.verify" />
        <PlannedSection feature="k1.policy" />
        <PlannedSection feature="adm.fusion" />
        <PlannedSection feature="k4.monitor" />
        <PlannedSection feature="exp.standard" />
      </div>
    </div>
  )
}
