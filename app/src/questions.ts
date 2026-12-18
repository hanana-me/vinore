/**
 * 기분 질문 6문항 + 금액대 — docs/prd.md 5~6절 (확정 문구, 임의로 바꾸지 않는다)
 * 화면에는 question·label만 노출한다. value는 내부 전용.
 */

export type Answers = {
  mood: 'excited' | 'calm' | 'tired' | 'happy' | 'down' | null
  night: 'quiet' | 'refresh' | 'celebrate' | 'comfort' | null
  food: 'meat' | 'seafood' | 'cheese' | 'dessert' | 'none' | null
  choco: 1 | 2 | 3 | null
  body: 1 | 2 | 3 | null
  abv: 'low' | 'mid' | 'high' | null
}

export type QuestionKey = keyof Answers

type Option<K extends QuestionKey> = { label: string; value: Answers[K] }

export type Question<K extends QuestionKey = QuestionKey> = {
  key: K
  question: string
  options: Option<K>[]
}

const ANY = '상관없어요'

export const QUESTIONS: Question[] = [
  {
    key: 'mood',
    question: '지금 기분은?',
    options: [
      { label: '설레요', value: 'excited' },
      { label: '편안해요', value: 'calm' },
      { label: '지쳤어요', value: 'tired' },
      { label: '신나요', value: 'happy' },
      { label: '울적해요', value: 'down' },
      { label: ANY, value: null },
    ],
  },
  {
    key: 'night',
    question: '오늘 밤은 어떻게 보내고 싶어요?',
    options: [
      { label: '차분하게', value: 'quiet' },
      { label: '기분 전환', value: 'refresh' },
      { label: '축하하며', value: 'celebrate' },
      { label: '위로받으며', value: 'comfort' },
      { label: ANY, value: null },
    ],
  },
  {
    key: 'food',
    question: '무엇과 함께해요?',
    options: [
      { label: '고기', value: 'meat' },
      { label: '해산물', value: 'seafood' },
      { label: '치즈·안주', value: 'cheese' },
      { label: '디저트', value: 'dessert' },
      { label: '와인만', value: 'none' },
      { label: ANY, value: null },
    ],
  },
  {
    key: 'choco',
    question: '어떤 초콜릿이 좋아요?',
    options: [
      { label: '달콤한 밀크 초콜릿', value: 1 },
      { label: '반반 섞인 초콜릿', value: 2 },
      { label: '카카오 70% 다크 초콜릿', value: 3 },
      { label: ANY, value: null },
    ],
  },
  {
    key: 'body',
    question: '차나 커피, 어떤 스타일이 좋아요?',
    options: [
      { label: '맑고 가볍게', value: 1 },
      { label: '부드럽고 은은하게', value: 2 },
      { label: '진하고 묵직하게', value: 3 },
      { label: ANY, value: null },
    ],
  },
  {
    key: 'abv',
    question: '술은 어느 정도가 편해요?',
    options: [
      { label: '10% 이하', value: 'low' },
      { label: '11~13%', value: 'mid' },
      { label: '14% 이상', value: 'high' },
      { label: ANY, value: null },
    ],
  },
]

export const EMPTY_ANSWERS: Answers = {
  mood: null,
  night: null,
  food: null,
  choco: null,
  body: null,
  abv: null,
}

export type Budget = 'under10k' | '10to30k' | '30to50k' | 'over50k'

export const BUDGETS: { label: string; value: Budget; min: number; max: number }[] = [
  { label: '~1만', value: 'under10k', min: 0, max: 10000 },
  { label: '1~3만', value: '10to30k', min: 10000, max: 30000 },
  { label: '3~5만', value: '30to50k', min: 30000, max: 50000 },
  { label: '5만~', value: 'over50k', min: 50000, max: Infinity },
]
