import {
  BUDGET_RANGE,
  type Abv,
  type Answers,
  type Food,
  type Mood,
  type Night,
} from './questions.ts'
import type { ShelfWine, Wine } from './types.ts'

/**
 * 추천 규칙 — docs/prd.md 7절 (규칙 기반, 목업 단계 초기값)
 * 1) 기본 필터: 가격표 가격이 금액대 안 · 도수 구간 안 (7.3)
 * 2) 항목별 적합도 1 / 0.5 / 0 × 가중치, 유효 응답 가중치 합으로 나눠 0~100점 (7.4~7.5)
 * 3) 점수 내림차순 + 동점 규칙 (7.8), 처음 3병 · 최대 5병
 */

/** 7.4 추천 가중치 */
export const WEIGHTS = {
  mood: 10,
  night: 10,
  food: 25,
  choco: 20,
  body: 20,
  tannin: 15,
} as const

type Item = keyof typeof WEIGHTS
type Fit = 0 | 0.5 | 1

export type Recommendation = {
  wine: ShelfWine
  score: number
  fits: Partial<Record<Item, Fit>>
  reason: string
}

export type RecommendResult = {
  /** 점수순 최대 5병 (화면에는 처음 3병, 더 보기로 5병까지) */
  picks: Recommendation[]
  /** 기본 필터를 통과한 후보 수 */
  candidateCount: number
  /** 후보가 3병 미만일 때, 어떤 조건 때문인지 */
  limitedBy: ('budget' | 'abv')[]
  /** 모든 답이 null이라 개인화 점수 없이 범용 와인을 골랐는지 */
  generic: boolean
  /** 가격표가 안 보이는 와인 (참고) */
  priceUnknown: ShelfWine[]
}

/* ---------- 7.3 기본 필터 ---------- */

function abvMatches(abv: number | null, want: Abv) {
  if (abv == null) return false // 도수 미확인 → 도수 조건이 있으면 제외
  switch (want) {
    case 'non_alcoholic':
      return abv === 0
    case 'low':
      return abv > 0 && abv <= 10
    case 'mid':
      return abv > 10 && abv < 14
    case 'high':
      return abv >= 14
  }
}

function priceMatches(w: ShelfWine, a: Answers) {
  if (!w.priceVisible || w.price == null) return false
  if (!a.budget) return true
  const { min, max } = BUDGET_RANGE[a.budget]
  return w.price >= min && w.price < max
}

/* ---------- 7.6 세부 규칙: 와인 속성 판정 ---------- */

const has = (w: Wine, ...tags: string[]) => tags.some((t) => w.style_tags.includes(t))
const isType = (w: Wine, ...types: string[]) => w.type != null && types.includes(w.type)
const hasGrape = (w: Wine, name: string) => w.grape.some((g) => g.toLowerCase().includes(name))

/** 규칙: full = 높은 적합도(1) 조건, half = 부분 적합(0.5) 조건 */
type Rule = { full: (w: Wine) => boolean; half?: (w: Wine) => boolean }

const romantic: Rule = {
  full: (w) => isType(w, 'rose') || hasGrape(w, 'pinot noir') || (isType(w, 'white') && has(w, 'aromatic')),
  half: (w) => isType(w, 'sparkling'),
}
const explore: Rule = {
  full: (w) => isType(w, 'orange') || has(w, 'natural', 'unique'),
  half: (w) => has(w, 'aromatic'),
}

/** Q1 기분 → 와인 스타일 (neutral · restless는 적용하지 않음) */
const MOOD_RULES: Partial<Record<Mood, Rule>> = {
  excited: {
    full: (w) => isType(w, 'sparkling') || (isType(w, 'rose') && has(w, 'fruity')),
    half: (w) => isType(w, 'rose'),
  },
  happy: {
    full: (w) => isType(w, 'sparkling') || (isType(w, 'white') && has(w, 'fresh')),
    half: (w) => isType(w, 'white', 'rose'),
  },
  proud: {
    full: (w) => (isType(w, 'sparkling') && has(w, 'premium')) || (isType(w, 'red') && w.body === 'full'),
    half: (w) => isType(w, 'sparkling') || has(w, 'premium'),
  },
  calm: {
    full: (w) =>
      (isType(w, 'red') && w.tannin !== 'high' && has(w, 'smooth')) || (isType(w, 'white') && w.body === 'medium'),
    half: (w) => has(w, 'smooth'),
  },
  romantic,
  adventurous: explore,
  // 부정적인 기분에서 높은 도수를 우선하지 않도록 도수 조건을 둔다 (7.6)
  tired: {
    full: (w) => w.body === 'light' && has(w, 'fruity') && w.abv != null && w.abv <= 12,
    half: (w) => w.body === 'light',
  },
  reflective: {
    full: (w) => isType(w, 'red') && has(w, 'aged', 'complex'),
    half: (w) => has(w, 'complex', 'aged'),
  },
  down: {
    full: (w) => has(w, 'smooth') && has(w, 'fruity') && w.abv != null && w.abv <= 12.5,
    half: (w) => has(w, 'smooth', 'fruity') && w.abv != null && w.abv < 14,
  },
}

/** Q2 분위기 — 와인 정보의 occasion_tags에 있으면 1, 없으면 규칙으로 판정 */
const NIGHT_RULES: Record<Night, Rule> = {
  quiet: {
    full: (w) => (isType(w, 'red') && w.body === 'medium') || (isType(w, 'white') && has(w, 'smooth')),
    half: (w) => w.body === 'medium',
  },
  refresh: {
    full: (w) => (isType(w, 'white') && w.acidity === 'high') || (isType(w, 'rose') && w.sweetness === 'dry'),
    half: (w) => has(w, 'fresh'),
  },
  celebrate: { full: (w) => isType(w, 'sparkling') },
  comfort: {
    full: (w) => (isType(w, 'red') && has(w, 'smooth')) || (isType(w, 'white') && has(w, 'fruity')),
    half: (w) => has(w, 'smooth'),
  },
  romantic,
  social: {
    full: (w) => (isType(w, 'red') && has(w, 'fruity')) || isType(w, 'sparkling', 'rose'),
    half: (w) => has(w, 'fruity'),
  },
  sensory: {
    full: (w) => (isType(w, 'white') && has(w, 'aromatic')) || (isType(w, 'red') && w.body !== 'full' && has(w, 'aromatic')),
    half: (w) => has(w, 'aromatic'),
  },
  indulge: {
    full: (w) => (isType(w, 'red') && w.body === 'full') || (isType(w, 'white') && has(w, 'oaky')),
    half: (w) => has(w, 'premium'),
  },
  explore,
  casual: { full: (w) => has(w, 'daily', 'balanced'), half: (w) => w.body === 'medium' },
}

/** Q3 음식 — 와인 정보의 food_pairing으로 판정, 비슷한 음식이면 부분 적합 */
const FOOD_NEAR: Partial<Record<Food, Food[]>> = {
  beef: ['pork'],
  pork: ['beef', 'chicken'],
  chicken: ['pork', 'fried'],
  raw_seafood: ['cooked_seafood'],
  cooked_seafood: ['raw_seafood', 'cream_based'],
  tomato_based: ['pork'],
  cream_based: ['cooked_seafood', 'chicken'],
  spicy: ['fried'],
  fried: ['chicken', 'spicy'],
  vegetable: ['raw_seafood'],
  cheese_charcuterie: ['light_snack'],
  light_snack: ['cheese_charcuterie'],
  dessert: ['chocolate'],
  chocolate: ['dessert'],
}

function foodFit(w: Wine, food: Food): Fit | null {
  if (food === 'none') {
    if (w.food_pairing.includes('none')) return 1
    if (w.tannin == null || w.acidity == null) return null
    // 음식 없이: 균형 잡힌 산미 · 부드러운 탄닌
    return w.acidity === 'medium' && w.tannin !== 'high' ? 1 : w.tannin !== 'high' ? 0.5 : 0
  }
  if (w.food_pairing.length === 0) return null
  if (food === 'undecided') {
    // 여러 음식과 어울리는 범용 와인
    const n = w.food_pairing.filter((f) => f !== 'none').length
    return n >= 4 ? 1 : n >= 3 ? 0.5 : 0
  }
  if (w.food_pairing.includes(food)) return 1
  if (FOOD_NEAR[food]?.some((f) => w.food_pairing.includes(f))) return 0.5
  return 0
}

/** 순서가 있는 속성: 같으면 1, 한 칸 차이면 0.5 */
function stepFit(value: number, target: number): Fit {
  const d = Math.abs(value - target)
  return d === 0 ? 1 : d === 1 ? 0.5 : 0
}

const SWEET_INDEX = { dry: 0, off_dry: 1, medium_sweet: 2, sweet: 3 } as const
/** Q4 초콜릿 → 높은 적합도의 당도 범위 (prd 5절 Q4 매핑) */
const CHOCO_RANGE = { 1: [2, 3], 2: [1, 2], 3: [0, 1] } as const
const LEVEL_INDEX = { low: 1, medium: 2, high: 3 } as const
const BODY_INDEX = { light: 1, medium: 2, full: 3 } as const

function ruleFit(rule: Rule | undefined, w: Wine): Fit | null {
  if (!rule) return null
  if (w.type == null && w.style_tags.length === 0) return null // 속성 미확인
  return rule.full(w) ? 1 : rule.half?.(w) ? 0.5 : 0
}

/**
 * 항목별 적합도. 반환값:
 * - undefined: 사용자 답이 없음 → 분자·분모에서 제외
 * - null: 와인 속성 미확인 → 0점, 분모에는 남김
 */
function itemFit(item: Item, w: Wine | null, a: Answers): Fit | null | undefined {
  switch (item) {
    case 'mood':
      if (!a.mood || !MOOD_RULES[a.mood]) return undefined
      return w ? ruleFit(MOOD_RULES[a.mood], w) : null
    case 'night':
      if (!a.night) return undefined
      if (!w) return null
      if (w.occasion_tags.includes(a.night)) return 1
      return ruleFit(NIGHT_RULES[a.night], w)
    case 'food':
      if (!a.food) return undefined
      return w ? foodFit(w, a.food) : null
    case 'choco': {
      if (!a.choco) return undefined
      if (!w?.sweetness) return null
      const s = SWEET_INDEX[w.sweetness]
      const [lo, hi] = CHOCO_RANGE[a.choco]
      return s >= lo && s <= hi ? 1 : s === lo - 1 || s === hi + 1 ? 0.5 : 0
    }
    case 'body':
      if (!a.body) return undefined
      return w?.body ? stepFit(BODY_INDEX[w.body], a.body) : null
    case 'tannin':
      if (!a.tannin) return undefined
      return w?.tannin ? stepFit(LEVEL_INDEX[w.tannin], a.tannin) : null
  }
}

function scoreWine(w: ShelfWine, a: Answers) {
  let sum = 0
  let total = 0
  const fits: Partial<Record<Item, Fit>> = {}
  for (const item of Object.keys(WEIGHTS) as Item[]) {
    const fit = itemFit(item, w.info, a)
    if (fit === undefined) continue
    total += WEIGHTS[item]
    sum += (fit ?? 0) * WEIGHTS[item]
    fits[item] = fit ?? 0
  }
  return { score: total ? Math.round((sum / total) * 100) : 0, fits, valid: total > 0 }
}

/** 확인된 속성 개수 (동점 3순위) */
function knownCount(w: Wine | null) {
  if (!w) return 0
  const fields = [w.type, w.sweetness, w.tannin, w.body, w.acidity, w.abv, w.country, w.region]
  return fields.filter((v) => v != null).length + (w.grape.length ? 1 : 0) + (w.food_pairing.length ? 1 : 0)
}

/** 범용 와인 점수 (모든 답이 null일 때) — 어울리는 음식이 많고 균형 잡힌 와인 */
function versatility(w: Wine | null) {
  if (!w) return 0
  return w.food_pairing.length + (has(w, 'daily', 'balanced') ? 2 : 0) + (w.body === 'medium' ? 1 : 0)
}

/* ---------- 7.10 · 7.11 화면 문구 ---------- */

export const SWEETNESS_TEXT = {
  dry: '달지 않고 깔끔해요',
  off_dry: '은은한 단맛이 느껴져요',
  medium_sweet: '기분 좋은 달콤함이 느껴져요',
  sweet: '달콤한 맛이 풍부해요',
} as const
export const BODY_TEXT = {
  light: '맑고 가볍게 넘어가요',
  medium: '입안을 부드럽게 감싸요',
  full: '풍성하고 묵직하게 느껴져요',
} as const
export const TANNIN_TEXT = {
  low: '떫은 느낌이 적고 매끄러워요',
  medium: '은은한 떫은 느낌이 있어요',
  high: '입안이 살짝 마르는 듯한 떫은 느낌이 있어요',
} as const
export const ACIDITY_TEXT = {
  low: '신맛이 적고 부드러워요',
  medium: '적당한 산뜻함이 느껴져요',
  high: '상큼하고 생기 있는 맛이에요',
} as const

/** 추천 카드의 직관적인 맛 요약 (당도 · 바디감 · 탄닌) */
export function tasteLines(w: Wine | null) {
  if (!w) return []
  return [
    w.sweetness && SWEETNESS_TEXT[w.sweetness],
    w.body && BODY_TEXT[w.body],
    w.tannin && TANNIN_TEXT[w.tannin],
  ].filter((v): v is NonNullable<typeof v> => Boolean(v))
}

export const FOOD_LABEL: Record<Exclude<Food, 'undecided'>, string> = {
  beef: '소고기 요리',
  pork: '돼지고기 요리',
  chicken: '닭고기 요리',
  raw_seafood: '회 · 초밥',
  cooked_seafood: '익힌 해산물',
  tomato_based: '토마토소스 요리',
  cream_based: '크림 요리',
  spicy: '매콤한 음식',
  fried: '튀김',
  vegetable: '채소 요리',
  cheese_charcuterie: '치즈 · 샤퀴테리',
  light_snack: '간단한 안주',
  dessert: '달콤한 디저트',
  chocolate: '초콜릿',
  none: '와인만',
}

const SWEET_ADJ = { dry: '달지 않고', off_dry: '은은하게 달콤하고', medium_sweet: '기분 좋게 달콤하고', sweet: '달콤하고' }
const SWEET_ONLY = { dry: '달지 않고 깔끔한', off_dry: '은은하게 달콤한', medium_sweet: '기분 좋게 달콤한', sweet: '달콤한' }
const BODY_ADJ = { light: '가벼운', medium: '부드러운', full: '풍성하고 묵직한' }
const NIGHT_PHRASE: Record<Night, string> = {
  quiet: '여유로운 저녁',
  refresh: '산뜻한 기분 전환',
  celebrate: '축하하는 자리',
  comfort: '포근한 저녁',
  romantic: '로맨틱한 시간',
  social: '사람들과 함께하는 자리',
  sensory: '영화나 음악과 함께하는 시간',
  indulge: '나만을 위한 근사한 시간',
  explore: '새로운 취향을 찾는 시간',
  casual: '편안한 저녁',
}

/** 받침 유무에 따라 '와/과'를 붙인다 */
function withAnd(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0
  return `${word}${hasFinal ? '과' : '와'}`
}

/** 7.11 — 적합도가 높은 요소로 추천 이유를 만든다 (확인된 데이터만 사용) */
function reasonFor(w: Wine | null, fits: Recommendation['fits'], a: Answers, rank: number) {
  if (!w) return '와인 정보를 준비하고 있어요.'
  const parts: string[] = []

  // 사용자 답과 실제로 맞은 맛 요소만 말한다
  const sweet = fits.choco === 1 && w.sweetness ? SWEET_ADJ[w.sweetness] : null
  const body = fits.body === 1 && w.body ? BODY_ADJ[w.body] : null
  if (sweet && body) parts.push(`${sweet} ${body} 맛을 좋아하는 취향에 가까워요.`)
  else if (body) parts.push(`${body} 질감을 좋아하는 취향에 가까워요.`)
  else if (sweet && w.sweetness) parts.push(`${SWEET_ONLY[w.sweetness]} 맛을 좋아하는 취향에 가까워요.`)
  else if (fits.tannin === 1 && w.tannin) {
    parts.push(w.tannin === 'low' ? '떫은 느낌이 적어 편하게 마시기 좋아요.' : '좋아하는 떫은 느낌에 가까워요.')
  }
  if (fits.food === 1 && a.food === 'none') {
    parts.push('음식 없이 와인만 즐기기에도 좋아요.')
  } else if (fits.food === 1 && a.food && a.food !== 'undecided') {
    parts.push(`${withAnd(FOOD_LABEL[a.food])} 함께 즐기기 좋아요.`)
  }
  if (fits.night === 1 && a.night) parts.push(`${NIGHT_PHRASE[a.night]}에 잘 어울려요.`)

  if (parts.length === 0) return '선택하신 조건에 맞는 와인이에요.'
  const text = parts.slice(0, 2).join(' ')
  // 1순위 와인에만 금액대 문구를 붙인다
  return rank === 0 && a.budget ? `선택하신 금액대에서 ${text}` : text
}

/* ---------- 추천 ---------- */

export function recommend(shelf: ShelfWine[], answers: Answers): RecommendResult {
  const priceUnknown = shelf.filter((w) => !w.priceVisible || w.price == null)
  const inBudget = shelf.filter((w) => priceMatches(w, answers))
  const want = answers.abv
  const candidates = want ? inBudget.filter((w) => abvMatches(w.info?.abv ?? null, want)) : inBudget

  const scored = candidates.map((wine) => ({ wine, ...scoreWine(wine, answers) }))
  const generic = !scored.some((s) => s.valid)

  const taste = (f: Recommendation['fits']) => (f.choco ?? 0) + (f.body ?? 0) + (f.tannin ?? 0)
  scored.sort((x, y) =>
    generic
      ? versatility(y.wine.info) - versatility(x.wine.info)
      : y.score - x.score ||
        taste(y.fits) - taste(x.fits) ||
        (y.fits.food ?? 0) - (x.fits.food ?? 0) ||
        knownCount(y.wine.info) - knownCount(x.wine.info),
  )

  const picks = scored.slice(0, 5).map((s, i) => ({
    wine: s.wine,
    score: s.score,
    fits: s.fits,
    reason: generic ? '여러 음식과 두루 어울리는 무난한 와인이에요.' : reasonFor(s.wine.info, s.fits, answers, i),
  }))

  const limitedBy: RecommendResult['limitedBy'] = []
  if (candidates.length < 3) {
    const priced = shelf.length - priceUnknown.length
    if (answers.budget && inBudget.length < priced) limitedBy.push('budget')
    if (want && candidates.length < inBudget.length) limitedBy.push('abv')
  }

  return { picks, candidateCount: candidates.length, limitedBy, generic, priceUnknown }
}
