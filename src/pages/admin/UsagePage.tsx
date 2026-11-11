import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Code2, Download, Eye, Info, UserRound, Users } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useUsageSummary } from '@/hooks/useUsage'
import { getAdminDownloads } from '@/services/usageService'
import { visibilityLabel } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { UsageSummary } from '@/services/usageService'
import { EmptyState, PageHead, Panel, tdCls, thCls, theadCls } from '@/pages/admin/AdminParts'

// 활용 현황 — 데이터셋 상세 조회·내려받기 기록 집계(src/api/usage.py, 관리자 전용).
// 기록 테이블이 아직 없으면 서버가 available=false와 안내 문구(note)를 준다 — 화면은 안내만 보여 준다.

const PERIODS = [7, 30, 90] as const
type Period = (typeof PERIODS)[number]

/** 차트 색 — 조회는 포털 기본색, 내려받기는 주황(색각 이상 대비 검증: dataviz validate_palette) */
const VIEW_COLOR = 'hsl(var(--primary))'
const DOWNLOAD_COLOR = '#eb6834'

const DOWNLOAD_DETAIL: Record<string, string> = { package: '패키지', jsonld: 'JSON-LD', hf: '허깅페이스 형식', csv: '아이템 CSV', bundle: '묶음 패키지' }

/** 서버와 같은 기준(Asia/Seoul)의 YYYY-MM-DD */
const kstDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })

export function UsagePage() {
  const [days, setDays] = useState<Period>(30)
  const q = useUsageSummary(days)
  const data = q.data

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <PageHead
        title="활용 현황"
        desc="데이터셋 상세 조회와 내려받기 기록을 기간별로 집계합니다. 같은 사람이 30분 안에 다시 본 것은 한 번으로 셉니다."
        right={<PeriodPicker value={days} onChange={setDays} />}
      />

      {q.isLoading ? (
        <EmptyState>불러오는 중...</EmptyState>
      ) : q.isError ? (
        <EmptyState>활용 현황을 불러오지 못했습니다: {(q.error as Error).message}</EmptyState>
      ) : !data?.available ? (
        <div className="surface flex items-start gap-3 p-5 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="font-semibold">{data?.note || '활용 기록 기능이 아직 준비되지 않았습니다.'}</p>
            <p className="mt-1 text-muted-foreground">
              기록 저장소가 준비되면 조회·내려받기 수와 일별 추이가 이 화면에 표시됩니다.
            </p>
          </div>
        </div>
      ) : (
        <SummaryBody data={data} days={days} />
      )}

      <p className="text-[11px] text-muted-foreground">
        활용 기록에는 시각·대상 데이터셋·이벤트 종류와 로그인 아이디(비로그인은 탭별 임의 식별자의 해시)만 남깁니다. IP 주소·브라우저 정보·검색어는 남기지 않습니다.{' '}
        <Link to="/policy/privacy" className="text-primary hover:underline">개인정보 안내</Link>
      </p>
    </div>
  )
}

function PeriodPicker({ value, onChange }: { value: Period; onChange: (v: Period) => void }) {
  return (
    <div role="group" aria-label="집계 기간" className="inline-flex rounded-lg border bg-card p-0.5 text-sm shadow-sm">
      {PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={value === p}
          onClick={() => onChange(p)}
          className={cn(
            'rounded-md px-3 py-1 text-muted-foreground transition-colors hover:text-foreground',
            value === p && 'bg-primary font-medium text-primary-foreground hover:text-primary-foreground',
          )}
        >
          {p}일
        </button>
      ))}
    </div>
  )
}

function SummaryBody({ data, days }: { data: UsageSummary; days: number }) {
  const views = data.by_type.filter((r) => r.event_type === 'view').reduce((a, r) => a + (r.events ?? 0), 0)
  const dl = data.by_type.filter((r) => r.event_type === 'download')
  const downloads = dl.reduce((a, r) => a + (r.events ?? 0), 0)
  const dlDetail = dl
    .filter((r) => r.events)
    .map((r) => `${DOWNLOAD_DETAIL[r.detail ?? ''] ?? r.detail ?? '기타'} ${r.events.toLocaleString()}`)
    .join(' · ')
  const empty = views + downloads === 0

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={<Eye className="h-4 w-4" />} label="조회 수" value={views} unit="회" note="데이터셋 상세 화면을 연 횟수입니다" />
        <Tile icon={<Download className="h-4 w-4" />} label="내려받기 수" value={downloads} unit="회" note={dlDetail || '패키지·JSON-LD·허깅페이스 형식 내려받기 합계입니다'} />
        <Tile icon={<UserRound className="h-4 w-4" />} label="로그인 사용자 수" value={data.visitors.logged_in} unit="명" note="기간 중 기록이 있는 로그인 계정 수입니다" />
        <Tile icon={<Users className="h-4 w-4" />} label="비로그인 방문 수" value={data.visitors.anonymous_sessions} unit="건" note="브라우저 탭 기준이라 실제 사람 수와 다를 수 있습니다" />
      </div>

      <Panel title="일별 추이" desc={`최근 ${days}일의 조회·내려받기 수입니다. 막대에 마우스를 올리면 날짜별 수치가 보입니다.`}>
        {empty ? <EmptyState>아직 활용 기록이 없습니다.</EmptyState> : <DailyBars daily={data.daily} days={days} />}
      </Panel>

      <Panel title="많이 활용된 데이터셋" desc="조회 수가 많은 순으로 최대 20개를 보여 줍니다.">
        {!data.top.length ? (
          <EmptyState>아직 활용 기록이 없습니다.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className={theadCls}>
                <tr>
                  <th className={cn(thCls, 'w-10 text-right')}>순위</th>
                  <th className={thCls}>제목</th>
                  <th className={thCls}>공개 범위</th>
                  <th className={cn(thCls, 'text-right')}>조회</th>
                  <th className={cn(thCls, 'text-right')}>내려받기</th>
                </tr>
              </thead>
              <tbody>
                {data.top.map((r, i) => (
                  <tr key={r.dataset_id} className="border-t">
                    <td className={cn(tdCls, 'text-right tabular-nums text-muted-foreground')}>{i + 1}</td>
                    <td className={tdCls}>
                      <Link to={`/admin/datasets/${encodeURIComponent(r.dataset_id)}`} className="hover:text-primary">{r.title || r.dataset_id}</Link>
                    </td>
                    <td className={cn(tdCls, 'whitespace-nowrap text-xs')} title={r.visibility ?? ''}>{visibilityLabel(r.visibility)}</td>
                    <td className={cn(tdCls, 'text-right tabular-nums')}>{(r.views ?? 0).toLocaleString()}</td>
                    <td className={cn(tdCls, 'text-right tabular-nums')}>{(r.downloads ?? 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <ApiCalls api={data.api} days={days} />
      <DownloadsPanel days={days} />
    </>
  )
}

/** 건별 내려받기 내역 — 언제·무엇을·어떤 형식으로·누가(로그인 계정 / 비로그인 / API 직접 호출) */
function DownloadsPanel({ days }: { days: number }) {
  const { data } = useQuery({ queryKey: ['admin-downloads', days], queryFn: () => getAdminDownloads(days) })
  return (
    <Panel title="내려받기 내역" desc={`최근 ${days}일 내려받기를 건별로 보여 줍니다(최대 200건). 비로그인은 사람을 특정할 수 없어 '비로그인'으로만 표시합니다.`}>
      {!data?.items.length ? <EmptyState>{data ? '내려받기 기록이 없습니다.' : '불러오는 중...'}</EmptyState> : (
        <div className="max-h-96 overflow-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className={theadCls}><tr>
              <th className={thCls}>시각</th><th className={thCls}>데이터셋</th><th className={thCls}>형식</th><th className={thCls}>누가</th>
            </tr></thead>
            <tbody>{data.items.map((d, i) => (
              <tr key={i} className="border-t">
                <td className={cn(tdCls, 'whitespace-nowrap tabular-nums')}>{d.at.slice(0, 16).replace('T', ' ')}</td>
                <td className={tdCls}><Link to={`/admin/datasets/${encodeURIComponent(d.dataset_id)}`} className="hover:text-primary">{d.title ?? d.dataset_id}</Link></td>
                <td className={cn(tdCls, 'whitespace-nowrap')}>{d.format}</td>
                <td className={cn(tdCls, 'whitespace-nowrap text-xs')}>{d.who}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

/** 포털 밖 API 직접 호출 — 누구인지 몰라 위 수치(사람 기준)와 섞지 않고 호출 건수로 따로 보여 준다 */
function ApiCalls({ api, days }: { api: UsageSummary['api']; days: number }) {
  const detail = api.by_detail
    .filter((r) => r.events)
    .map((r) => `${DOWNLOAD_DETAIL[r.detail ?? ''] ?? r.detail ?? '기타'} ${r.events.toLocaleString()}`)
    .join(' · ')
  return (
    <Panel
      title={<span className="inline-flex items-center gap-1.5"><Code2 className="h-4 w-4 text-primary" aria-hidden />API 직접 호출</span>}
      desc={`최근 ${days}일 동안 로그인이나 포털 화면 없이 API로 직접 내려받은 호출 수입니다. 누구인지 알 수 없어 반복 호출도 모두 세며, 위의 조회·내려받기 수에는 넣지 않습니다.`}
    >
      {api.events === 0 ? (
        <EmptyState>아직 API 직접 호출 기록이 없습니다.</EmptyState>
      ) : (
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm">
          <p>
            호출 <span className="font-num text-xl font-bold">{api.events.toLocaleString()}</span>
            <span className="ml-0.5 text-muted-foreground">회</span>
          </p>
          <p>
            데이터셋 <span className="font-num text-xl font-bold">{api.datasets.toLocaleString()}</span>
            <span className="ml-0.5 text-muted-foreground">개</span>
          </p>
          {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
        </div>
      )}
    </Panel>
  )
}

function Tile({ icon, label, value, unit, note }: { icon: ReactNode; label: string; value: number; unit: string; note: string }) {
  return (
    <div className="surface p-4">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 flex items-baseline gap-1">
        <span className="font-num text-2xl font-bold tracking-tight">{value.toLocaleString()}</span>
        <span className="text-sm text-muted-foreground">{unit}</span>
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">{note}</p>
    </div>
  )
}

/**
 * 일별 막대(조회 위에 내려받기를 쌓는다). 오늘까지 정확히 N일을 0으로 채워 두고 서버 값을 더한다.
 * 서버 집계 창(now - N일)의 가장 이른 날은 N일 창 밖이라 막대에서 뺀다(요약 타일 합계와 약간 다를 수 있다).
 */
function DailyBars({ daily, days }: { daily: UsageSummary['daily']; days: number }) {
  const rows = useMemo(() => {
    const byDay = new Map<string, { view: number; download: number }>()
    const now = Date.now()
    for (let i = days - 1; i >= 0; i--) byDay.set(kstDay.format(new Date(now - i * 86_400_000)), { view: 0, download: 0 })
    for (const d of daily) {
      const cur = d?.day ? byDay.get(d.day) : undefined
      if (!cur) continue // N일 창 밖의 날짜는 버린다
      if (d.event_type === 'view') cur.view += d.count ?? 0
      else if (d.event_type === 'download') cur.download += d.count ?? 0
    }
    return [...byDay.entries()].map(([day, v]) => ({ day, ...v }))
  }, [daily, days])

  const max = Math.max(1, ...rows.map((r) => r.view + r.download))
  const ticks = [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]].filter(Boolean)

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-xs text-muted-foreground">
        <Legend color={VIEW_COLOR} label="조회" />
        <Legend color={DOWNLOAD_COLOR} label="내려받기" />
        <span className="ml-auto">최대 하루 {max.toLocaleString()}건</span>
      </div>
      <div className="flex h-40 items-end gap-px border-b border-border" role="img" aria-label={`최근 ${days}일 일별 조회·내려받기 막대 그래프`}>
        {rows.map((r) => {
          const total = r.view + r.download
          return (
            <div
              key={r.day}
              className="group relative flex h-full min-w-0 flex-1 flex-col justify-end rounded-t-sm hover:bg-muted/60"
              title={`${r.day} · 조회 ${r.view.toLocaleString()} · 내려받기 ${r.download.toLocaleString()}`}
            >
              {total > 0 && (
                <div className="mx-auto flex w-full max-w-[18px] flex-col gap-px overflow-hidden rounded-t" style={{ height: `${(total / max) * 100}%` }}>
                  {r.download > 0 && <div style={{ flexGrow: r.download, backgroundColor: DOWNLOAD_COLOR }} />}
                  {r.view > 0 && <div style={{ flexGrow: r.view, backgroundColor: VIEW_COLOR }} />}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-muted-foreground">
        {ticks.map((t, i) => <span key={`${t.day}-${i}`}>{t.day.slice(5)}</span>)}
      </div>
      <details className="mt-3 text-xs">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">표로 보기</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-md border">
          <table className="w-full">
            <thead className={theadCls}>
              <tr>
                <th className={thCls}>날짜</th>
                <th className={cn(thCls, 'text-right')}>조회</th>
                <th className={cn(thCls, 'text-right')}>내려받기</th>
              </tr>
            </thead>
            <tbody>
              {rows.filter((r) => r.view + r.download > 0).map((r) => (
                <tr key={r.day} className="border-t">
                  <td className={cn(tdCls, 'tabular-nums')}>{r.day}</td>
                  <td className={cn(tdCls, 'text-right tabular-nums')}>{r.view.toLocaleString()}</td>
                  <td className={cn(tdCls, 'text-right tabular-nums')}>{r.download.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </span>
  )
}
