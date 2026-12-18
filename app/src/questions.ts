/**
 * 질문 8문항 — docs/prd.md 5절 (확정 문구, 임의로 바꾸지 않는다)
 * 화면에는 question · note · label · hint · refs 만 노출한다. value는 내부 전용.
 */

export type Mood = 'excited' | 'happy' | 'calm' | 'tired' | 'down' | 'neutral'
export type Night = 'quiet' | 'refresh' | 'celebrate' | 'romantic' | 'social' | 'indulge'
export type Food = 'meat' | 'seafood' | 'pizza_pasta' | 'spicy' | 'light_snack' | 'dessert' | 'none'
export type Abv = 'low' | 'mid' | 'high' | 'non_alcoholic'
export type Budget = 'under_10k' | '10k_30k' | '30k_50k' | '50k_100k' | 'over_100k'

export type Answers = {
  mood: Mood | null
  night: Night | null
  food: Food | null
  sweetness_pref: 1 | 2 | 3 | null
  body: 1 | 2 | 3 | null
  tannin: 1 | 2 | 3 | null
  abv: Abv | null
  budget: Budget | null
}

export type QuestionKey = keyof Answers

export type Question = {
  key: QuestionKey
  question: string
  /** 질문 아래 안내 문장 (Q6) */
  note?: string
  /** 선택지 아래 참고 정보 (Q7 참고 도수) */
  refs?: { title: string; items: string[] }
  /** 건너뛰기 버튼 문구 (기본: 건너뛰기) */
  skipLabel?: string
  options: { label: string; hint?: string; value: Answers[QuestionKey] }[]
}

export const QUESTIONS: Question[] = [
  {
    key: 'mood',
    question: '지금 당신의 마음과 가장 가까운 문장을 골라보세요.',
    options: [
      { label: '괜히 마음이 들뜨고 설레요', value: 'excited' },
      { label: '오늘은 기분 좋고 뿌듯한 날이에요', value: 'happy' },
      { label: '마음이 평온하고 여유로워요', value: 'calm' },
      { label: '오늘 하루가 유난히 길게 느껴졌어요', value: 'tired' },
      { label: '마음이 조금 무거워요', value: 'down' },
      { label: '특별한 기분은 아니에요', value: 'neutral' },
    ],
  },
  {
    key: 'night',
    question: '오늘 와인과 함께 어떤 시간을 보내고 싶어요?',
    options: [
      { label: '아무것도 서두르지 않고 여유롭게', value: 'quiet' },
      { label: '일상에서 벗어나 새로운 기분으로', value: 'refresh' },
      { label: '특별한 순간을 축하하며', value: 'celebrate' },
      { label: '설렘이 있는 로맨틱한 분위기로', value: 'romantic' },
      { label: '좋은 사람들과 웃고 이야기하며', value: 'social' },
      { label: '나만을 위한 감성적이고 근사한 시간으로', value: 'indulge' },
    ],
  },
  {
    key: 'food',
    question: '오늘 와인과 함께 즐길 음식은 무엇인가요?',
    options: [
      { label: '고기 요리', hint: '스테이크 · 삼겹살 · 치킨', value: 'meat' },
      { label: '생선과 해산물', hint: '회 · 초밥 · 구운 생선', value: 'seafood' },
      { label: '피자와 파스타', hint: '피자 · 파스타 · 리조또', value: 'pizza_pasta' },
      { label: '매콤한 음식', hint: '떡볶이 · 마라탕 · 매운 요리', value: 'spicy' },
      { label: '가벼운 안주', hint: '치즈 · 하몽 · 견과류 · 샐러드', value: 'light_snack' },
      { label: '달콤한 디저트', hint: '과일 · 케이크 · 초콜릿', value: 'dessert' },
      { label: '음식 없이 와인 자체를 즐길래요', value: 'none' },
    ],
  },
  {
    key: 'sweetness_pref',
    question: '와인을 한 모금 마셨을 때, 어느 정도의 달콤함이 좋을까요?',
    skipLabel: '아직 잘 모르겠어요',
    options: [
      { label: '달콤한 맛이 좋아요', hint: '잘 익은 과일이나 달콤한 과일주스처럼', value: 1 },
      { label: '단맛이 살짝 느껴지면 좋겠어요', hint: '달콤함이 은은하게 느껴지는 정도로', value: 2 },
      { label: '단맛이 거의 없는 게 좋아요', hint: '설탕을 넣지 않은 차처럼', value: 3 },
    ],
  },
  {
    key: 'body',
    question: '와인이 입안을 채울 때, 어떤 느낌이 좋겠어요?',
    skipLabel: '아직 잘 모르겠어요',
    options: [
      { label: '맑고 가벼운 느낌', hint: '맑은 차처럼 가볍게 넘어가는', value: 1 },
      { label: '부드럽고 편안한 느낌', hint: '라떼처럼 적당한 무게감으로 입안을 감싸는', value: 2 },
      { label: '풍성하고 묵직한 느낌', hint: '진한 코코아처럼 입안을 가득 채우는', value: 3 },
    ],
  },
  {
    key: 'tannin',
    question: '와인 특유의 떫은 느낌은 어느 정도가 좋을까요?',
    note: '와인은 진하게 우린 홍차를 마셨을 때처럼 입안이 살짝 마르는 듯한 떫은 느낌이 나기도 해요.',
    skipLabel: '아직 잘 모르겠어요',
    options: [
      { label: '떫은 느낌 없이 부드럽게', hint: '입안이 마르지 않고 매끄러운 느낌', value: 1 },
      { label: '살짝 떫은 느낌은 괜찮아요', hint: '적당히 우린 홍차처럼 은은한 떫은 느낌', value: 2 },
      { label: '떫은 느낌이 확실한 것도 좋아요', hint: '진하게 우린 홍차처럼 입안이 살짝 마르는 느낌', value: 3 },
    ],
  },
  {
    key: 'abv',
    question: '평소 어떤 도수의 술을 즐기는 편인가요?',
    refs: {
      title: '참고 도수',
      items: ['맥주: 약 4~6%', '막걸리: 약 5~8%', '일반적인 와인: 약 11~14%', '소주: 약 16~20%'],
    },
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
  sweetness_pref: null,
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
