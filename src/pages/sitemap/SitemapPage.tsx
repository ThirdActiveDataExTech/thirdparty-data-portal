import { Link } from 'react-router-dom'
import { ADMIN_NAV, NAV_ITEMS } from '@/lib/constants'

// 사이트맵 — 메뉴 구조에서 그대로 만든다(메뉴를 고치면 같이 바뀐다)
const EXTRA: [string, [string, string][]][] = [
  ['개발자·정보', [['기능 지도', '/roadmap'], ['개발자 센터', '/developer'], ['사이트맵', '/sitemap']]],
  ['정책', [['이용약관', '/policy/terms'], ['개인정보처리방침', '/policy/privacy'], ['데이터 이용 정책', '/policy/data']]],
]

export function SitemapPage() {
  return (
    <div className="container max-w-5xl py-8">
      <h1 className="mb-6 text-xl font-bold">사이트맵</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {NAV_ITEMS.map((item) => (
          <section key={item.path} className="rounded-md border bg-card p-4">
            <h2 className="mb-2 border-b pb-2 font-semibold">
              <Link to={item.children?.[0].path ?? item.path} className="hover:text-primary">{item.label}</Link>
            </h2>
            <ul className="space-y-1 text-sm">
              {(item.children ?? [{ label: item.label, path: item.path }]).map((c) => (
                <li key={c.path}><Link to={c.path} className="text-muted-foreground hover:text-primary">{c.label}</Link></li>
              ))}
            </ul>
          </section>
        ))}
        {ADMIN_NAV.map((g) => (
          <section key={g.label} className="rounded-md border border-amber-300/60 bg-card p-4">
            <h2 className="mb-2 border-b pb-2 font-semibold">관리자 · {g.label}</h2>
            <ul className="space-y-1 text-sm">
              {g.items.map((c) => <li key={c.path}><Link to={c.path} className="text-muted-foreground hover:text-primary">{c.label}</Link></li>)}
            </ul>
          </section>
        ))}
        {EXTRA.map(([title, links]) => (
          <section key={title} className="rounded-md border bg-card p-4">
            <h2 className="mb-2 border-b pb-2 font-semibold">{title}</h2>
            <ul className="space-y-1 text-sm">
              {links.map(([l, to]) => <li key={to}><Link to={to} className="text-muted-foreground hover:text-primary">{l}</Link></li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
