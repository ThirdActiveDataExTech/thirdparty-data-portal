import type { ReactNode } from 'react'
import { CircleHelp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type StatusSectionProps = {
  title: string
  description: string
  children: ReactNode
}

export function StatusSection({ title, description, children }: StatusSectionProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-bold">{title}</CardTitle>
        <div className="flex items-start gap-2 rounded-md bg-[#E8F3FC] px-3 py-2.5 text-sm text-foreground/80">
          <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <p>{description}</p>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
