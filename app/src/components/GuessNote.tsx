import type { ShelfWine } from '../types.ts'

/** 사진 글자 일부로 추정한 결과 안내 (prd.md 8.1.2) */
export function GuessNotice() {
  return <p className="notice">사진 속 라벨 글자 일부로 추정했어요. 실제 라벨과 한 번 더 확인해 주세요.</p>
}

/** 병마다: 근거가 된 글자 + 비슷한 후보 */
export function GuessLine({ wine }: { wine: ShelfWine }) {
  if (!wine.guess) return null
  const { evidence, others } = wine.guess
  return (
    <span className="guess">
      라벨 일부로 추정 · 읽은 글자 “{evidence.join(' ')}”
      {others.length > 0 && <> · 비슷한 와인: {others.join(', ')}</>}
    </span>
  )
}
