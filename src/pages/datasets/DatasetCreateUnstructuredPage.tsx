import { Link } from 'react-router-dom'
import { Newspaper, Video, PenLine, ShoppingBag, Users, Plug } from 'lucide-react'
import { useNotReady } from '@/components/common/NotReady'

// 백엔드(scripts/register_dataset.py)가 실제로 지원하는 원천 5종 + 새 원천 연결(A1 어댑터).
// 입력 화면이 있는 것은 이동하고, 없는 것은 미구현 팝업으로 알린다.
const SOURCES = [
  { to: '/admin/datasets/new/unstructured/video', title: 'YouTube', description: '채널·영상 URL로 수집합니다(Shorts 제외)', icon: Video },
  { to: '/admin/datasets/new/unstructured/naver-news', title: '네이버 뉴스', description: '검색어로 뉴스를 수집합니다', icon: Newspaper },
  { to: '/admin/datasets/new/unstructured/blog', title: '네이버 블로그', description: '검색어로 블로그 글을 수집합니다', icon: PenLine },
  { to: '/admin/datasets/new/unstructured/shopping_insight', title: '쇼핑인사이트', description: '네이버 쇼핑 카테고리별 검색 추이를 수집합니다(소급 가능)', icon: ShoppingBag },
  { to: '/admin/datasets/new/unstructured/persona_insight', title: '페르소나인사이트', description: '카테고리별 성별·연령 구매층을 수집합니다', icon: Users },
  { feature: 'manage.registerAdapter', title: '새 원천 연결', description: 'REST/JSON 원천을 설정 파일(스펙)로 연결합니다', icon: Plug },
] as const

export function DatasetCreateUnstructuredPage() {
  const notReady = useNotReady()
  return (
    <div className="container max-w-4xl py-8">
      <h1 className="mb-1 text-xl font-bold">비정형 데이터 수집</h1>
      <p className="mb-10 text-sm text-muted-foreground">
        수집할 원천을 선택해 주세요. 다음 화면에서 수집에 필요한 기본 정보를 입력합니다.
      </p>

      <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
        {SOURCES.map((s) => {
          const Icon = s.icon
          const body = (
            <>
              <div className="flex h-24 w-24 items-center justify-center rounded-full border bg-card shadow-sm transition-all group-hover:border-primary group-hover:bg-secondary/50 group-hover:shadow-md">
                <Icon className="h-9 w-9 text-primary transition-transform group-hover:scale-110" />
              </div>
              <div>
                <h2 className="font-semibold">
                  {s.title}
                  {'feature' in s && (
                    <span className="ml-1 rounded bg-accent/20 px-1 text-[10px] font-medium text-amber-700">준비중</span>
                  )}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            </>
          )
          return 'to' in s ? (
            <Link key={s.title} to={s.to} className="group flex flex-col items-center gap-3 text-center">
              {body}
            </Link>
          ) : (
            <button key={s.title} type="button" onClick={() => notReady(s.feature)}
              className="group flex flex-col items-center gap-3 text-center">
              {body}
            </button>
          )
        })}
      </div>
    </div>
  )
}
