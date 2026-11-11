import { Link } from 'react-router-dom'
import { Info } from 'lucide-react'

// 이용약관·개인정보처리방침 — 확정 문안 대신 시연용 안내만 둔다(결정 2026-11-05, A안).
// 법적 효력이 있는 문서라 임의로 쓰지 않는다. 개인정보를 받기 시작하면(회원가입·1:1 문의) 확정 문안으로 바꾼다.
// 2026-11-11 개정: 활용 기록(데이터셋 상세 조회·내려받기 기록, src/api/usage.py) 도입에 맞춰 개인정보 안내를 고쳤다.
// 아래 문구도 시제품 안내일 뿐이며, 확정 문안은 여전히 법무 검토를 거쳐야 한다.
const BODY: Record<'terms' | 'privacy', { title: string; lines: string[] }> = {
  terms: {
    title: '이용약관',
    lines: [
      '이 포털은 연구개발 과제의 시제품입니다. 정식 서비스가 아니며, 화면과 기능은 예고 없이 바뀔 수 있습니다.',
      '이용약관은 정식 오픈 전에 확정해 이 자리에 게시합니다.',
      '수집·연계한 데이터의 이용 조건은 원천별 약관을 따릅니다. 데이터셋마다 라이선스와 이용 제한은 상세 화면에 표시됩니다.',
    ],
  },
  privacy: {
    title: '개인정보처리방침',
    lines: [
      '이 포털은 연구개발 과제의 시제품입니다. 정식 서비스가 아니며, 이름·연락처 등 개인정보를 입력받는 회원가입은 없습니다.',
      '시연용 로그인 계정은 관리자가 미리 만들어 배포합니다. 로그인하면 이 브라우저에 로그인 정보(토큰)가 저장됩니다.',
      '데이터 활용 현황을 집계하기 위해 데이터셋 상세 조회와 내려받기 기록을 서버에 남깁니다. 기록 항목은 시각, 대상 데이터셋, 이벤트 종류입니다. 로그인한 경우 로그인 아이디를, 로그인하지 않은 경우 이 브라우저 탭에서 만든 임의 식별자를 변환한 값(해시)을 함께 남깁니다.',
      'IP 주소, 브라우저 정보, 검색어는 활용 기록에 남기지 않습니다. 보관 기간은 정식 오픈 전에 확정합니다.',
      '관심 데이터와 최근 본 데이터는 이 브라우저에만 저장되며 서버로 보내지 않습니다.',
      '회원가입·문의 등으로 개인정보를 받기 시작하기 전에 개인정보처리방침을 확정해 이 자리에 게시합니다.',
    ],
  },
}

export function PolicyNoticePage({ kind }: { kind: 'terms' | 'privacy' }) {
  const b = BODY[kind]
  return (
    <div className="container max-w-3xl space-y-5 py-8">
      <h1 className="text-xl font-bold">{b.title}</h1>
      <div className="rounded-md border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
        <div className="mb-2 flex items-center gap-1.5 font-semibold"><Info className="h-4 w-4" />시제품 안내</div>
        <ul className="list-disc space-y-1.5 pl-5">
          {b.lines.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </div>
      <p className="text-sm text-muted-foreground">
        원천별 이용 조건은 <Link to="/policy/data" className="text-primary hover:underline">데이터 이용 정책</Link>에서 볼 수 있습니다.
      </p>
    </div>
  )
}
