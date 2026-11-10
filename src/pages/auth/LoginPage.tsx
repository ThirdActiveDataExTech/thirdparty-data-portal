import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, LogIn } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/api'

// 시제품 로그인 (metadata-ingestion ADR-021) — 케이웨어 K4 인증이 오면 대체한다.
// 회원가입·비밀번호 찾기는 만들지 않는다(K4 몫). 계정은 서버 관리자가 정한 임시 계정뿐이다.

/** 다른 사이트로 튕기지 않게 — 같은 사이트 경로만 받는다 */
function safeNext(v: string | null): string {
  return v && v.startsWith('/') && !v.startsWith('//') ? v : '/'
}

export function LoginPage() {
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const { user, login, logout } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (user && params.get('next')) return <Navigate to={next} replace />

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const u = await login(username.trim(), password)
      setPassword('')
      navigate(params.get('next') ? next : u.role === 'admin' ? '/admin' : '/mypage', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '로그인하지 못했습니다')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container flex max-w-sm flex-col gap-6 py-16">
      <div>
        <h1 className="text-xl font-bold">로그인</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          시제품 확인용 임시 로그인입니다. 정식 계정·인증은 통합 인증(K4)이 연결되면 바뀝니다.
        </p>
      </div>

      {user ? (
        <div className="space-y-3 rounded-md border bg-card p-5 text-sm">
          <p><b>{user.name}</b> ({user.id})로 로그인되어 있습니다.</p>
          <p className="text-muted-foreground">{user.org_name} · {user.role === 'admin' ? '관리자' : '사용자'}</p>
          <div className="flex gap-2">
            <Button size="sm" asChild><Link to={user.role === 'admin' ? '/admin' : '/mypage'}>계속</Link></Button>
            <Button size="sm" variant="outline" onClick={logout}>로그아웃</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 rounded-md border bg-card p-5">
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">아이디</span>
            <Input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">비밀번호</span>
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy || !username.trim() || !password}>
            {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <LogIn className="mr-1.5 h-4 w-4" />}
            로그인
          </Button>
        </form>
      )}
    </div>
  )
}
