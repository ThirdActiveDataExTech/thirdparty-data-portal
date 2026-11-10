// 한글 입력 상태로 친 글자를 실제로 누른 영문 키로 되돌린다 (두벌식 표준 자판).
// metadata-ingestion src/common/hangul_keys.py와 같은 규칙이다 — 계정 ID·비밀번호는 영문이므로
// 한/영 전환을 잊고 "ㅁ으ㅑㅜ"(= admin)를 쳐도 로그인되게 한다.
// 한계: 한글 상태에서는 쌍자음·ㅒㅖ 외의 대문자를 구분할 수 없어 소문자로 바꾼다.

const KEY: Record<string, string> = {
  ㄱ: 'r', ㄲ: 'R', ㄴ: 's', ㄷ: 'e', ㄸ: 'E', ㄹ: 'f', ㅁ: 'a', ㅂ: 'q', ㅃ: 'Q', ㅅ: 't', ㅆ: 'T',
  ㅇ: 'd', ㅈ: 'w', ㅉ: 'W', ㅊ: 'c', ㅋ: 'z', ㅌ: 'x', ㅍ: 'v', ㅎ: 'g',
  ㅏ: 'k', ㅐ: 'o', ㅑ: 'i', ㅒ: 'O', ㅓ: 'j', ㅔ: 'p', ㅕ: 'u', ㅖ: 'P', ㅗ: 'h', ㅘ: 'hk', ㅙ: 'ho',
  ㅚ: 'hl', ㅛ: 'y', ㅜ: 'n', ㅝ: 'nj', ㅞ: 'np', ㅟ: 'nl', ㅠ: 'b', ㅡ: 'm', ㅢ: 'ml', ㅣ: 'l',
  ㄳ: 'rt', ㄵ: 'sw', ㄶ: 'sg', ㄺ: 'fr', ㄻ: 'fa', ㄼ: 'fq', ㄽ: 'ft', ㄾ: 'fx', ㄿ: 'fv', ㅀ: 'fg', ㅄ: 'qt',
}
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ']
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ']
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']

export function hasHangul(s: string): boolean {
  return [...s].some((c) => (c >= '가' && c <= '힣') || c in KEY)
}

export function toKeys(s: string): string {
  let out = ''
  for (const c of s) {
    if (c >= '가' && c <= '힣') {
      const n = c.charCodeAt(0) - 0xac00
      out += KEY[CHO[Math.floor(n / 588)]] + KEY[JUNG[Math.floor((n % 588) / 28)]]
      const jong = JONG[n % 28]
      if (jong) out += KEY[jong]
    } else {
      out += KEY[c] ?? c
    }
  }
  return out
}
