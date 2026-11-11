import { AlertTriangle, Info } from 'lucide-react'
import type { RarestToken } from '@/types/dataset'

// 검색이 질의를 어떻게 읽었는지 보여 준다.
// 최희귀어의 문서빈도가 0이면 "그 말이 색인에 전혀 없다" — 결과가 나와도
// 답이 없을 가능성이 높다(ADR-018: 벡터 점수만으로는 '결과 없음'을 판정할 수 없다).
export function SearchEvidence({ tokens, rarest, expansions = [] }: { tokens: string[]; rarest: RarestToken | null; expansions?: string[] }) {
  if (!tokens.length && !rarest) return null
  const absent = rarest?.absent
  return (
    <div
      className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${
        absent ? 'border-amber-300 bg-amber-50 text-amber-900' : 'bg-secondary/40 text-muted-foreground'
      }`}
    >
      {absent ? <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
      <div className="space-y-0.5">
        {tokens.length > 0 && (
          <p>
            형태소 분석: {tokens.map((t) => <code key={t} className="mr-1 rounded bg-background px-1">{t}</code>)}
          </p>
        )}
        {expansions.length > 0 && (
          <p>
            동의어도 함께 찾았습니다: {expansions.map((t) => <code key={t} className="mr-1 rounded bg-background px-1">{t}</code>)}
          </p>
        )}
        {rarest && (
          <p>
            가장 드문 낱말 <b>{rarest.token}</b> — 문서빈도 {rarest.df.toLocaleString()}건
            {absent && <b> · 이 말이 색인에 전혀 없습니다. 결과가 질의와 무관할 수 있습니다.</b>}
          </p>
        )}
      </div>
    </div>
  )
}
