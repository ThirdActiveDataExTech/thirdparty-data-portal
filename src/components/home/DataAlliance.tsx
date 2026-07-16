import { seedPartners } from '@/data/seedPartners'

export function DataAlliance() {
  return (
    <section className="container py-14">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="text-xl font-bold mb-3">데이터 얼라이언스</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            ThirdEye는 공공·민간 데이터 파트너와 협력하여 신뢰할 수 있는 데이터를 제공합니다.
            데이터 표준화와 상호운용성을 함께 만들어가는 파트너들을 소개합니다.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {seedPartners.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-center rounded-md border bg-card h-16 text-xs text-center text-muted-foreground px-2"
            >
              {p.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
