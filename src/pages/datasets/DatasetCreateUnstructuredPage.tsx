import { Link } from 'react-router-dom'
import { Newspaper, Video } from 'lucide-react'

const SOURCES = [
  {
    to: '/datasets/new/unstructured/youtube',
    title: 'YouTube',
    description: '영상·채널 URL 또는 채널명으로 수집합니다. Shorts는 제외됩니다.',
    icon: Video,
  },
  {
    to: '/datasets/new/unstructured/naver-news',
    title: '네이버 뉴스',
    description: '검색어 기준으로 뉴스를 수집합니다.',
    icon: Newspaper,
  },
] as const

export function DatasetCreateUnstructuredPage() {
  return (
    <div className="container py-8 max-w-3xl">
      <h1 className="text-xl font-bold mb-1">비정형 데이터 수집</h1>
      <p className="text-sm text-muted-foreground mb-10">
        수집할 소스 유형을 선택하세요. 등록이 아니라 수집에 필요한 기본 정보를 입력합니다.
      </p>

      <div className="flex flex-wrap justify-center gap-8 sm:gap-12">
        {SOURCES.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex w-40 flex-col items-center gap-3 text-center sm:w-44"
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-full border bg-card shadow-sm transition-all group-hover:border-primary group-hover:bg-secondary/50 group-hover:shadow-md sm:h-32 sm:w-32">
              <Icon className="h-10 w-10 text-primary transition-transform group-hover:scale-110 sm:h-11 sm:w-11" />
            </div>
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
