/**
 * 질문 8문항 — docs/prd.md 5절 (확정 문구, 임의로 바꾸지 않는다)
 * 화면에는 question·label만 노출한다. value는 내부 전용.
 */

export type Mood =
  | 'excited' | 'happy' | 'proud' | 'calm' | 'romantic' | 'adventurous'
  | 'tired' | 'reflective' | 'down' | 'restless' | 'neutral'
export type Night =
  | 'quiet' | 'refresh' | 'celebrate' | 'comfort' | 'romantic'
  | 'social' | 'sensory' | 'indulge' | 'explore' | 'casual'
export type Food =
  | 'beef' | 'pork' | 'chicken' | 'raw_seafood' | 'cooked_seafood' | 'tomato_based'
  | 'cream_based' | 'spicy' | 'fried' | 'vegetable' | 'cheese_charcuterie'
  | 'light_snack' | 'dessert' | 'chocolate' | 'none' | 'undecided'
export type Abv = 'low' | 'mid' | 'high' | 'non_alcoholic'
export type Budget = 'under_10k' | '10k_30k' | '30k_50k' | '50k_100k' | 'over_100k'

export type Answers = {
  mood: Mood | null
  night: Night | null
  food: Food | null
  choco: 1 | 2 | 3 | null
  body: 1 | 2 | 3 | null
  tannin: 1 | 2 | 3 | null
  abv: Abv | null
  budget: Budget | null
}

export type QuestionKey = keyof Answers

export type Question = {
  key: QuestionKey
  question: string
  options: { label: string; value: Answers[QuestionKey] }[]
}

export const QUESTIONS: Question[] = [
  {
    key: 'mood',
    question: '지금 당신의 마음과 가장 가까운 문장을 골라보세요.',
    options: [
      { label: '괜히 마음이 들뜨고 설레요', value: 'excited' },
      { label: '오늘은 모든 게 잘 풀리는 기분이에요', value: 'happy' },
      { label: '오늘의 나를 칭찬해 주고 싶어요', value: 'proud' },
      { label: '마음이 평온하고 여유로워요', value: 'calm' },
      { label: '조금은 로맨틱해지고 싶은 날이에요', value: 'romantic' },
      { label: '평소와는 다른 새로운 기분을 느끼고 싶어요', value: 'adventurous' },
      { label: '오늘 하루가 유난히 길게 느껴졌어요', value: 'tired' },
      { label: '이런저런 생각이 많아지는 날이에요', value: 'reflective' },
      { label: '오늘따라 마음이 조금 쓸쓸해요', value: 'down' },
      { label: '마음이 조금 복잡하고 답답해요', value: 'restless' },
      { label: '특별한 기분은 아니에요', value: 'neutral' },
      { label: '기분에 상관없이 추천받고 싶어요', value: null },
    ],
  },
  {
    key: 'night',
    question: '오늘 와인 한 잔 하며 어떻게 보내고 싶어요?',
    options: [
      { label: '아무것도 서두르지 않고 여유롭게', value: 'quiet' },
      { label: '일상에서 벗어나 산뜻하고 가볍게', value: 'refresh' },
      { label: '특별한 순간을 축하하며', value: 'celebrate' },
      { label: '따뜻하고 포근한 분위기 속에서', value: 'comfort' },
      { label: '설렘이 있는 로맨틱한 분위기로', value: 'romantic' },
      { label: '좋은 사람들과 웃고 이야기하며', value: 'social' },
      { label: '영화나 음악과 함께 감성적으로', value: 'sensory' },
      { label: '나만을 위한 근사한 시간으로', value: 'indulge' },
      { label: '새로운 취향을 발견하는 시간으로', value: 'explore' },
      { label: '특별한 계획 없이 흘러가는 대로', value: 'casual' },
      { label: '어떤 분위기든 상관없어요', value: null },
    ],
  },
  {
    key: 'food',
    question: '오늘 와인과 함께 즐길 음식은 무엇인가요?',
    options: [
      { label: '스테이크 · 소고기 요리', value: 'beef' },
      { label: '삼겹살 · 돼지고기 요리', value: 'pork' },
      { label: '치킨 · 닭고기 요리', value: 'chicken' },
      { label: '회 · 초밥 · 신선한 해산물', value: 'raw_seafood' },
      { label: '구운 생선 · 익힌 해산물', value: 'cooked_seafood' },
      { label: '피자 · 토마토소스 파스타', value: 'tomato_based' },
      { label: '크림 파스타 · 리조또', value: 'cream_based' },
      { label: '떡볶이 · 마라탕 등 매콤한 음식', value: 'spicy' },
      { label: '튀김 · 감자튀김 등 바삭한 음식', value: 'fried' },
      { label: '샐러드 · 가벼운 채소 요리', value: 'vegetable' },
      { label: '치즈 · 하몽 · 샤퀴테리', value: 'cheese_charcuterie' },
      { label: '견과류 · 크래커 등 간단한 안주', value: 'light_snack' },
      { label: '과일 · 케이크 · 달콤한 디저트', value: 'dessert' },
      { label: '초콜릿 · 진한 디저트', value: 'chocolate' },
      { label: '음식 없이 와인 자체를 즐길래요', value: 'none' },
      { label: '아직 정하지 않았어요', value: 'undecided' },
      { label: '음식과 상관없이 추천받고 싶어요', value: null },
    ],
  },
  {
    key: 'choco',
    question: '초콜릿을 고른다면 어떤 맛이 가장 끌려요?',
    options: [
      { label: '달콤한 맛이 먼저 느껴지는 밀크 초콜릿', value: 1 },
      { label: '달콤함과 카카오 맛이 적당히 어우러진 초콜릿', value: 2 },
      { label: '단맛보다 진한 카카오 맛이 느껴지는 다크 초콜릿', value: 3 },
      { label: '특별히 선호하는 맛이 없어요', value: null },
    ],
  },
  {
    key: 'body',
    question: '음료를 마실 때 입안에서 어떤 느낌이 드는 게 좋아요?',
    options: [
      { label: '맑고 가벼워 부담 없이 넘어가는 느낌', value: 1 },
      { label: '입안을 부드럽고 편안하게 감싸는 느낌', value: 2 },
      { label: '입안을 풍성하게 채우는 진하고 묵직한 느낌', value: 3 },
      { label: '특별히 선호하는 느낌이 없어요', value: null },
    ],
  },
  {
    key: 'tannin',
    question: '진하게 우린 홍차를 마셨을 때의 떫은 느낌은 어떤가요?',
    options: [
      { label: '떫지 않고 매끄러운 맛이 좋아요', value: 1 },
      { label: '살짝 떫은 느낌도 괜찮아요', value: 2 },
      { label: '입안이 살짝 마르는 듯한 쌉싸름한 느낌도 좋아요', value: 3 },
      { label: '잘 모르겠어요', value: null },
    ],
  },
  {
    key: 'abv',
    question: '평소 어떤 도수의 술을 즐기는 편인가요?',
    options: [
      { label: '술은 가볍게 즐기는 편이에요 (10% 이하)', value: 'low' },
      { label: '적당한 도수의 술이 좋아요 (10% 초과~14% 미만)', value: 'mid' },
      { label: '도수가 조금 높은 술도 좋아해요 (14% 이상)', value: 'high' },
      { label: '알코올 없이 즐기고 싶어요', value: 'non_alcoholic' },
      { label: '도수에 크게 신경 쓰지 않아요', value: null },
    ],
  },
  {
    key: 'budget',
    question: '오늘 와인 한 병에 어느 정도 쓰고 싶어요?',
    options: [
      { label: '1만 원 미만', value: 'under_10k' },
      { label: '1~3만 원', value: '10k_30k' },
      { label: '3~5만 원', value: '30k_50k' },
      { label: '5~10만 원', value: '50k_100k' },
      { label: '10만 원 이상', value: 'over_100k' },
      { label: '가격보다 취향에 맞는 와인이 중요해요', value: null },
    ],
  },
]

export const EMPTY_ANSWERS: Answers = {
  mood: null,
  night: null,
  food: null,
  choco: null,
  body: null,
  tannin: null,
  abv: null,
  budget: null,
}

/** Q8 금액대 → 가격 범위 (KRW, min 이상 max 미만) */
export const BUDGET_RANGE: Record<Budget, { min: number; max: number }> = {
  under_10k: { min: 0, max: 10000 },
  '10k_30k': { min: 10000, max: 30000 },
  '30k_50k': { min: 30000, max: 50000 },
  '50k_100k': { min: 50000, max: 100000 },
  over_100k: { min: 100000, max: Infinity },
}

/** 질문 선택지 문구를 화면 다른 곳(추천 이유 등)에서 다시 쓸 때 */
export function optionLabel(key: QuestionKey, value: Answers[QuestionKey]) {
  return QUESTIONS.find((q) => q.key === key)?.options.find((o) => o.value === value)?.label ?? ''
}
