export function ComingSoonPage({ title = '준비 중입니다' }: { title?: string }) {
  return (
    <div className="container py-24 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground mt-2">해당 기능은 다음 데모에서 제공될 예정입니다.</p>
    </div>
  )
}
