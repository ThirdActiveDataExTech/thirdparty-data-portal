import { Link } from 'react-router-dom'
import { seedCatalog } from '@/data/seedCatalog'

// 메인 화면 전용 카탈로그 섹션 (검색 페이지의 카탈로그와는 별개 — 검색 페이지에서는 제거됨)
export function DataCatalog() {
  return (
    <section className="bg-secondary/40 py-12">
      <div className="container">
        <h2 className="text-xl font-bold text-center mb-6">데이터 카탈로그</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 max-w-4xl mx-auto">
          {seedCatalog.map((cat) => (
            <Link
              key={cat.id}
              to={`/search?subject=${encodeURIComponent(cat.name)}`}
              className="rounded-xl border bg-card p-4 text-center hover:border-primary/50 transition-colors"
            >
              <p className="font-semibold text-sm">{cat.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{cat.subthemes.join(' · ')}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
