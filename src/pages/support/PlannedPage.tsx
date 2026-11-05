import { PlannedSection } from '@/components/common/NotReady'

// 백엔드가 아직 없는 화면. 무엇이 들어올 자리인지와 왜 없는지를 보여 준다.
export function PlannedPage({ title, desc, features }: { title: string; desc: string; features: string[] }) {
  return (
    <div className="container max-w-5xl space-y-5 py-8">
      <div>
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="grid gap-3">{features.map((f) => <PlannedSection key={f} feature={f} />)}</div>
    </div>
  )
}
