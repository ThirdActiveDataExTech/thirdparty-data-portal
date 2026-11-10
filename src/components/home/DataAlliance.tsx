import { SectionHeading } from '@/components/common/SectionHeading'
// 참여 기관 — 이름은 하단(Footer)의 표기와 같게 맞춘다
const PARTNERS = ['모비젠', '와이즈넛', '케이웨어', '한국클라우드컴퓨팅연구조합', 'SBSi', '연세대학교 산학협력단']

export function DataAlliance() {
  return (
    <section className="container py-16">
      <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8 items-center">
        <div>
          <SectionHeading className="mb-3" eyebrow="Data alliance" title="함께 만드는 기관" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            ThirdEye는 공공·민간 데이터 파트너와 협력하여 신뢰할 수 있는 데이터를 제공합니다.
            데이터 표준화와 상호운용성을 함께 만들어 가는 기관을 소개합니다.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PARTNERS.map((name) => (
            <div key={name} className="surface surface-hover flex min-h-[64px] items-center gap-3 px-4 py-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/15 to-indigo-500/15 text-sm font-bold text-primary" aria-hidden>
                {name.slice(0, 1)}
              </span>
              <p className="min-w-0 text-sm font-medium leading-snug break-keep">{name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
