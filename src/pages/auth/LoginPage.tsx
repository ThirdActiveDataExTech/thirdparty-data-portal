import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle, ArrowRight, Building2, Eye, EyeOff, FolderUp, Loader2, Lock, LogIn, LogOut, ShieldCheck, User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/api'
import { hasHangul, toKeys } from '@/lib/hangulKeys'

// 시제품 로그인 (metadata-ingestion ADR-021) — 케이웨어 K4 인증이 오면 대체한다.
// 회원가입·비밀번호 찾기는 만들지 않는다(K4 몫). 계정은 서버 관리자가 정한 임시 계정뿐이다.

/** 다른 사이트로 튕기지 않게 — 같은 사이트 경로만 받는다 */
function safeNext(v: string | null): string {
  return v && v.startsWith('/') && !v.startsWith('//') ? v : '/'
}

/** 화면에 보여 줄 실패 사유. 서버 문구를 쓰되, 연결 자체가 안 되면 따로 안내한다 */
function failMessage(err: unknown): { text: string; hint?: string } {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      return { text: err.message, hint: 'Caps Lock이 켜져 있지 않은지, 영문 입력 상태인지 확인해 주세요.' }
    }
    if (err.status >= 500 && err.status !== 503) {
      return { text: '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.' }
    }
    return { text: err.message }
  }
  return { text: '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.' }
}

const BENEFITS = [
  { icon: FolderUp, title: '내 데이터 등록·관리', desc: '수집할 데이터를 직접 등록하고 분류와 공개 범위를 정할 수 있습니다.' },
  { icon: Building2, title: '기관 내부 데이터 열람', desc: '같은 기관에서 공유한 데이터를 함께 볼 수 있습니다.' },
  { icon: ShieldCheck, title: '수집 상태 확인', desc: '등록한 데이터가 잘 수집되고 있는지 한눈에 확인할 수 있습니다.' },
]

export function LoginPage() {
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const { user, login, logout } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ text: string; hint?: string } | null>(null)

  if (user && params.get('next')) return <Navigate to={next} replace />

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      // 한/영 전환을 잊고 친 아이디·비밀번호도 누른 영문 키로 바꿔 보낸다(계정은 영문뿐이다)
      await login(toKeys(username.trim()), toKeys(password))
      setPassword('')
      // 다른 화면에서 로그인하러 왔으면(next) 그 화면으로, 아니면 홈으로 돌아간다.
      // 관리자 페이지·My Catalog는 상단 메뉴에서 들어간다.
      navigate(params.get('next') ? next : '/', { replace: true })
    } catch (err) {
      setError(failMessage(err))
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  const home = user?.role === 'admin' ? '/admin' : '/mypage'

  return (
    <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
      <div className="container grid grid-cols-1 items-center gap-10 py-14 md:grid-cols-[1fr_minmax(0,420px)] md:py-20">
        {/* 안내 */}
        <div className="hidden space-y-8 md:block">
          <div className="space-y-3">
            <h1 className="text-2xl font-bold leading-snug md:text-3xl">
              로그인하고
              <br />
              <span className="text-primary">ThirdEye</span>를 더 넓게 활용하세요
            </h1>
            <p className="text-sm text-muted-foreground">
              로그인하면 공개 데이터 외에 내가 등록한 데이터와 기관 내부 데이터까지 이용할 수 있습니다.
            </p>
          </div>
          <ul className="space-y-4">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* 로그인 카드 */}
        <div className="rounded-[28px] border bg-card p-7 shadow-sm md:p-8">
          {user ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">로그인되어 있습니다</h2>
                <p className="mt-1 text-sm text-muted-foreground">다른 계정으로 바꾸려면 먼저 로그아웃해 주세요.</p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-secondary/60 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
                  {user.name.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {user.org_name} · {user.role === 'admin' ? '관리자' : '일반 사용자'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-11 rounded-xl" onClick={logout}>
                  <LogOut className="mr-1.5 h-4 w-4" />
                  로그아웃
                </Button>
                <Button className="h-11 rounded-xl" asChild>
                  <Link to={home}>
                    {user.role === 'admin' ? '관리자 페이지' : '마이페이지'}
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6" noValidate>
              <div>
                <h2 className="text-xl font-bold">로그인</h2>
                <p className="mt-1 text-sm text-muted-foreground">ThirdEye 계정으로 로그인해 주세요.</p>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="sr-only">아이디</span>
                  <span className="flex h-12 items-center gap-2.5 rounded-xl border bg-background px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                    <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                      placeholder="아이디"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoFocus
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="sr-only">비밀번호</span>
                  <span className="flex h-12 items-center gap-2.5 rounded-xl border bg-background px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                    <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                      placeholder="비밀번호"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={(e) => setCapsLock(e.getModifierState('CapsLock'))}
                      onBlur={() => setCapsLock(false)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label={showPw ? '비밀번호 숨기기' : '비밀번호 보기'}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </span>
                </label>
                {hasHangul(username) && (
                  <p className="px-1 text-xs text-muted-foreground">
                    한글로 입력되었습니다. 로그인할 때 영문({toKeys(username.trim())})으로 바꿔 보냅니다.
                  </p>
                )}
                {capsLock && (
                  <p className="px-1 text-xs font-medium text-amber-600">Caps Lock이 켜져 있습니다.</p>
                )}
              </div>

              {error && (
                <div role="alert" className="flex gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-medium">{error.text}</p>
                    {error.hint && <p className="mt-0.5 text-xs opacity-90">{error.hint}</p>}
                  </div>
                </div>
              )}

              <Button type="submit" className="h-12 w-full rounded-xl text-base" disabled={busy || !username.trim() || !password}>
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                로그인
              </Button>

              <div className="space-y-1 border-t pt-5 text-center text-xs text-muted-foreground">
                <p>현재는 시범 운영 계정으로만 로그인할 수 있습니다.</p>
                <p>계정 발급과 비밀번호 변경은 운영 담당자에게 문의해 주세요.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
