import { BUDGETS, type Answers, type Budget } from './questions.ts'
import type { Wine } from './types.ts'

/**
 * 추천 규칙 — docs/prd.md 7절 (목업)
 * 1) 가격 확인 + 금액대 안의 와인만 후보
 * 2) Q1~Q6 답과 와인 속성이 맞는 정도로 점수 (null 답은 제외)
 * 3) 상위 3~5병
 * 4) 가격 미확인 와인은 따로
 */

export type Recommendation = {
  wine: Wine
  score: number
  reason: string
}

export type RecommendResult = {
  picks: Recommendation[]
  /** 금액대 안 후보가 3병 미만 */
  tooFew: boolean
  priceUnknown: Wine[]
}

type Rule = (w: Wine) => boolean

const isRed: Rule = (w) => w.type === 'red'
const isWhite: Rule = (w) => w.type === 'white'
const isRose: Rule = (w) => w.type === 'rose'
const isSparkling: Rule = (w) => w.type === 'sparkling'
const isSweet: Rule = (w) => w.type === 'sweet' || w.sweetness >= 2
const any =
  (...rules: Rule[]): Rule =>
  (w) =>
    rules.some((r) => r(w))

// Q1~Q3 추천 가중 (prd.md 5절 초안)
const MOOD_RULES: Record<NonNullable<Answers['mood']>, Rule> = {
  excited: any(isSparkling, isRose),
  calm: (w) => (isRed(w) && w.tannin <= 2) || (isWhite(w) && w.body >= 2),
  tired: (w) => isSweet(w) && w.body === 1,
  happy: any(isSparkling, (w) => isWhite(w) && w.body === 1),
  down: any(isSweet, (w) => isRed(w) && w.body === 3),
}

const NIGHT_RULES: Record<NonNullable<Answers['night']>, Rule> = {
  quiet: any((w) => isRed(w) && w.body >= 2, isWhite),
  refresh: any(isWhite, isRose),
  celebrate: isSparkling,
  comfort: any(isSweet, (w) => isRed(w) && w.tannin <= 2),
}

const FOOD_RULES: Record<NonNullable<Answers['food']>, Rule | null> = {
  meat: isRed,
  seafood: any(isWhite, isSparkling),
  cheese: any(isRed, isWhite),
  dessert: (w) => w.type === 'sweet' || w.sweetness === 3,
  none: null,
}

/** Q4 초콜릿 → 원하는 단맛·떫은 맛 단계 */
const CHOCO_TARGET = {
  1: { sweetness: 3, tannin: 1 },
  2: { sweetness: 2, tannin: 2 },
  3: { sweetness: 1, tannin: 3 },
} as const

function abvBand(abv: number): 'low' | 'mid' | 'high' {
  // 경계값은 가까운 구간에 포함 (10.5 → low, 13.5 → high)
  if (abv <= 10.5) return 'low'
  if (abv < 13.5) return 'mid'
  return 'high'
}

const BAND_ORDER = ['low', 'mid', 'high'] as const

function scoreWine(w: Wine, a: Answers) {
  let score = 0
  const matched: string[] = []

  if (a.mood && MOOD_RULES[a.mood](w)) {
    score += 2
    matched.push('mood')
  }
  if (a.night && NIGHT_RULES[a.night](w)) {
    score += 2
    matched.push('night')
  }
  const foodRule = a.food ? FOOD_RULES[a.food] : null
  if (foodRule && foodRule(w)) {
    score += 2
    matched.push('food')
  }

  if (a.choco) {
    const t = CHOCO_TARGET[a.choco]
    const sweetFit = 2 - Math.abs(w.sweetness - t.sweetness)
    // 떫은 맛은 레드에서만 따진다. 레드가 아니면 단맛만 두 배로 본다.
    const tanninFit = isRed(w) ? 2 - Math.abs(w.tannin - t.tannin) : sweetFit
    score += sweetFit + tanninFit
    if (sweetFit === 2) matched.push('choco')
  }

  if (a.body) {
    const fit = 2 - Math.abs(w.body - a.body)
    score += fit * 1.5
    if (fit === 2) matched.push('body')
  }

  if (a.abv) {
    const gap = Math.abs(BAND_ORDER.indexOf(abvBand(w.abv)) - BAND_ORDER.indexOf(a.abv))
    score += gap === 0 ? 2 : gap === 1 ? 0 : -2
  }

  return { score, matched }
}

/** 추천 이유 한 줄 (prd Should) — 와인 속성을 쉬운 말로 */
function reasonFor(w: Wine, matched: string[]) {
  const sweet = w.sweetness === 3 ? '달콤하고' : w.sweetness === 2 ? '살짝 달콤하고' : '달지 않고 깔끔하고'
  const body = w.body === 1 ? '가벼워서' : w.body === 2 ? '부드러워서' : '진해서'
  const tail = matched.includes('food')
    ? '함께할 음식과도 잘 맞아요'
    : matched.includes('mood') || matched.includes('night')
      ? '오늘 기분에 잘 맞아요'
      : '취향에 가까워요'
  return `${sweet} ${body} ${tail}`
}

export function recommend(wines: Wine[], answers: Answers, budget: Budget): RecommendResult {
  const range = BUDGETS.find((b) => b.value === budget)!
  const priceUnknown = wines.filter((w) => !w.priceVisible || w.price == null)
  const candidates = wines.filter(
    (w) => w.priceVisible && w.price != null && w.price >= range.min && w.price < range.max,
  )

  const scored = candidates
    .map((wine) => {
      const { score, matched } = scoreWine(wine, answers)
      return { wine, score, reason: reasonFor(wine, matched) }
    })
    .sort((x, y) => y.score - x.score)

  // 상위 3병은 항상, 4~5번째는 1위 점수의 60% 이상일 때만
  const top = scored[0]?.score ?? 0
  const picks = scored.filter((r, i) => i < 3 || (i < 5 && r.score >= top * 0.6))

  return { picks, tooFew: candidates.length < 3, priceUnknown }
}

/** 추천 카드의 맛 요약 — 질문 선택지와 같은 말로 (prd.md 7절) */
export function tasteSummary(w: Wine) {
  const choco = w.sweetness === 3 ? '밀크 초콜릿' : w.sweetness === 2 ? '반반 초콜릿' : '다크 초콜릿'
  const body = w.body === 1 ? '맑고 가볍게' : w.body === 2 ? '부드럽고 은은하게' : '진하고 묵직하게'
  return `${choco} · ${body} · ${w.abv}%`
}
