/**
 * 라벨 대조 — docs/prd.md 8.1.1
 * 사진에서 읽은 라벨 글자를 와인 정보 표의 이름과 비교해 가장 비슷한 와인을 고른다.
 * (앱과 scripts/make-mock.mjs 가 함께 쓰므로 다른 파일을 import 하지 않는다)
 */

export const MATCH_MIN = 0.6
export const MATCH_MARGIN = 0.08

/** 대소문자·띄어쓰기·문장부호를 지운다 */
export function normalizeLabel(s: string) {
  return (
    s
      .toLowerCase()
      .normalize('NFC')
      // 영문 악센트만 없앤다 (한글은 자모로 쪼개지 않도록 라틴 글자에만 적용)
      .replace(/[\u00c0-\u024f]/g, (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
      .replace(/[\s·・\-_'"’.,()/&]/g, '')
  )
}

function bigrams(s: string) {
  const out = new Map<string, number>()
  for (let i = 0; i < s.length - 1; i++) {
    const g = s.slice(i, i + 2)
    out.set(g, (out.get(g) ?? 0) + 1)
  }
  return out
}

/** 두 글자 조각이 겹치는 정도 (0~1) */
function dice(a: string, b: string) {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0
  const A = bigrams(a)
  const B = bigrams(b)
  let both = 0
  for (const [g, n] of A) both += Math.min(n, B.get(g) ?? 0)
  return (2 * both) / (a.length - 1 + (b.length - 1))
}

/** 라벨 글자와 와인 이름의 유사도 (0~1) */
export function labelSimilarity(label: string, name: string) {
  const a = normalizeLabel(label)
  const b = normalizeLabel(name)
  if (!a || !b) return 0
  if (a === b) return 1
  const [short, long] = a.length <= b.length ? [a, b] : [b, a]
  // 한쪽이 다른 쪽을 포함 (예: 연도·등급이 더 붙은 라벨)
  if (short.length >= 4 && long.includes(short)) return 0.85 + 0.15 * (short.length / long.length)
  return dice(a, b)
}

export type LabelMatch<T> = { item: T | null; score: number; runnerUp: number }

/** 가장 비슷한 1개. 기준(0.6)에 못 미치거나 2위와 차이가 작으면 연결하지 않는다 */
export function matchLabel<T extends { name: string; name_en?: string | null }>(
  label: string,
  items: readonly T[],
): LabelMatch<T> {
  let best: T | null = null
  let score = 0
  let runnerUp = 0
  for (const item of items) {
    // 한글 이름과 영문 이름 중 더 비슷한 쪽 (prd 8.1.1)
    const s = Math.max(labelSimilarity(label, item.name), item.name_en ? labelSimilarity(label, item.name_en) : 0)
    if (s > score) {
      runnerUp = score
      score = s
      best = item
    } else if (s > runnerUp) {
      runnerUp = s
    }
  }
  // 이름이 그대로 같으면(1점) 연결, 아니면 기준 이상 + 2위와 충분히 차이 날 때만
  const exact = score === 1 && runnerUp < 1
  const ok = best != null && (exact || (score >= MATCH_MIN && score - runnerUp >= MATCH_MARGIN))
  return { item: ok ? best : null, score, runnerUp }
}
