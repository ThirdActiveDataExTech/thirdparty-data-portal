// Mock embedding utilities — 실제 Embedding API 대체용.
// 문자열을 결정적(deterministic)으로 해싱하여 고정 차원 벡터를 생성하고,
// 코사인 유사도로 "의미적 유사도"를 흉내낸다.

const DIM = 32

function hashSeed(str: string, salt: number): number {
  let h = salt
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0
  }
  return h
}

export function mockEmbedding(text: string): number[] {
  const normalized = text.trim().toLowerCase()
  const vec: number[] = []
  for (let d = 0; d < DIM; d++) {
    const h = hashSeed(normalized, d * 7919 + 13)
    // -1 ~ 1 범위로 정규화
    vec.push(((h % 2000) - 1000) / 1000)
  }
  return vec
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

// 코사인 유사도(-1~1)를 0~100% 사용자 표시용 점수로 변환
export function toSimilarityScore(cosine: number): number {
  return Math.round(((cosine + 1) / 2) * 100)
}
