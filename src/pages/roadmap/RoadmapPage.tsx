import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { FEATURES, ORGS, STATUS_LABEL, TASKS, type FeatureStatus } from '@/lib/features'

// 기능 지도 — 연구개발계획서 과업 전부를 화면 기능으로 펼친 것. 빠진 것을 한 화면에서 본다.
export function RoadmapPage() {
  const [status, setStatus] = useState<FeatureStatus | ''>('')
  const [task, setTask] = useState('')
  const [org, setOrg] = useState('')
  const orgOf = (o?: string) => o ?? '모비젠'
  const list = FEATURES.filter((f) => (!status || f.status === status) && (!task || f.task === task) && (!org || orgOf(f.org).includes(org)))
  const count = (s: FeatureStatus) => FEATURES.filter((f) => f.status === s).length
  const color: Record<FeatureStatus, string> = { ready: 'bg-emerald-500', partial: 'bg-amber-400', planned: 'bg-slate-300' }
  const byTask = Object.keys(TASKS).map((t) => ({ t, list: FEATURES.filter((f) => f.task === t) })).filter((x) => x.list.length)

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <div>
        <h1 className="text-xl font-bold">기능 지도</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          연구개발계획서 전 기관 과업 + 참고 포털 + 웹 포털 기본 기능을 화면 기능으로 펼친 것 · 전체 {FEATURES.length}개 — 구현됨 {count('ready')} · 일부 {count('partial')} · 미구현 {count('planned')}
        </p>
      </div>

      <div className="flex h-3 overflow-hidden rounded">
        {(['ready', 'partial', 'planned'] as FeatureStatus[]).map((s) => (
          <div key={s} className={color[s]} style={{ width: `${(count(s) / FEATURES.length) * 100}%` }} title={`${STATUS_LABEL[s]} ${count(s)}`} />
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {byTask.map(({ t, list }) => (
          <button key={t} onClick={() => setTask(task === t ? '' : t)}
            className={`rounded-md border p-3 text-left text-sm transition-colors ${task === t ? 'border-primary bg-primary/5' : 'bg-card hover:border-primary/40'}`}>
            <div className="flex items-center justify-between"><b>{t}</b><span className="text-xs text-muted-foreground">{list.length}</span></div>
            <p className="text-xs text-muted-foreground">{TASKS[t]}</p>
            <div className="mt-2 flex h-1.5 overflow-hidden rounded bg-secondary">
              {(['ready', 'partial', 'planned'] as FeatureStatus[]).map((s) => (
                <div key={s} className={color[s]} style={{ width: `${(list.filter((f) => f.status === s).length / list.length) * 100}%` }} />
              ))}
            </div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <select className="rounded-full border bg-background px-3 py-1" value={org} onChange={(e) => setOrg(e.target.value)} aria-label="기관">
          <option value="">모든 기관</option>
          {ORGS.map((o) => <option key={o} value={o}>{o} ({FEATURES.filter((f) => orgOf(f.org).includes(o)).length})</option>)}
        </select>
        {(['', 'ready', 'partial', 'planned'] as const).map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`rounded-full border px-3 py-1 ${status === s ? 'border-primary bg-primary text-primary-foreground' : ''}`}>
            {s ? STATUS_LABEL[s] : '전체'}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>{['과업', '기관', '기능', '상태', '화면', '설명 · 빠진 것 · 막힌 것'].map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {list.map((f) => (
              <tr key={f.id} className="border-t align-top">
                <td className="whitespace-nowrap px-3 py-2"><Badge variant="secondary">{f.task}</Badge></td>
                <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">{orgOf(f.org)}</td>
                <td className="px-3 py-2 font-medium">{f.label}</td>
                <td className="whitespace-nowrap px-3 py-2">
                  <span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${color[f.status]}`} />{STATUS_LABEL[f.status]}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-xs">
                  {f.screen.startsWith('/') && !f.screen.includes(':') ? <Link to={f.screen} className="text-primary hover:underline">{f.screen}</Link> : <span className="text-muted-foreground">{f.screen}</span>}
                </td>
                <td className="px-3 py-2 text-muted-foreground">{f.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
