import { Link } from 'react-router-dom'
import { Heart, History } from 'lucide-react'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import { useFavorites } from '@/hooks/useFavorites'
import { DATA_TYPE_LABEL, toDataType } from '@/types/dataset'
import { PlannedSection } from '@/components/common/NotReady'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MyDatasetsPanel } from '@/pages/my/MyDatasetsPanel'
import { MyDownloads } from '@/pages/my/MyDownloads'

// My Catalog (참고: 모비젠 DATA CATALOG)
//  - 내가 등록한 데이터: 서버(/v1/my) — 수집 현황·실패 안내·분류 확정. 사용자는 시제품 사용자(로그인 전)
//  - 최근 본·관심 데이터: 계정이 없어서 이 브라우저에 저장된다.
export function MyCatalogPage() {
  const recent = useRecentlyViewed()
  const fav = useFavorites()
  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <div>
        <h1 className="text-xl font-bold">My Catalog</h1>
        <p className="mt-1 text-sm text-muted-foreground">내가 등록한 데이터의 수집 현황과 분류, 최근 본 데이터와 관심 데이터를 확인할 수 있습니다.</p>
      </div>
      <Tabs defaultValue="mine">
        <TabsList>
          <TabsTrigger value="mine">내가 등록한 데이터</TabsTrigger>
          <TabsTrigger value="viewed">최근 본·관심 데이터</TabsTrigger>
          <TabsTrigger value="downloads">내려받기 내역</TabsTrigger>
        </TabsList>
        <TabsContent value="downloads" className="mt-4">
          <MyDownloads />
        </TabsContent>
        <TabsContent value="mine" className="mt-4">
          <MyDatasetsPanel />
        </TabsContent>
        <TabsContent value="viewed" className="mt-4 space-y-6">
          <p className="text-xs text-muted-foreground">최근 본 데이터와 관심 데이터는 이 브라우저에만 저장됩니다.</p>
          <div className="grid gap-4 md:grid-cols-2">
            <List title="최근 본 데이터" icon={<History className="h-4 w-4" />} items={recent.items} onClear={recent.clear} empty="최근에 본 데이터셋이 없습니다." />
            <List title="관심 데이터" icon={<Heart className="h-4 w-4" />} items={fav.items} empty="데이터셋 상세 화면의 ♡ 관심 버튼으로 담을 수 있습니다." />
          </div>
        </TabsContent>
      </Tabs>
      <section className="space-y-2 border-t pt-5 opacity-80" aria-label="준비 중인 기능">
        <h2 className="text-xs font-medium text-muted-foreground">준비 중인 기능</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <PlannedSection feature="my.requests" />
          <PlannedSection feature="my.reviews" />
        </div>
      </section>
    </div>
  )
}

function List({ title, icon, items, empty, onClear }: { title: string; icon: React.ReactNode; items: { dataset_id: string; title: string; dataType: string }[]; empty: string; onClear?: () => void }) {
  return (
    <section className="rounded-md border bg-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 font-semibold">{icon}{title} <span className="text-xs font-normal text-muted-foreground">({items.length})</span></h2>
        {onClear && items.length > 0 && <button onClick={onClear} className="text-xs text-muted-foreground hover:text-foreground">지우기</button>}
      </div>
      {!items.length ? <p className="text-sm text-muted-foreground">{empty}</p> : (
        <ul className="divide-y">
          {items.map((r) => (
            <li key={r.dataset_id} className="flex items-center justify-between py-2">
              <Link to={`/catalog/${encodeURIComponent(r.dataset_id)}`} className="text-sm hover:text-primary">{r.title}</Link>
              <span className="text-xs text-muted-foreground">{DATA_TYPE_LABEL[toDataType(r.dataType)]}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
