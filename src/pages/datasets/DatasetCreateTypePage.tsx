import { Link } from 'react-router-dom'
import { FileSpreadsheet, FileText } from 'lucide-react'

const OPTIONS = [
  {
    to: '/admin/datasets/new/unstructured',
    title: '비정형데이터',
    description: 'YouTube, 뉴스, 블로그, 쇼핑, 페르소나 등 외부 원천에서 수집합니다(3rd party).',
    icon: FileText,
  },
  {
    to: '/admin/datasets/new/structured',
    title: '정형데이터',
    description: '기관이 직접 보유한 정형 데이터(1st party)의 메타데이터(JSON)와 원본 파일을 올립니다.',
    icon: FileSpreadsheet,
  },
] as const

export function DatasetCreateTypePage() {
  return (
    <div className="container py-8 max-w-3xl">
      <h1 className="text-xl font-bold mb-1">데이터셋 추가</h1>
      <p className="text-sm text-muted-foreground mb-8">
        등록할 데이터셋의 유형을 선택해 주세요.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {OPTIONS.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col gap-3 rounded-lg border bg-card p-6 transition-colors hover:border-primary hover:bg-secondary/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
